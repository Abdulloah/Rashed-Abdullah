
import { HistoricalData, Assumptions, Projections, Ratios, CvpAnalysis, Scenarios, ScenarioModifiers, ScenarioOutput, SensitivityAnalysis, SensitivityPoint, DupontAnalysis, WorkingCapitalAnalysis, AfnAnalysis } from '../types';

const PROJECTION_YEARS = 5;

const last = (arr: number[]) => arr[arr.length - 1];

// Helper for Effective Annual Rate (EAR)
export const calculateEar = (nominalRate: number, frequency: number): number => {
    if (frequency === 1) return nominalRate;
    return Math.pow(1 + nominalRate / frequency, frequency) - 1;
};

// Helper for CAPM
export const calculateCapm = (riskFreeRate: number, beta: number, marketRiskPremium: number): number => {
    return riskFreeRate + (beta * marketRiskPremium);
};

export const projectFinancials = (historical: HistoricalData, assumptions: Assumptions): Projections => {
    const projections: Projections = {
        incomeStatement: {
            revenue: [],
            cogs: [],
            sga: [],
            ebitda: [],
            depreciation: [],
            ebit: [],
            interestExpense: [],
            taxes: [],
            netIncome: [],
            nopat: [],
        },
        balanceSheet: {
            cash: [],
            accountsReceivable: [],
            inventory: [],
            ppe: [],
            totalAssets: [],
            accountsPayable: [],
            longTermDebt: [],
            totalLiabilities: [],
            commonStock: [],
            retainedEarnings: [],
            totalEquity: [],
            totalLiabilitiesAndEquity: [],
        },
        cashFlowStatement: {
            netIncome: [],
            depreciation: [],
            changeInAccountsReceivable: [],
            changeInInventory: [],
            changeInAccountsPayable: [],
            cashFromOperations: [],
            capitalExpenditures: [],
            cashFromInvesting: [],
            debtIssuanceRepayment: [],
            dividendsPaid: [],
            cashFromFinancing: [],
            netChangeInCash: [],
            beginningCash: [],
            endingCash: [],
        },
        retainedEarningsSchedule: {
            beginningRetainedEarnings: [],
            plusNetIncome: [],
            lessDividends: [],
            endingRetainedEarnings: [],
        }
    };

    let lastRevenue = last(historical.incomeStatement.revenue);
    let lastRetainedEarnings = last(historical.balanceSheet.retainedEarnings);
    let lastDebt = last(historical.balanceSheet.longTermDebt);

    for (let i = 0; i < PROJECTION_YEARS; i++) {
        // --- Income Statement ---
        const revenue = lastRevenue * (1 + assumptions.revenueGrowth);
        const cogs = revenue * assumptions.cogsPercentage;
        const sga = revenue * assumptions.sgaPercentage;
        // Simple depreciation assumption
        const depreciation = last(historical.incomeStatement.depreciation) * Math.pow(1 + assumptions.revenueGrowth, i+1);
        const ebit = revenue - cogs - sga - depreciation;
        const ebitda = ebit + depreciation;
        
        // --- Debt & Interest Logic ---
        // Calculate debt first to determine interest expense
        const debtPaydown = assumptions.annualPrincipalRepayment; 
        const beginningDebt = lastDebt;
        const endingDebt = Math.max(0, beginningDebt - debtPaydown);
        const avgDebt = (beginningDebt + endingDebt) / 2;
        
        // Dynamic Interest Expense: Avg Debt * Cost of Debt
        const interestExpense = avgDebt * assumptions.costOfDebt;
        
        const earningsBeforeTax = ebit - interestExpense;
        const taxes = earningsBeforeTax > 0 ? earningsBeforeTax * assumptions.taxRate : 0;
        const netIncome = earningsBeforeTax - taxes;

        // NOPAT Calculation
        const nopat = netIncome + interestExpense * (1 - assumptions.taxRate);

        projections.incomeStatement.revenue.push(revenue);
        projections.incomeStatement.cogs.push(cogs);
        projections.incomeStatement.sga.push(sga);
        projections.incomeStatement.depreciation.push(depreciation);
        projections.incomeStatement.ebit.push(ebit);
        projections.incomeStatement.ebitda.push(ebitda);
        projections.incomeStatement.interestExpense.push(interestExpense);
        projections.incomeStatement.taxes.push(taxes);
        projections.incomeStatement.netIncome.push(netIncome);
        // Add NOPAT to the statement object (using bracket notation to avoid strict type issues if not explicitly defined in interface)
        (projections.incomeStatement as any)['nopat'].push(nopat);
        
        lastRevenue = revenue;

        // --- Balance Sheet & Dividend Logic ---
        const dividends = netIncome > 0 ? netIncome * assumptions.dividendPayoutRatio : 0;
        const endingRetainedEarnings = lastRetainedEarnings + netIncome - dividends;

        const accountsReceivable = revenue / (last(historical.incomeStatement.revenue) / last(historical.balanceSheet.accountsReceivable));
        const inventory = cogs / (last(historical.incomeStatement.cogs) / last(historical.balanceSheet.inventory));
        const ppe = last(i > 0 ? projections.balanceSheet.ppe : historical.balanceSheet.ppe) + revenue * 0.05 - depreciation; // simple capex assumption
        const accountsPayable = cogs / (last(historical.incomeStatement.cogs) / last(historical.balanceSheet.accountsPayable));
        const longTermDebt = endingDebt; // Used calculated ending debt
        const commonStock = last(historical.balanceSheet.commonStock);
        
        const totalAssetsWithoutCash = accountsReceivable + inventory + ppe;
        const totalLiabilities = accountsPayable + longTermDebt;
        const totalEquity = commonStock + endingRetainedEarnings;
        const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

        // Cash is the plug
        const cash = totalLiabilitiesAndEquity - totalAssetsWithoutCash;
        const totalAssets = cash + totalAssetsWithoutCash;

        projections.balanceSheet.cash.push(cash);
        projections.balanceSheet.accountsReceivable.push(accountsReceivable);
        projections.balanceSheet.inventory.push(inventory);
        projections.balanceSheet.ppe.push(ppe);
        projections.balanceSheet.totalAssets.push(totalAssets);
        projections.balanceSheet.accountsPayable.push(accountsPayable);
        projections.balanceSheet.longTermDebt.push(longTermDebt);
        projections.balanceSheet.totalLiabilities.push(totalLiabilities);
        projections.balanceSheet.commonStock.push(commonStock);
        projections.balanceSheet.retainedEarnings.push(endingRetainedEarnings);
        projections.balanceSheet.totalEquity.push(totalEquity);
        projections.balanceSheet.totalLiabilitiesAndEquity.push(totalLiabilitiesAndEquity);

        // --- Retained Earnings Schedule ---
        projections.retainedEarningsSchedule.beginningRetainedEarnings.push(lastRetainedEarnings);
        projections.retainedEarningsSchedule.plusNetIncome.push(netIncome);
        projections.retainedEarningsSchedule.lessDividends.push(dividends);
        projections.retainedEarningsSchedule.endingRetainedEarnings.push(endingRetainedEarnings);
        
        lastRetainedEarnings = endingRetainedEarnings;
        lastDebt = endingDebt;

        // --- Cash Flow Statement (Indirect Method) ---
        const prevAR = i === 0 ? last(historical.balanceSheet.accountsReceivable) : projections.balanceSheet.accountsReceivable[i - 1];
        const prevInv = i === 0 ? last(historical.balanceSheet.inventory) : projections.balanceSheet.inventory[i - 1];
        const prevAP = i === 0 ? last(historical.balanceSheet.accountsPayable) : projections.balanceSheet.accountsPayable[i - 1];
        const prevPPE = i === 0 ? last(historical.balanceSheet.ppe) : projections.balanceSheet.ppe[i - 1];
        const prevDebt = i === 0 ? last(historical.balanceSheet.longTermDebt) : projections.balanceSheet.longTermDebt[i - 1];
        const prevCash = i === 0 ? last(historical.balanceSheet.cash) : projections.balanceSheet.cash[i - 1];

        // 1. Operating Activities
        const changeAR = accountsReceivable - prevAR;
        const changeInv = inventory - prevInv;
        const changeAP = accountsPayable - prevAP;
        const cashFromOperations = netIncome + depreciation - changeAR - changeInv + changeAP;

        // 2. Investing Activities
        const capex = ppe - prevPPE + depreciation; // Derived from PPE roll-forward
        const cashFromInvesting = -capex;

        // 3. Financing Activities
        const debtIssuanceRepayment = longTermDebt - prevDebt;
        const cashFromFinancing = debtIssuanceRepayment - dividends;

        // Summary
        const netChangeInCash = cashFromOperations + cashFromInvesting + cashFromFinancing;

        projections.cashFlowStatement.netIncome.push(netIncome);
        projections.cashFlowStatement.depreciation.push(depreciation);
        projections.cashFlowStatement.changeInAccountsReceivable.push(-changeAR);
        projections.cashFlowStatement.changeInInventory.push(-changeInv);
        projections.cashFlowStatement.changeInAccountsPayable.push(changeAP);
        projections.cashFlowStatement.cashFromOperations.push(cashFromOperations);
        projections.cashFlowStatement.capitalExpenditures.push(-capex);
        projections.cashFlowStatement.cashFromInvesting.push(cashFromInvesting);
        projections.cashFlowStatement.debtIssuanceRepayment.push(debtIssuanceRepayment);
        projections.cashFlowStatement.dividendsPaid.push(-dividends);
        projections.cashFlowStatement.cashFromFinancing.push(cashFromFinancing);
        projections.cashFlowStatement.netChangeInCash.push(netChangeInCash);
        projections.cashFlowStatement.beginningCash.push(prevCash);
        projections.cashFlowStatement.endingCash.push(cash);
    }

    return projections;
};


