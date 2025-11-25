
import React, { useState, useMemo } from 'react';
import { HistoricalData, Projections, Statement } from '../types';
import FinancialDataTable from './FinancialDataTable';
import { PercentBadgeIcon } from './icons/Icons';

interface CommonSizeAnalysisDisplayProps {
    historicalData: HistoricalData;
    projections: Projections;
}

const CommonSizeAnalysisDisplay: React.FC<CommonSizeAnalysisDisplayProps> = ({ historicalData, projections }) => {
    const [activeTab, setActiveTab] = useState<'income' | 'balance'>('income');

    // Calculate percentages helper
    const calculateCommonSize = (statement: Statement, denominator: number[]): Statement => {
        const result: Statement = {};
        Object.keys(statement).forEach(key => {
            result[key] = statement[key].map((val, i) => {
                const base = denominator[i];
                return base !== 0 ? val / base : 0;
            });
        });
        return result;
    };

    // Data Preparation
    const commonSizeData = useMemo(() => {
        // 1. Income Statement Base: Revenue
        const histRevenue = historicalData.incomeStatement.revenue;
        const projRevenue = projections.incomeStatement.revenue;

        const histCommonSizeIS = calculateCommonSize(historicalData.incomeStatement, histRevenue);
        const projCommonSizeIS = calculateCommonSize(projections.incomeStatement, projRevenue);

        // 2. Balance Sheet Base: Total Assets
        // Note: Historical Data might not have 'totalAssets' explicitly calculated in the state, so we calculate it here.
        const histAssets: number[] = [];
        const numHistYears = historicalData.balanceSheet.cash.length;
        
        for(let i = 0; i < numHistYears; i++) {
            // Total Assets = Cash + AR + Inventory + PPE
            const total = historicalData.balanceSheet.cash[i] + 
                          historicalData.balanceSheet.accountsReceivable[i] + 
                          historicalData.balanceSheet.inventory[i] + 
                          historicalData.balanceSheet.ppe[i];
            histAssets.push(total);
        }

        const projAssets = projections.balanceSheet.totalAssets;

        const histCommonSizeBS = calculateCommonSize(historicalData.balanceSheet, histAssets);
        const projCommonSizeBS = calculateCommonSize(projections.balanceSheet, projAssets);

        return {
            income: {
                historical: histCommonSizeIS,
                projected: projCommonSizeIS
            },
            balance: {
                historical: histCommonSizeBS,
                projected: projCommonSizeBS
            }
        };

    }, [historicalData, projections]);

    return (
        <div className="space-y-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <PercentBadgeIcon className="h-8 w-8 text-sky-400" />
                        <div>
                            <h2 className="text-2xl font-semibold text-white">Common Size Analysis</h2>
                            <p className="text-slate-400 text-sm">Standardized financials expressed as percentages.</p>
                        </div>
                    </div>
                    
                    <div className="flex bg-slate-700 rounded-lg p-1">
                        <button
                            onClick={() => setActiveTab('income')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'income' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                            Income Statement (% of Rev)
                        </button>
                        <button
                            onClick={() => setActiveTab('balance')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'balance' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                            Balance Sheet (% of Assets)
                        </button>
                    </div>
                </div>

                <div className="space-y-8">
                    <FinancialDataTable
                        title={activeTab === 'income' ? "Historical ( % of Revenue )" : "Historical ( % of Total Assets )"}
                        data={commonSizeData[activeTab].historical}
                        years={['Y-3', 'Y-2', 'Y-1']}
                        forceFormat="percentage"
                    />
                    
                    <FinancialDataTable
                        title={activeTab === 'income' ? "Projected ( % of Revenue )" : "Projected ( % of Total Assets )"}
                        data={commonSizeData[activeTab].projected}
                        years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']}
                        forceFormat="percentage"
                    />
                </div>
            </div>
        </div>
    );
};

export default CommonSizeAnalysisDisplay;
