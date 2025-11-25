
import React, { useMemo, useState } from 'react';
import { Assumptions, HistoricalData, SensitivityAnalysis } from '../types';
import { calculateSensitivityMatrix } from '../utils/financialCalculations';
import { AdjustmentsHorizontalIcon } from './icons/Icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface SensitivityAnalysisDisplayProps {
    historicalData: HistoricalData;
    assumptions: Assumptions;
    sensitivityAnalysis: SensitivityAnalysis | null;
}

const VARIABLES = [
    { key: 'revenueGrowth', label: 'Revenue Growth', isPercentage: true, defaultStep: 0.01 },
    { key: 'cogsPercentage', label: 'COGS %', isPercentage: true, defaultStep: 0.01 },
    { key: 'sgaPercentage', label: 'SG&A %', isPercentage: true, defaultStep: 0.005 },
    { key: 'taxRate', label: 'Tax Rate', isPercentage: true, defaultStep: 0.01 },
];

const formatValue = (val: number, isPercentage: boolean, isMultiple: boolean, isCurrency: boolean) => {
    if (isPercentage) return `${(val * 100).toFixed(2)}%`;
    if (isMultiple) return `${val.toFixed(1)}x`;
    if (isCurrency) return val.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    return val.toFixed(2);
};

const TornadoChart: React.FC<{ data: SensitivityAnalysis }> = ({ data }) => {
    const { baseValue, results, outputMetric } = data;
    const chartData = results.map(r => ({
        name: r.assumption,
        low: r.lowValue - baseValue,
        high: r.highValue - baseValue,
    })).reverse();

    const domain = [Math.min(...chartData.map(d => d.low)) * 1.2, Math.max(...chartData.map(d => d.high)) * 1.2];

    return (
        <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 30, bottom: 5 }} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis type="number" stroke="#94a3b8" domain={domain} tickFormatter={v => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(v + baseValue)} />
                    <YAxis type="category" dataKey="name" stroke="#94a3b8" width={120} tick={{ fontSize: 12 }} />
                    <RechartsTooltip cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }} content={({ active, payload, label }) => {
                        if (active && payload?.length) {
                            const lowVal = payload[0].value + baseValue;
                            const highVal = payload[1].value + baseValue;
                            return (
                                <div className="bg-slate-800 border border-slate-600 p-2 rounded shadow-lg text-sm">
                                    <p className="font-bold text-slate-200">{label}</p>
                                    <p className="text-red-400">Low: {formatValue(lowVal, false, false, true)}</p>
                                    <p className="text-green-400">High: {formatValue(highVal, false, false, true)}</p>
                                </div>
                            );
                        }
                        return null;
                    }} />
                    <ReferenceLine x={0} stroke="#cbd5e1" />
                    <Bar dataKey="low" fill="#f43f5e" stackId="a" />
                    <Bar dataKey="high" fill="#10b981" stackId="a" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