export const calculateRatios = (historical: HistoricalData, projections: Projections, assumptions: Assumptions | null): Ratios => {
    const ratios: Ratios = {
        // Liquidity
        currentRatio: [],
        quickRatio: [],
        // Asset Utilization
        assetTurnover: [],
        inventoryTurnover: [],
        receivablesTurnover: [],
        daysSalesOutstandingDSO: [],
        daysInventoryOutstandingDIO: [],
        daysPayablesOutstandingDPO: [],
        cashConversionCycleCCC: [],
        // Profitability
        grossProfitMargin: [],
        ebitdaMargin: [],
        operatingProfitMargin: [],
        netProfitMargin: [],
        returnOnAssetsROA: [],
        returnOnEquityROE: [],
        // Debt
        debtToEquity: [],
        debtToAssets: [],
        debtToEbitda: [],
        interestCoverageRatio: [],
    };

    for (let i = 0; i < PROJECTION_YEARS; i++) {
        // --- Getters ---
        // Income Statement
        const revenue = projections.incomeStatement.revenue[i];
        const cogs = projections.incomeStatement.cogs[i];
        const ebitda = projections.incomeStatement.ebitda[i];
        const ebit = projections.incomeStatement.ebit[i];
        const netIncome = projections.incomeStatement.netIncome[i];
        const interestExpense = projections.incomeStatement.interestExpense[i];

        // Balance Sheet
        const cash = projections.balanceSheet.cash[i];
        const accountsReceivable = projections.balanceSheet.accountsReceivable[i];
        const inventory = projections.balanceSheet.inventory[i];
        const totalAssets = projections.balanceSheet.totalAssets[i];
        const accountsPayable = projections.balanceSheet.accountsPayable[i];
        const totalDebt = projections.balanceSheet.longTermDebt[i];
        const totalEquity = projections.balanceSheet.totalEquity[i];
        
        // Previous Year BS Items for Averages
        const lastHistTotalAssets = last(historical.balanceSheet.cash) + last(historical.balanceSheet.accountsReceivable) + last(historical.balanceSheet.inventory) + last(historical.balanceSheet.ppe);
        const prevTotalAssets = i === 0 ? lastHistTotalAssets : projections.balanceSheet.totalAssets[i - 1];
        const prevInventory = i === 0 ? last(historical.balanceSheet.inventory) : projections.balanceSheet.inventory[i - 1];
        const prevAR = i === 0 ? last(historical.balanceSheet.accountsReceivable) : projections.balanceSheet.accountsReceivable[i - 1];
        const prevAP = i === 0 ? last(historical.balanceSheet.accountsPayable) : projections.balanceSheet.accountsPayable[i - 1];
        const lastHistTotalEquity = last(historical.balanceSheet.commonStock) + last(historical.balanceSheet.retainedEarnings);
        const prevTotalEquity = i === 0 ? lastHistTotalEquity : projections.balanceSheet.totalEquity[i - 1];

        // --- Calculations ---

        // 1. Liquidity Ratios
        const currentAssets = cash + accountsReceivable + inventory;
        const currentLiabilities = accountsPayable;
        ratios.currentRatio.push(currentLiabilities > 0 ? currentAssets / currentLiabilities : 0);
        ratios.quickRatio.push(currentLiabilities > 0 ? (currentAssets - inventory) / currentLiabilities : 0);

        // 2. Asset Utilization Ratios
        const avgTotalAssets = (totalAssets + prevTotalAssets) / 2;
        const avgInventory = (inventory + prevInventory) / 2;
        const avgAR = (accountsReceivable + prevAR) / 2;
        const avgAP = (accountsPayable + prevAP) / 2;

        const assetTurnover = avgTotalAssets > 0 ? revenue / avgTotalAssets : 0;
        const inventoryTurnover = avgInventory > 0 ? cogs / avgInventory : 0;
        const receivablesTurnover = avgAR > 0 ? revenue / avgAR : 0;

        ratios.assetTurnover.push(assetTurnover);
        ratios.inventoryTurnover.push(inventoryTurnover);
        ratios.receivablesTurnover.push(receivablesTurnover);
        
        const dso = receivablesTurnover > 0 ? 365 / receivablesTurnover : 0;
        const dio = inventoryTurnover > 0 ? 365 / inventoryTurnover : 0;
        const payablesTurnover = avgAP > 0 ? cogs / avgAP : 0;
        const dpo = payablesTurnover > 0 ? 365 / payablesTurnover : 0;

        ratios.daysSalesOutstandingDSO.push(dso);
        ratios.daysInventoryOutstandingDIO.push(dio);
        ratios.daysPayablesOutstandingDPO.push(dpo);
        ratios.cashConversionCycleCCC.push(dso + dio - dpo);

        // 3. Profitability Ratios
        ratios.grossProfitMargin.push(revenue > 0 ? (revenue - cogs) / revenue : 0);
        ratios.ebitdaMargin.push(revenue > 0 ? ebitda / revenue : 0);
        ratios.operatingProfitMargin.push(revenue > 0 ? ebit / revenue : 0);
        ratios.netProfitMargin.push(revenue > 0 ? netIncome / revenue : 0);
        const avgTotalEquity = (totalEquity + prevTotalEquity) / 2;
        ratios.returnOnAssetsROA.push(avgTotalAssets > 0 ? netIncome / avgTotalAssets : 0);
        ratios.returnOnEquityROE.push(avgTotalEquity > 0 ? netIncome / avgTotalEquity : 0);

        // 4. Debt Utilization Ratios
        ratios.debtToEquity.push(totalEquity > 0 ? totalDebt / totalEquity : 0);
        ratios.debtToAssets.push(totalAssets > 0 ? totalDebt / totalAssets : 0);
        ratios.debtToEbitda.push(ebitda !== 0 ? totalDebt / ebitda : 0);
        ratios.interestCoverageRatio.push(interestExpense > 0 ? ebit / interestExpense : 0);
    }

    const finalRatios: Ratios = {};
    for (const key in ratios) {
        if (ratios[key].length > 0) {
            finalRatios[key] = ratios[key];
        }
    }

    return finalRatios;
};

