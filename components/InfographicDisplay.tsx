
import React from 'react';
import { Projections } from '../types';
import { BanknotesIcon, ChartPieIcon, ArrowTrendingUpIcon } from './icons/Icons';

interface InfographicDisplayProps {
  projections: Projections | null;
}

const formatValue = (value: number | undefined, format: 'currency' | 'percentage' | 'number' | 'multiple') => {
    if (value === undefined || isNaN(value)) return 'N/A';
    
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    let formattedValue: string;

    switch(format) {
      case 'currency':
        formattedValue = absValue.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
        break;
      case 'percentage':
        formattedValue = `${(absValue * 100).toFixed(1)}%`;
        break;
      case 'multiple':
        formattedValue = `${absValue.toFixed(1)}x`;
        break;
      default:
        formattedValue = absValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
        break;
    }
    return isNegative ? `(${formattedValue})` : formattedValue;
};

const last = (arr: number[]) => arr[arr.length - 1];


const InfographicDisplay: React.FC<InfographicDisplayProps> = ({ projections }) => {
    if (!projections) return null;

    // Use Y+5 (index 4) for snapshot
    const revenueY5 = projections.incomeStatement.revenue[4];
    const netIncomeY5 = projections.incomeStatement.netIncome[4];
    const cashY5 = projections.balanceSheet.cash[4];
    const cagr = (Math.pow(revenueY5 / projections.incomeStatement.revenue[0], 1/4) - 1);

    return (
        <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700 space-y-6">
            <h4 className="text-md font-semibold text-white mb-4 text-center border-b border-slate-700 pb-2">5-Year Forecast Summary</h4>
            
            <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl border border-slate-600">
                    <div className="flex items-center gap-3">
                        <ArrowTrendingUpIcon className="h-8 w-8 text-sky-400" />
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Projected Revenue (Y+5)</p>
                            <p className="text-lg font-bold text-white">{formatValue(revenueY5, 'currency')}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-emerald-400 font-mono">{formatValue(cagr, 'percentage')} CAGR</p>
                    </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl border border-slate-600">
                     <div className="flex items-center gap-3">
                        <ChartPieIcon className="h-8 w-8 text-emerald-400" />
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Net Income (Y+5)</p>
                            <p className="text-lg font-bold text-white">{formatValue(netIncomeY5, 'currency')}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl border border-slate-600">
                     <div className="flex items-center gap-3">
                        <BanknotesIcon className="h-8 w-8 text-indigo-400" />
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Cash Balance (Y+5)</p>
                            <p className="text-lg font-bold text-white">{formatValue(cashY5, 'currency')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InfographicDisplay;
