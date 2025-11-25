
// This declaration is used to inform TypeScript that the XLSX variable is globally available,
// as it is loaded from a CDN script in index.html.
declare var XLSX: any;

import { HistoricalData, Assumptions, Projections, Ratios, Statement, CvpAnalysis, Scenarios, ScenarioOutput, WorkingCapitalAnalysis, PortfolioState } from '../types';

// Helper function to convert a statement object to an array of arrays for SheetJS
const statementToAOA = (title: string, data: Statement, years: string[]): (string | number)[][] => {
    const aoa: (string | number)[][] = [[title, ...years]];
    Object.keys(data).forEach(key => {
        const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        aoa.push([formattedKey, ...data[key]]);
    });
    return aoa;
};

// FIX: Changed data type to `object` to accept any object, and added a type guard
// to safely handle values. This resolves the index signature error.
const assumptionsToAOA = (title: string, data: object): (string | number)[][] => {
    const aoa: (string | number)[][] = [[title, 'Value']];
    Object.entries(data).forEach(([key, value]) => {
        if (typeof value === 'number') {
            const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            aoa.push([formattedKey, value]);
        }
    });
    return aoa;
};

interface ExportData {
    historicalData: HistoricalData;
    assumptions: Assumptions;
    projections: Projections | null;
    ratios: Ratios | null;
    cvpAnalysis: CvpAnalysis | null;
    workingCapitalAnalysis: WorkingCapitalAnalysis | null;
    scenarios: Scenarios;
    scenarioAnalysis: ScenarioOutput[] | null;
    portfolioState: PortfolioState;
}

export const exportToExcel = (data: ExportData) => {
    const { historicalData, assumptions, projections, ratios, cvpAnalysis, workingCapitalAnalysis, scenarios, scenarioAnalysis, portfolioState } = data;

    const wb = XLSX.utils.book_new();

    // Scenarios Sheet (Renamed from Assumptions, and removed base Model Assumptions as they are auto-generated)
    const upsideScenariosAOA = assumptionsToAOA('Upside Scenario Modifiers', scenarios.upside);
    upsideScenariosAOA.push(['', '']); // spacer
    const downsideScenariosAOA = assumptionsToAOA('Downside Scenario Modifiers', scenarios.downside);
    
    const scenariosSheet = XLSX.utils.aoa_to_sheet([...upsideScenariosAOA, ...downsideScenariosAOA]);
    XLSX.utils.book_append_sheet(wb, scenariosSheet, 'Scenarios');
    
    // Historical Data Sheet
    const historicalIS = statementToAOA('Income Statement', historicalData.incomeStatement, ['Y-3', 'Y-2', 'Y-1']);
    historicalIS.push(['', '']); // spacer
    const historicalBS = statementToAOA('Balance Sheet', historicalData.balanceSheet, ['Y-3', 'Y-2', 'Y-1']);
    historicalBS.push(['', '']); // spacer
    const historicalCF = statementToAOA('Cash Flow Data', historicalData.cashFlow, ['Y-3', 'Y-2', 'Y-1']);
    const historicalSheet = XLSX.utils.aoa_to_sheet([...historicalIS, ...historicalBS, ...historicalCF]);
    XLSX.utils.book_append_sheet(wb, historicalSheet, 'Historical Data');
    
    if (projections) {
        // Projections Sheet
        const projIS = statementToAOA('Projected Income Statement', projections.incomeStatement, ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']);
        projIS.push(['', '']);
        const projBS = statementToAOA('Projected Balance Sheet', projections.balanceSheet, ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']);
        projBS.push(['', '']);
        const projCF = statementToAOA('Projected Cash Flow Statement', projections.cashFlowStatement, ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']);
        projCF.push(['', '']);
        const projRE = statementToAOA('Retained Earnings Schedule', projections.retainedEarningsSchedule, ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']);
        
        const projectionSheet = XLSX.utils.aoa_to_sheet([...projIS, ...projBS, ...projCF, ...projRE]);
        XLSX.utils.book_append_sheet(wb, projectionSheet, 'Projections');
    }

    XLSX.writeFile(wb, 'Financial_Model_Export.xlsx');
};

export const exportToJson = (data: any) => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Financial_Model_Session_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

export const importFromJson = (file: File): Promise<any> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target?.result as string);
                resolve(json);
            } catch (error) {
                reject(new Error("Invalid JSON file"));
            }
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsText(file);
    });
};

export const importFromCsv = (file: File): Promise<any> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const csvText = e.target?.result;
                const workbook = XLSX.read(csvText, { type: 'string' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

                const result = parseStackedData(rows);
                resolve(result);
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsText(file);
    });
};