export const calculateCvpAnalysis = (projections: Projections, assumptions: Assumptions): CvpAnalysis => {
    const cvp: CvpAnalysis = {
        contributionMargin: [],
        contributionMarginRatio: [],
        breakEvenSales: [],
        marginOfSafety: [],
        degreeOfOperatingLeverage: [],
        variableCosts: [],
        fixedCosts: [],
    };

    for (let i = 0; i < PROJECTION_YEARS; i++) {
        const revenue = projections.incomeStatement.revenue[i];
        const cogs = projections.incomeStatement.cogs[i];
        const sga = projections.incomeStatement.sga[i];
        const ebit = projections.incomeStatement.ebit[i];

        const variableCosts = (cogs * assumptions.variableCogsPercentage) + (sga * assumptions.variableSgaPercentage);
        const fixedCosts = (cogs * (1 - assumptions.variableCogsPercentage)) + (sga * (1 - assumptions.variableSgaPercentage));
        
        const contributionMargin = revenue - variableCosts;
        const contributionMarginRatio = revenue > 0 ? contributionMargin / revenue : 0;
        
        const breakEvenSales = contributionMarginRatio > 0 ? fixedCosts / contributionMarginRatio : 0;
        const marginOfSafety = revenue > 0 ? (revenue - breakEvenSales) / revenue : 0;
        const degreeOfOperatingLeverage = ebit !== 0 ? contributionMargin / ebit : 0;

        cvp.contributionMargin.push(contributionMargin);
        cvp.contributionMarginRatio.push(contributionMarginRatio);
        cvp.breakEvenSales.push(breakEvenSales);
        cvp.marginOfSafety.push(marginOfSafety);
        cvp.degreeOfOperatingLeverage.push(degreeOfOperatingLeverage);
        cvp.variableCosts.push(variableCosts);
        cvp.fixedCosts.push(fixedCosts);
    }

    return cvp;
};


