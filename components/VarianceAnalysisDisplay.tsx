
import React from 'react';
import { Statement, ActualsStatement } from '../types';
import { ArrowTrendingUpIcon, ExclamationTriangleIcon } from './icons/Icons';

interface VarianceAnalysisDisplayProps {
    year: string;
    projectedIncomeStatement: Statement;
    actuals: ActualsStatement;
    onActualsChange: (metric: string, value: number) => void;
}

// Key metrics to analyze. Expanded to capture full P&L drivers.
const metricsToAnalyze: { key: string; name: string; type: 'revenue' | 'expense' | 'profit' }[] = [
    { key: 'revenue', name: 'Revenue', type: 'revenue' },
    { key: 'cogs', name: 'COGS', type: 'expense' },
    { key: 'sga', name: 'SG&A', type: 'expense' },
    { key: 'ebitda', name: 'EBITDA', type: 'profit' },
    { key: 'depreciation', name: 'Depreciation', type: 'expense' },
    { key: 'ebit', name: 'EBIT', type: 'profit' },
    { key: 'interestExpense', name: 'Interest Exp.', type: 'expense' },
    { key: 'netIncome', name: 'Net Income', type: 'profit' },
];

const formatCurrency = (value: number) => {
    if (isNaN(value)) return 'N/A';
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const formatted = absValue.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    return isNegative ? `(${formatted})` : formatted;
};

const formatPercentage = (value: number) => {
    if (isNaN(value) || !isFinite(value)) return 'N/A';
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const formatted = `${(absValue * 100).toFixed(1)}%`;
    return isNegative ? `(${formatted})` : formatted;
};

const VarianceAnalysisDisplay: React.FC<VarianceAnalysisDisplayProps> = ({ year, projectedIncomeStatement, actuals, onActualsChange }) => {
    const yearIndex = parseInt(year.replace('Y+', '')) - 1;

    const handleInputChange = (metric: string, value: string) => {
        const numericValue = parseFloat(value);
        onActualsChange(metric, isNaN(numericValue) ? 0 : numericValue);
    };

    const getVarianceColor = (variance: number, type: 'revenue' | 'expense' | 'profit') => {
        if (variance === 0) return 'text-slate-400';
        if (type === 'expense') {
            return variance > 0 ? 'text-red-400' : 'text-green-400'; // Higher expense is bad (unfavorable)
        }
        return variance > 0 ? 'text-green-400' : 'text-red-400'; // Higher revenue/profit is good (favorable)
    };

    const getVarianceStatus = (variance: number, type: 'revenue' | 'expense' | 'profit') => {
        if (variance === 0) return 'Neutral';
        if (type === 'expense') {
            return variance > 0 ? 'Unfavorable' : 'Favorable';
        }
        return variance > 0 ? 'Favorable' : 'Unfavorable';
    };

    // Calculate Drivers
    const analyzedMetrics = metricsToAnalyze.map(m => {
        const projectedValue = projectedIncomeStatement[m.key]?.[yearIndex] ?? 0;
        const actualValue = actuals[m.key] ?? 0;
        const varianceValue = actualValue - projectedValue;
        const variancePercent = projectedValue !== 0 ? varianceValue / Math.abs(projectedValue) : 0;
        const status = getVarianceStatus(varianceValue, m.type);
        
        return {
            ...m,
            projectedValue,
            actualValue,
            varianceValue,
            variancePercent,
            status,
            absVariance: Math.abs(varianceValue)
        };
    });

    // Sort by absolute variance impact to find top 3 drivers
    const topDrivers = [...analyzedMetrics]
        .sort((a, b) => b.absVariance - a.absVariance)
        .slice(0, 3);
    
    return (
        <div className="space-y-6 mt-4">
            
            {/* Top 3 Drivers Section */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                    <ExclamationTriangleIcon className="h-6 w-6 text-sky-400" />
                    <h3 className="text-lg font-bold text-white">Top 3 Variance Drivers</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {topDrivers.map((driver, idx) => (
                        <div key={driver.key} className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-2 opacity-10 text-6xl font-bold text-slate-500 leading-none pointer-events-none">
                                {idx + 1}
                            </div>
                            <p className="text-sm text-slate-400 uppercase tracking-wider font-semibold mb-1">{driver.name}</p>
                            <div className="flex items-baseline gap-2">
                                <span className={`text-2xl font-mono font-bold ${getVarianceColor(driver.varianceValue, driver.type)}`}>
                                    {formatCurrency(driver.varianceValue)}
                                </span>
                                <span className={`text-sm font-medium ${getVarianceColor(driver.varianceValue, driver.type)}`}>
                                    {driver.status}
                                </span>
                            </div>
                            <div className="mt-2 text-xs text-slate-400">
                                Budget: <span className="text-slate-200">{formatCurrency(driver.projectedValue)}</span> vs Actual: <span className="text-slate-200">{formatCurrency(driver.actualValue)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input Section */}
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-semibold text-sky-300 mb-4">Input Actuals</h3>
                    <p className="text-xs text-slate-500 mb-4">Enter actual performance data to compare against the budget (projections) for {year}.</p>
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                        {metricsToAnalyze.map(({ key, name }) => (
                            <div key={key}>
                                <label className="block text-sm font-medium text-slate-400">{name}</label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">$</span>
                                    <input
                                        type="number"
                                        placeholder="0"
                                        value={actuals[key] ?? ''}
                                        onChange={e => handleInputChange(key, e.target.value)}
                                        className="w-full bg-slate-700 border-slate-600 rounded-md py-2 pl-7 pr-3 focus:ring-sky-500 focus:border-sky-500 text-white"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Analysis Section */}
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-semibold text-emerald-300 mb-4">Budget vs. Actuals Detail</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-400 uppercase">
                                <tr>
                                    <th className="py-2 px-2">Metric</th>
                                    <th className="py-2 px-2 text-right">Budget</th>
                                    <th className="py-2 px-2 text-right">Actual</th>
                                    <th className="py-2 px-2 text-right">Var ($)</th>
                                    <th className="py-2 px-2 text-right">Var (%)</th>
                                </tr>
                            </thead>
                            <tbody className="text-slate-200">
                                {analyzedMetrics.map((item) => {
                                    const varianceColor = getVarianceColor(item.varianceValue, item.type);

                                    return (
                                        <tr key={item.key} className="border-t border-slate-700 hover:bg-slate-800/50 transition-colors">
                                            <td className="py-3 px-2 font-medium">{item.name}</td>
                                            <td className={`py-3 px-2 text-right font-mono text-slate-400`}>{formatCurrency(item.projectedValue)}</td>
                                            <td className={`py-3 px-2 text-right font-mono ${item.actualValue < 0 ? 'text-red-400' : 'text-white'}`}>{formatCurrency(item.actualValue)}</td>
                                            <td className={`py-3 px-2 text-right font-mono font-semibold ${varianceColor}`}>
                                                {formatCurrency(item.varianceValue)}
                                            </td>
                                            <td className={`py-3 px-2 text-right font-mono font-semibold ${varianceColor}`}>
                                                {formatPercentage(item.variancePercent)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VarianceAnalysisDisplay;
