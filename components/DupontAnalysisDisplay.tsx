
import React from 'react';
import { DupontAnalysis } from '../types';

interface DupontAnalysisDisplayProps {
    data: DupontAnalysis;
}

const formatValue = (value: number, format: 'percentage' | 'multiple') => {
    if (isNaN(value) || value === undefined) return 'N/A';
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    let formattedValue: string;

    if (format === 'percentage') {
        formattedValue = `${(absValue * 100).toFixed(1)}%`;
    } else { // multiple
        formattedValue = `${absValue.toFixed(1)}x`;
    }
    return isNegative ? `(${formattedValue})` : formattedValue;
};


const DupontAnalysisDisplay: React.FC<DupontAnalysisDisplayProps> = ({ data }) => (
    <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
        <h3 className="text-xl font-semibold text-sky-300 mb-4">DuPont Analysis (ROE Decomposition)</h3>
        <p className="text-sm text-slate-400 mb-4 max-w-prose">
            The DuPont analysis is a framework that breaks down Return on Equity (ROE) into three key components: Profitability (Net Profit Margin), Asset Efficiency (Asset Turnover), and Financial Leverage (Equity Multiplier). This helps identify the primary drivers of ROE performance.
        </p>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-400 uppercase">
                    <tr>
                        <th className="py-2 px-2">Metric</th>
                        {['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5'].map(y => <th key={y} className="py-2 px-2 text-right">{y}</th>)}
                    </tr>
                </thead>
                <tbody className="text-slate-200">
                    <tr className="border-t border-slate-700">
                        <td className="py-3 px-2 font-medium">Net Profit Margin</td>
                        {data.netProfitMargin.map((v, i) => <td key={i} className="py-3 px-2 text-right font-mono">{formatValue(v, 'percentage')}</td>)}
                    </tr>
                    <tr className="border-t border-slate-700">
                        <td className="py-3 px-2 font-medium">x Asset Turnover</td>
                        {data.assetTurnover.map((v, i) => <td key={i} className="py-3 px-2 text-right font-mono">{formatValue(v, 'multiple')}</td>)}
                    </tr>
                    <tr className="border-t border-slate-700">
                        <td className="py-3 px-2 font-medium">x Equity Multiplier</td>
                        {data.equityMultiplier.map((v, i) => <td key={i} className="py-3 px-2 text-right font-mono">{formatValue(v, 'multiple')}</td>)}
                    </tr>
                    <tr className="border-t-2 border-sky-400">
                        <td className="py-3 px-2 font-bold text-white">= Return on Equity (ROE)</td>
                        {data.roe.map((v, i) => <td key={i} className="py-3 px-2 text-right font-mono font-bold text-sky-300">{formatValue(v, 'percentage')}</td>)}
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
);

export default DupontAnalysisDisplay;