// Helper to apply modifiers to base assumptions
const applyModifiers = (base: Assumptions, modifiers: Partial<ScenarioModifiers>): Assumptions => {
    const modified = { ...base };
    for (const key in modifiers) {
        if (Object.prototype.hasOwnProperty.call(base, key)) {
            (modified as any)[key] += (modifiers as any)[key];
        }
    }
    return modified;
};


export const runScenarioAnalysis = (
    { historicalData, assumptions, scenarios }:
    { historicalData: HistoricalData, assumptions: Assumptions, scenarios: Scenarios }
): ScenarioOutput[] => {
    const results: ScenarioOutput[] = [];
    const scenariosToRun: { name: 'Base Case' | 'Upside Case' | 'Downside Case', modifiers: Partial<ScenarioModifiers> }[] = [
        { name: 'Base Case', modifiers: {} },
        { name: 'Upside Case', modifiers: scenarios.upside },
        { name: 'Downside Case', modifiers: scenarios.downside }
    ];

    for (const scenario of scenariosToRun) {
        const scenarioAssumptions = applyModifiers(assumptions, scenario.modifiers);
        
        const output: ScenarioOutput = { scenario: scenario.name, netIncome: 0 };

        try {
            const proj = projectFinancials(historicalData, scenarioAssumptions);
            // Target metric: Net Income in Year 5 (index 4)
            output.netIncome = proj.incomeStatement.netIncome[4];
        } catch (e) {
            console.error(`Error calculating ${scenario.name}:`, e);
            output.netIncome = 0;
        }
        results.push(output);
    }
    return results;
};