// Helper to parse stacked data (used by CSV import)
const parseStackedData = (rows: any[]) => {
    const assumptions: any = {};
    const scenarios: any = { upside: {}, downside: {} };
    const historicalData: any = { incomeStatement: {}, balanceSheet: {}, cashFlow: {} };
    
    let currentSection = '';

    // Helper to map Title Case back to camelCase
    const reverseFormat = (str: string) => {
         if (!str) return '';
         // Specific mappings for section headers in CSV
         if (str === 'Income Statement') return 'incomeStatement';
         if (str === 'Balance Sheet') return 'balanceSheet';
         if (str === 'Cash Flow Data') return 'cashFlow';
         
         const noSpaces = str.replace(/\s+/g, '');
         return noSpaces.charAt(0).toLowerCase() + noSpaces.slice(1);
    };

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;
        
        const firstCell = row[0];
        if (typeof firstCell === 'string') {
            // Detect Section Headers
            if (firstCell === 'Model Assumptions' || firstCell === 'DCF Assumptions') { currentSection = 'dcf'; continue; } // Kept DCF alias for backward compat
            if (firstCell === 'Upside Scenario Modifiers') { currentSection = 'upside'; continue; }
            if (firstCell === 'Downside Scenario Modifiers') { currentSection = 'downside'; continue; }
            
            if (firstCell === 'Income Statement') { currentSection = 'hist_is'; continue; }
            if (firstCell === 'Balance Sheet') { currentSection = 'hist_bs'; continue; }
            if (firstCell === 'Cash Flow Data') { currentSection = 'hist_cf'; continue; }
            
            // Skip Header Rows
            if (firstCell === 'Metric' || firstCell === 'Value') continue;
        }

        // Parse Data based on section
        if (currentSection === 'dcf' || currentSection === 'upside' || currentSection === 'downside') {
             if (row.length >= 2) {
                 const key = reverseFormat(firstCell);
                 const val = parseFloat(row[1]);
                 if (!isNaN(val)) {
                     if (currentSection === 'dcf') assumptions[key] = val;
                     if (currentSection === 'upside') scenarios.upside[key] = val;
                     if (currentSection === 'downside') scenarios.downside[key] = val;
                 }
             }
        } else if (currentSection.startsWith('hist_')) {
             // Time series data: Metric, Y-3, Y-2, Y-1
             if (row.length >= 4) {
                 const key = reverseFormat(firstCell);
                 // Take the 3 columns after the label
                 const values = row.slice(1, 4).map((v: any) => parseFloat(v));
                 
                 if (currentSection === 'hist_is') historicalData.incomeStatement[key] = values;
                 if (currentSection === 'hist_bs') historicalData.balanceSheet[key] = values;
                 if (currentSection === 'hist_cf') historicalData.cashFlow[key] = values;
             }
        }
    }

    return { historicalData, assumptions, scenarios };
};

export const importFromExcel = (file: File): Promise<any> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                // Changed to 'array' type for robustness with modern Excel files
                const workbook = XLSX.read(data, { type: 'array' });

                // Helper to map Title Case back to camelCase
                const reverseFormat = (str: string) => {
                     if (!str) return '';
                     const noSpaces = str.replace(/\s+/g, '');
                     return noSpaces.charAt(0).toLowerCase() + noSpaces.slice(1);
                };

                // 1. Parse Assumptions / Scenarios
                // Check for 'Scenarios' first (new format), then 'Assumptions' (old format)
                const assumptionsSheet = workbook.Sheets['Scenarios'] || workbook.Sheets['Assumptions'];
                const assumptions: any = {};
                const scenarios: any = { upside: {}, downside: {} };

                if (assumptionsSheet) {
                    const assumptionsJson = XLSX.utils.sheet_to_json(assumptionsSheet, { header: 1 });
                    let currentSection = '';
                    
                    for (let i = 0; i < assumptionsJson.length; i++) {
                        const row: any = assumptionsJson[i];
                        if (!row || row.length === 0) continue;
                        
                        const key = row[0];
                        const value = row[1];

                        if (typeof key === 'string') {
                            if (key === 'Model Assumptions' || key === 'DCF Assumptions') { currentSection = 'dcf'; continue; }
                            if (key === 'Upside Scenario Modifiers') { currentSection = 'upside'; continue; }
                            if (key === 'Downside Scenario Modifiers') { currentSection = 'downside'; continue; }
                            if (key === 'Value' || key === '') continue;
                        }

                        if (currentSection && value !== undefined) {
                            const camelKey = reverseFormat(key);
                            const numValue = parseFloat(value);
                            
                            if (currentSection === 'dcf') assumptions[camelKey] = numValue;
                            else if (currentSection === 'upside') scenarios.upside[camelKey] = numValue;
                            else if (currentSection === 'downside') scenarios.downside[camelKey] = numValue;
                        }
                    }
                }

                // 2. Parse Historical Data
                const historicalSheet = workbook.Sheets['Historical Data'];
                const historicalData: any = {
                    incomeStatement: {},
                    balanceSheet: {},
                    cashFlow: {}
                };

                if (historicalSheet) {
                    const historicalJson = XLSX.utils.sheet_to_json(historicalSheet, { header: 1 });
                    let currentStatement = '';

                    for (let i = 0; i < historicalJson.length; i++) {
                        const row: any = historicalJson[i];
                        if (!row || row.length === 0) continue;

                        const firstCell = row[0];
                        if (typeof firstCell === 'string') {
                            if (firstCell === 'Income Statement') { currentStatement = 'incomeStatement'; continue; }
                            if (firstCell === 'Balance Sheet') { currentStatement = 'balanceSheet'; continue; }
                            if (firstCell === 'Cash Flow Data') { currentStatement = 'cashFlow'; continue; }
                        }

                        if (currentStatement && row.length >= 2 && typeof row[1] === 'number') {
                             const metricKey = reverseFormat(firstCell);
                             const values = row.slice(1, 4).map((v: any) => parseFloat(v));
                             historicalData[currentStatement][metricKey] = values;
                        }
                    }
                }

                resolve({
                    historicalData,
                    assumptions,
                    scenarios
                });

            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
        // Use readAsArrayBuffer instead of readAsBinaryString for better compatibility
        reader.readAsArrayBuffer(file);
    });
};
