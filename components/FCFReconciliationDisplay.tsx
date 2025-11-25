
import React from 'react';
import { Projections, Assumptions, HistoricalData } from '../types';
import FinancialDataTable from './FinancialDataTable';

interface FCFReconciliationDisplayProps {
    projections: Projections;
    assumptions: Assumptions;
    historicalData: HistoricalData;
}

const last = (arr: number[]) => arr[arr.length - 1];

const FCFReconciliationDisplay: React.FC<FCFReconciliationDisplayProps> = ({ projections, assumptions, historicalData }) => {
    const years = ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5'];
    const projectionYears = 5;
    
    const netIncome = projections.incomeStatement.netIncome;
    const interestExpense = projections.incomeStatement.interestExpense;
    const taxRate = assumptions.taxRate;
    
    // Calculate items
    const marginalTaxRate = Array(projectionYears).fill(taxRate);
    const interestTaxShield = interestExpense.map(i => i * taxRate);
    // NOPAT = Net Income + Interest * (1 - t) 
    const nopat = netIncome.map((ni, i) => ni + interestExpense[i] * (1 - taxRate));

    const depreciation = projections.incomeStatement.depreciation;
    // Placeholders for items requested but not modeled
    const changeInAmortization = Array(projectionYears).fill(0);
    const changeInDeferredTaxes = Array(projectionYears).fill(0);

    const lessCapex = [];
    const lessChangeInNetWorkingCapital = [];
    const freeCashFlow = [];

    for (let i = 0; i < projectionYears; i++) {
        // Capex = PPE_end - PPE_begin + Depreciation
        const ppeEnd = projections.balanceSheet.ppe[i];
        const ppeBegin = i === 0 ? last(historicalData.balanceSheet.ppe) : projections.balanceSheet.ppe[i-1];
        const dep = depreciation[i];
        const capexVal = ppeEnd - ppeBegin + dep;
        
        // NWC Change
        const arEnd = projections.balanceSheet.accountsReceivable[i];
        const invEnd = projections.balanceSheet.inventory[i];
        const apEnd = projections.balanceSheet.accountsPayable[i];
        const nwcEnd = arEnd + invEnd - apEnd;

        const arBegin = i === 0 ? last(historicalData.balanceSheet.accountsReceivable) : projections.balanceSheet.accountsReceivable[i-1];
        const invBegin = i === 0 ? last(historicalData.balanceSheet.inventory) : projections.balanceSheet.inventory[i-1];
        const apBegin = i === 0 ? last(historicalData.balanceSheet.accountsPayable) : projections.balanceSheet.accountsPayable[i-1];
        const nwcBegin = arBegin + invBegin - apBegin;
        const nwcChangeVal = nwcEnd - nwcBegin;

        lessCapex.push(capexVal);
        lessChangeInNetWorkingCapital.push(nwcChangeVal);
        
        // FCF = NOPAT + Dep + Amort + DeferredTaxes - Capex - ChangeNWC
        const fcfVal = nopat[i] + dep + 0 + 0 - capexVal - nwcChangeVal;
        freeCashFlow.push(fcfVal);
    }

    const pnlData = {
        netIncome,
        plusInterestExpense: interestExpense,
        marginalTaxRate,
        interestTaxShield,
        nopat
    };

    const bsData = {
        nopat,
        plusDepreciation: depreciation,
        changeInAmortization, 
        changeInDeferredTaxes,
        lessCapex,
        lessChangeInNetWorkingCapital,
        freeCashFlow
    };

    return (
        <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700 mt-8">
             <h2 className="text-2xl font-semibold text-white mb-4">Free Cash Flow Reconciliation</h2>
             <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <FinancialDataTable 
                    title="Reconcile with P&L" 
                    data={pnlData} 
                    years={years} 
                />
                <FinancialDataTable 
                    title="Reconcile with Balance Sheet" 
                    data={bsData} 
                    years={years} 
                />
             </div>
        </div>
    );
};

export default FCFReconciliationDisplay;