const SENSITIVITY_VARS_DCF = [
    { key: 'revenueGrowth', change: 0.005, name: 'Revenue Growth' },
    { key: 'cogsPercentage', change: 0.01, name: 'COGS %' },
    { key: 'sgaPercentage', change: 0.005, name: 'SG&A %' },
    { key: 'taxRate', change: 0.01, name: 'Tax Rate' },
];

export const runSensitivityAnalysis = (
     { historicalData, assumptions }:
     { historicalData: HistoricalData, assumptions: Assumptions }
): SensitivityAnalysis | null => {
    try {
        const baseProj = projectFinancials(historicalData, assumptions);
        const baseValue = baseProj.incomeStatement.netIncome[4]; // Target Y+5 Net Income
        
        const results: SensitivityPoint[] = SENSITIVITY_VARS_DCF.map(v => {
            const lowAssumptions = { ...assumptions, [v.key]: (assumptions as any)[v.key] - v.change };
            const lowProj = projectFinancials(historicalData, lowAssumptions);
            const lowValue = lowProj.incomeStatement.netIncome[4];
            
            const highAssumptions = { ...assumptions, [v.key]: (assumptions as any)[v.key] + v.change };
            const highProj = projectFinancials(historicalData, highAssumptions);
            const highValue = highProj.incomeStatement.netIncome[4];
            
            return { assumption: v.name, impact: Math.abs(highValue - lowValue), lowValue, highValue };
        });
        
        results.sort((a, b) => b.impact - a.impact);
        return { outputMetric: 'Net Income (Y+5)', baseValue, results };
        
    } catch (e) {
        console.error("Error during sensitivity analysis:", e);
        return null;
    }
};