const SensitivityAnalysisDisplay: React.FC<SensitivityAnalysisDisplayProps> = ({
    historicalData,
    assumptions,
    sensitivityAnalysis
}) => {
    // Default selections
    const initialRowKey = 'revenueGrowth';
    const initialColKey = 'cogsPercentage';

    const [rowVarKey, setRowVarKey] = useState(initialRowKey);
    const [colVarKey, setColVarKey] = useState(initialColKey);
    const [rowStep, setRowStep] = useState(VARIABLES.find(v => v.key === initialRowKey)?.defaultStep || 0.01);
    const [colStep, setColStep] = useState(VARIABLES.find(v => v.key === initialColKey)?.defaultStep || 0.01);

    // Calculate Matrix on render
    const { rowValues, colValues, matrix } = useMemo(() => {
        return calculateSensitivityMatrix(
            historicalData,
            assumptions,
            { key: rowVarKey, step: rowStep },
            { key: colVarKey, step: colStep }
        );
    }, [historicalData, assumptions, rowVarKey, colVarKey, rowStep, colStep]);

    const getCellColor = (val: number) => {
        // Simple coloring logic: Higher is usually green for Price/IRR/Net Income.
        // Get Min/Max for scaling
        const allVals = matrix.flat();
        const min = Math.min(...allVals);
        const max = Math.max(...allVals);
        const range = max - min || 1;
        const normalized = (val - min) / range; // 0 to 1

        // Interpolate between Red (0) -> Yellow (0.5) -> Green (1)
        // Low = Red (244, 63, 94), Mid = Yellow (250, 204, 21), High = Green (16, 185, 129)
        
        let r, g, b;
        if (normalized < 0.5) {
             // Red to Yellow
             const t = normalized * 2; 
             r = Math.round(244 + (250 - 244) * t);
             g = Math.round(63 + (204 - 63) * t);
             b = Math.round(94 + (21 - 94) * t);
        } else {
             // Yellow to Green
             const t = (normalized - 0.5) * 2;
             r = Math.round(250 + (16 - 250) * t);
             g = Math.round(204 + (185 - 204) * t);
             b = Math.round(21 + (129 - 21) * t);
        }
        
        return `rgb(${r}, ${g}, ${b})`;
    };

    const getLabel = (key: string) => VARIABLES.find(v => v.key === key)?.label || key;
    const isPercent = (key: string) => VARIABLES.find(v => v.key === key)?.isPercentage || false;

    return (
        <div className="space-y-8">
             {/* 1. Two-Way Data Table */}
             <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div className="flex items-center gap-3">
                        <AdjustmentsHorizontalIcon className="h-8 w-8 text-sky-400" />
                        <div>
                            <h2 className="text-2xl font-semibold text-white">Sensitivity Matrix</h2>
                            <p className="text-slate-400 text-sm">Analyze how changes in two variables simultaneously impact Net Income (Y+5).</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Controls */}
                    <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600 space-y-4">
                        <h3 className="text-sm font-semibold text-slate-300 uppercase">Y-Axis (Rows)</h3>
                        <div>
                            <select
                                value={rowVarKey}
                                onChange={e => {
                                    const key = e.target.value;
                                    setRowVarKey(key);
                                    setRowStep(VARIABLES.find(v => v.key === key)?.defaultStep || 0.01);
                                }}
                                className="w-full bg-slate-800 border-slate-600 rounded-md py-2 px-3 text-white mb-2"
                            >
                                {VARIABLES.map(v => <option key={v.key} value={v.key}>{v.label}</option>)}
                            </select>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-slate-400">Step:</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    value={rowStep}
                                    onChange={e => setRowStep(parseFloat(e.target.value))}
                                    className="w-20 bg-slate-800 border-slate-600 rounded-md py-1 px-2 text-sm text-white"
                                />
                            </div>
                        </div>

                        <h3 className="text-sm font-semibold text-slate-300 uppercase pt-2 border-t border-slate-600">X-Axis (Columns)</h3>
                         <div>
                            <select
                                value={colVarKey}
                                onChange={e => {
                                    const key = e.target.value;
                                    setColVarKey(key);
                                    setColStep(VARIABLES.find(v => v.key === key)?.defaultStep || 0.01);
                                }}
                                className="w-full bg-slate-800 border-slate-600 rounded-md py-2 px-3 text-white mb-2"
                            >
                                {VARIABLES.map(v => <option key={v.key} value={v.key}>{v.label}</option>)}
                            </select>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-slate-400">Step:</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    value={colStep}
                                    onChange={e => setColStep(parseFloat(e.target.value))}
                                    className="w-20 bg-slate-800 border-slate-600 rounded-md py-1 px-2 text-sm text-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Matrix Table */}
                    <div className="lg:col-span-2 overflow-x-auto">
                        <table className="w-full text-sm text-center border-collapse">
                            <thead>
                                <tr>
                                    <th className="p-2 text-slate-400 font-normal italic border-b border-r border-slate-700 bg-slate-800/50">
                                        {getLabel(rowVarKey)} \ {getLabel(colVarKey)}
                                    </th>
                                    {colValues.map((cVal, i) => (
                                        <th key={i} className={`p-2 border-b border-slate-700 font-mono ${i === 2 ? 'bg-sky-900/20 text-sky-300 font-bold' : 'text-slate-300'}`}>
                                            {formatValue(cVal, isPercent(colVarKey), false, false)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rowValues.map((rVal, rIdx) => (
                                    <tr key={rIdx}>
                                        <th className={`p-2 border-r border-slate-700 font-mono ${rIdx === 2 ? 'bg-sky-900/20 text-sky-300 font-bold' : 'text-slate-300'}`}>
                                            {formatValue(rVal, isPercent(rowVarKey), false, false)}
                                        </th>
                                        {matrix[rIdx].map((res, cIdx) => (
                                            <td key={cIdx} className="p-2 border border-slate-700/50" style={{ color: getCellColor(res), fontWeight: (rIdx === 2 && cIdx === 2) ? 'bold' : 'normal' }}>
                                                {new Intl.NumberFormat('en-US', { notation: 'compact' }).format(res)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
             </div>

             {/* 2. Tornado Chart */}
             {sensitivityAnalysis && (
                 <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                    <div className="mb-6">
                        <h3 className="text-xl font-semibold text-white">Sensitivity Tornado Chart</h3>
                        <p className="text-sm text-slate-400">
                            Impact of key variables on {sensitivityAnalysis.outputMetric} (Base: {formatValue(sensitivityAnalysis.baseValue, false, false, true)})
                        </p>
                    </div>
                    <TornadoChart data={sensitivityAnalysis} />
                 </div>
             )}
        </div>
    );
};

export default SensitivityAnalysisDisplay;