// --- New Helper for Two-Way Matrix ---
export const calculateSensitivityMatrix = (
    historicalData: HistoricalData,
    assumptions: Assumptions,
    rowParam: { key: string, step: number },
    colParam: { key: string, step: number }
): { rowValues: number[], colValues: number[], matrix: number[][] } => {

    const steps = 2; // 2 steps up, 2 steps down = 5x5 matrix
    const matrix: number[][] = [];
    const rowValues: number[] = [];
    const colValues: number[] = [];

    const baseRowVal = (assumptions as any)[rowParam.key];
    const baseColVal = (assumptions as any)[colParam.key];

    // Generate Axis Values
    for (let r = -steps; r <= steps; r++) {
        rowValues.push(baseRowVal + (r * rowParam.step));
    }
    for (let c = -steps; c <= steps; c++) {
        colValues.push(baseColVal + (c * colParam.step));
    }

    // Calculate Matrix
    for (let r = 0; r < rowValues.length; r++) {
        const rowResults: number[] = [];
        for (let c = 0; c < colValues.length; c++) {
            const rVal = rowValues[r];
            const cVal = colValues[c];

            const tempAssumptions = { ...assumptions, [rowParam.key]: rVal, [colParam.key]: cVal };
            const proj = projectFinancials(historicalData, tempAssumptions);
            // Target: Net Income Y+5
            rowResults.push(proj.incomeStatement.netIncome[4]);
        }
        matrix.push(rowResults);
    }

    return { rowValues, colValues, matrix };
};

export const calculateDupontAnalysis = (projections: Projections, historical: HistoricalData): DupontAnalysis => {
    const dupont: DupontAnalysis = {
        netProfitMargin: [],
        assetTurnover: [],
        equityMultiplier: [],
        roe: [],
    };

    for (let i = 0; i < PROJECTION_YEARS; i++) {
        // Getters from projections
        const netIncome = projections.incomeStatement.netIncome[i];
        const revenue = projections.incomeStatement.revenue[i];
        const totalAssets = projections.balanceSheet.totalAssets[i];
        const totalEquity = projections.balanceSheet.totalEquity[i];

        // Getters for previous year averages
        const lastHistTotalAssets = last(historical.balanceSheet.cash) + last(historical.balanceSheet.accountsReceivable) + last(historical.balanceSheet.inventory) + last(historical.balanceSheet.ppe);
        const prevTotalAssets = i === 0 ? lastHistTotalAssets : projections.balanceSheet.totalAssets[i - 1];
        const lastHistTotalEquity = last(historical.balanceSheet.commonStock) + last(historical.balanceSheet.retainedEarnings);
        const prevTotalEquity = i === 0 ? lastHistTotalEquity : projections.balanceSheet.totalEquity[i - 1];

        // Component calculations
        const avgTotalAssets = (totalAssets + prevTotalAssets) / 2;
        const avgTotalEquity = (totalEquity + prevTotalEquity) / 2;

        const netProfitMargin = revenue > 0 ? netIncome / revenue : 0;
        const assetTurnover = avgTotalAssets > 0 ? revenue / avgTotalAssets : 0;
        const equityMultiplier = avgTotalEquity > 0 ? avgTotalAssets / avgTotalEquity : 0;
        const roe = avgTotalEquity > 0 ? netIncome / avgTotalEquity : 0; // or netProfitMargin * assetTurnover * equityMultiplier

        dupont.netProfitMargin.push(netProfitMargin);
        dupont.assetTurnover.push(assetTurnover);
        dupont.equityMultiplier.push(equityMultiplier);
        dupont.roe.push(roe);
    }
    
    return dupont;
};

export const calculateWorkingCapitalAnalysis = (historical: HistoricalData, projections: Projections): WorkingCapitalAnalysis => {
    const analysis: WorkingCapitalAnalysis = {
        netWorkingCapital: [],
        daysSalesOutstandingDSO: [],
        daysInventoryOutstandingDIO: [],
        daysPayablesOutstandingDPO: [],
        cashConversionCycleCCC: [],
    };

    for (let i = 0; i < PROJECTION_YEARS; i++) {
        // Net Working Capital
        const nwc = projections.balanceSheet.accountsReceivable[i] + projections.balanceSheet.inventory[i] - projections.balanceSheet.accountsPayable[i];
        analysis.netWorkingCapital.push(nwc);

        // Turnover Days Calculation
        const revenue = projections.incomeStatement.revenue[i];
        const cogs = projections.incomeStatement.cogs[i];

        const prevAR = i === 0 ? last(historical.balanceSheet.accountsReceivable) : projections.balanceSheet.accountsReceivable[i - 1];
        const prevInv = i === 0 ? last(historical.balanceSheet.inventory) : projections.balanceSheet.inventory[i - 1];
        const prevAP = i === 0 ? last(historical.balanceSheet.accountsPayable) : projections.balanceSheet.accountsPayable[i - 1];

        const avgAR = (projections.balanceSheet.accountsReceivable[i] + prevAR) / 2;
        const avgInv = (projections.balanceSheet.inventory[i] + prevInv) / 2;
        const avgAP = (projections.balanceSheet.accountsPayable[i] + prevAP) / 2;
        
        const receivablesTurnover = avgAR > 0 ? revenue / avgAR : 0;
        const inventoryTurnover = avgInv > 0 ? cogs / avgInv : 0;
        const payablesTurnover = avgAP > 0 ? cogs / avgAP : 0;

        const dso = receivablesTurnover > 0 ? 365 / receivablesTurnover : 0;
        const dio = inventoryTurnover > 0 ? 365 / inventoryTurnover : 0;
        const dpo = payablesTurnover > 0 ? 365 / payablesTurnover : 0;
        
        analysis.daysSalesOutstandingDSO.push(dso);
        analysis.daysInventoryOutstandingDIO.push(dio);
        analysis.daysPayablesOutstandingDPO.push(dpo);
        analysis.cashConversionCycleCCC.push(dso + dio - dpo);
    }

    return analysis;
};

export const calculateAfn = (historical: HistoricalData, projections: Projections): AfnAnalysis => {
    const afnAnalysis: AfnAnalysis = {
        requiredIncreaseInAssets: [],
        increaseInSpontaneousLiabilities: [],
        increaseInRetainedEarnings: [],
        afn: [],
        sustainableGrowthRate: [],
        internalGrowthRate: [],
        roe: [],
        roa: [],
    };

    // Get Base Year (Y-1) Data
    const baseRevenue = last(historical.incomeStatement.revenue);
    
    // Calculate Base Total Assets (Implicitly, as the provided data structure separates items)
    const baseCash = last(historical.balanceSheet.cash);
    const baseAR = last(historical.balanceSheet.accountsReceivable);
    const baseInv = last(historical.balanceSheet.inventory);
    const basePPE = last(historical.balanceSheet.ppe);
    const baseTotalAssets = baseCash + baseAR + baseInv + basePPE;
    
    // Spontaneous Liabilities (Accounts Payable + Accruals - assuming only AP available in this model)
    const baseSpontaneousLiab = last(historical.balanceSheet.accountsPayable);

    // Ratios relative to Sales (Percentage of Sales Method)
    // A*/S0
    const capitalIntensityRatio = baseRevenue > 0 ? baseTotalAssets / baseRevenue : 0;
    // L*/S0
    const spontaneousLiabilitiesRatio = baseRevenue > 0 ? baseSpontaneousLiab / baseRevenue : 0;

    // Base Equity for SGR calculation
    const baseEquity = last(historical.balanceSheet.commonStock) + last(historical.balanceSheet.retainedEarnings);

    for (let i = 0; i < PROJECTION_YEARS; i++) {
        const projRevenue = projections.incomeStatement.revenue[i];
        const prevRevenue = i === 0 ? baseRevenue : projections.incomeStatement.revenue[i - 1];
        const deltaSales = projRevenue - prevRevenue;

        // 1. Required Increase in Assets: (A*/S0) * Delta Sales
        const requiredIncrease = capitalIntensityRatio * deltaSales;

        // 2. Increase in Spontaneous Liabilities: (L*/S0) * Delta Sales
        const spontaneousIncrease = spontaneousLiabilitiesRatio * deltaSales;

        // 3. Increase in Retained Earnings: M * S1 * RR
        // We use the schedule generated in projectFinancials which now accounts for the global dividend assumption.
        const increaseInRE = projections.retainedEarningsSchedule.endingRetainedEarnings[i] - 
                            projections.retainedEarningsSchedule.beginningRetainedEarnings[i];

        // AFN Formula
        // AFN = Required Asset Increase - Spontaneous Liab Increase - Increase in RE
        const afn = requiredIncrease - spontaneousIncrease - increaseInRE;

        afnAnalysis.requiredIncreaseInAssets.push(requiredIncrease);
        afnAnalysis.increaseInSpontaneousLiabilities.push(spontaneousIncrease);
        afnAnalysis.increaseInRetainedEarnings.push(increaseInRE);
        afnAnalysis.afn.push(afn);

        // Growth Rate Calculations
        // SGR = ROE x b (assuming ROE is calculated on beginning equity)
        // IGR = ROA x b (assuming ROA is calculated on beginning assets)
        
        const projNetIncome = projections.retainedEarningsSchedule.plusNetIncome[i];
        const prevEquity = i === 0 ? baseEquity : projections.balanceSheet.totalEquity[i - 1];
        const prevAssets = i === 0 ? baseTotalAssets : projections.balanceSheet.totalAssets[i - 1];
        
        // Return on Beginning Equity
        const roe = prevEquity > 0 ? projNetIncome / prevEquity : 0;
        // Return on Beginning Assets
        const roa = prevAssets > 0 ? projNetIncome / prevAssets : 0;

        const retentionRatio = projNetIncome > 0 ? increaseInRE / projNetIncome : 0;
        
        const sgr = roe * retentionRatio;
        const igr = roa * retentionRatio;

        afnAnalysis.sustainableGrowthRate.push(sgr);
        afnAnalysis.internalGrowthRate.push(igr);
        afnAnalysis.roe.push(roe);
        afnAnalysis.roa.push(roa);
    }

    return afnAnalysis;
};
