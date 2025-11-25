
import React, { useState } from 'react';
import { HistoricalData, Projections } from '../types';
import {
    ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
    Legend, ResponsiveContainer, ReferenceLine, BarChart, Cell
} from 'recharts';
import { PresentationChartLineIcon, TableCellsIcon } from './icons/Icons';

interface TimeSeriesAnalysisDisplayProps {
    historicalData: HistoricalData;
    projections: Projections;
}

type MetricKey = 'revenue' | 'ebitda' | 'netIncome' | 'cash' | 'totalDebt';

const METRICS: { key: MetricKey; label: string }[] = [
    { key: 'revenue', label: 'Revenue' },
    { key: 'ebitda', label: 'EBITDA' },
    { key: 'netIncome', label: 'Net Income' },
    { key: 'cash', label: 'Cash' },
    { key: 'totalDebt', label: 'Total Debt' }
];

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
};

const calculateCAGR = (startValue: number, endValue: number, years: number): number | null => {
    if (startValue <= 0 || years <= 0) return null;
    // Ensure endValue is positive for real result, otherwise N/M
    if (endValue <= 0) return null; 
    return Math.pow(endValue / startValue, 1 / years) - 1;
};

const TimeSeriesAnalysisDisplay: React.FC<TimeSeriesAnalysisDisplayProps> = ({ historicalData, projections }) => {
    const [selectedMetric, setSelectedMetric] = useState<MetricKey>('revenue');

    // 1. Unify Data
    // Helper to get value safely
    const getHistValue = (metric: MetricKey, index: number) => {
        switch (metric) {
            case 'revenue': return historicalData.incomeStatement.revenue[index];
            case 'ebitda':
                // Calculate Hist EBITDA if not present (EBIT + Dep)
                // EBITDA = Revenue - COGS - SG&A.
                return historicalData.incomeStatement.revenue[index] - historicalData.incomeStatement.cogs[index] - historicalData.incomeStatement.sga[index];
            case 'netIncome':
                // Approximation for historical Net Income (Calculated as EBT - Interest for approximation, or just EBT if tax rate unknown)
                // Using: Revenue - COGS - SGA - Depreciation - Interest
                const ebit = historicalData.incomeStatement.revenue[index] - historicalData.incomeStatement.cogs[index] - historicalData.incomeStatement.sga[index] - historicalData.incomeStatement.depreciation[index];
                return ebit - historicalData.incomeStatement.interestExpense[index]; 
            case 'cash': return historicalData.balanceSheet.cash[index];
            case 'totalDebt': return historicalData.balanceSheet.longTermDebt[index]; 
            default: return 0;
        }
    };

    const getProjValue = (metric: MetricKey, index: number) => {
        switch (metric) {
            case 'revenue': return projections.incomeStatement.revenue[index];
            case 'ebitda': return projections.incomeStatement.ebitda[index];
            case 'netIncome': return projections.incomeStatement.netIncome[index];
            case 'cash': return projections.balanceSheet.cash[index];
            case 'totalDebt': return projections.balanceSheet.longTermDebt[index];
            default: return 0;
        }
    };

    const combinedData = [];
    // Historical Y-3 to Y-1
    const histYears = ['Y-3', 'Y-2', 'Y-1'];
    histYears.forEach((year, i) => {
        const val = getHistValue(selectedMetric, i);
        combinedData.push({
            year,
            value: val,
            type: 'Historical',
            growth: i > 0 ? (val - getHistValue(selectedMetric, i - 1)) / getHistValue(selectedMetric, i - 1) : 0
        });
    });

    // Projected Y+1 to Y+5
    const projYears = ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5'];
    projYears.forEach((year, i) => {
        const val = getProjValue(selectedMetric, i);
        const prevVal = i === 0 ? getHistValue(selectedMetric, 2) : getProjValue(selectedMetric, i - 1);
        combinedData.push({
            year,
            value: val,
            type: 'Projected',
            growth: prevVal !== 0 ? (val - prevVal) / prevVal : 0
        });
    });

    // CAGR Calculations for Selected Metric
    const histStart = getHistValue(selectedMetric, 0); // Y-3
    const histEnd = getHistValue(selectedMetric, 2); // Y-1
    const histCAGR = calculateCAGR(histStart, histEnd, 2);

    const projStart = histEnd; // Base for projection is Y-1
    const projEnd = getProjValue(selectedMetric, 4); // Y+5
    const projCAGR = calculateCAGR(projStart, projEnd, 6); // Y-1 to Y+5 is 6 years span

    // Generate Summary for All Metrics
    const cagrSummary = METRICS.map(metric => {
        const hStart = getHistValue(metric.key, 0);
        const hEnd = getHistValue(metric.key, 2);
        const hCAGR = calculateCAGR(hStart, hEnd, 2);

        const pStart = hEnd;
        const pEnd = getProjValue(metric.key, 4);
        const pCAGR = calculateCAGR(pStart, pEnd, 6);

        return {
            label: metric.label,
            histCAGR: hCAGR,
            projCAGR: pCAGR
        };
    });

    return (
        <div className="space-y-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                    <div className="flex items-center gap-3 mb-4 md:mb-0">
                        <PresentationChartLineIcon className="h-8 w-8 text-sky-400" />
                        <div>
                            <h2 className="text-2xl font-semibold text-white">Time Series Analysis</h2>
                            <p className="text-slate-400 text-sm">Historical trends vs. Future projections (Y-3 to Y+5)</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-slate-300">Metric:</label>
                        <select
                            value={selectedMetric}
                            onChange={(e) => setSelectedMetric(e.target.value as MetricKey)}
                            className="bg-slate-700 border-slate-600 rounded-md py-2 px-3 focus:ring-sky-500 focus:border-sky-500 text-white"
                        >
                            {METRICS.map(m => (
                                <option key={m.key} value={m.key}>{m.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Stats Cards for Selected Metric */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600">
                        <p className="text-xs text-slate-400 uppercase font-semibold">Historical CAGR (Y-3 to Y-1)</p>
                        <p className={`text-2xl font-mono font-bold mt-1 ${histCAGR && histCAGR >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {histCAGR !== null ? `${(histCAGR * 100).toFixed(1)}%` : 'N/M'}
                        </p>
                    </div>
                    <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600">
                        <p className="text-xs text-slate-400 uppercase font-semibold">Projected CAGR (Y-1 to Y+5)</p>
                        <p className={`text-2xl font-mono font-bold mt-1 ${projCAGR && projCAGR >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {projCAGR !== null ? `${(projCAGR * 100).toFixed(1)}%` : 'N/M'}
                        </p>
                    </div>
                     <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600">
                        <p className="text-xs text-slate-400 uppercase font-semibold">Total Value Creation</p>
                        <p className="text-2xl font-mono font-bold text-white mt-1">
                            {formatCurrency(projEnd - histEnd)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Net change from Y-1 to Y+5</p>
                    </div>
                </div>

                {/* Main Chart */}
                <div className="h-80 w-full mb-8">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={combinedData} margin={{ top: 10, right: 30, left: 20, bottom: 10 }}>
                             <defs>
                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                            <XAxis dataKey="year" stroke="#94a3b8" tick={{fontSize: 12}} />
                            <YAxis stroke="#94a3b8" tickFormatter={(val) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(val)} />
                            <RechartsTooltip
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                                formatter={(value: number) => formatCurrency(value)}
                            />
                            <Legend />
                            <ReferenceLine x="Y-1" stroke="#facc15" strokeDasharray="3 3" label={{ value: 'Forecast Start', position: 'insideTopRight', fill: '#facc15', fontSize: 10 }} />
                            <Line
                                type="monotone"
                                dataKey="value"
                                name={METRICS.find(m => m.key === selectedMetric)?.label}
                                stroke="#38bdf8"
                                strokeWidth={3}
                                dot={{ r: 4, fill: '#38bdf8', strokeWidth: 2, stroke: '#0f172a' }}
                                activeDot={{ r: 6 }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>

                {/* Growth Chart */}
                <div className="h-48 w-full mb-8">
                    <h4 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Year-over-Year Growth (%)</h4>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={combinedData.slice(1)} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                            <XAxis dataKey="year" stroke="#94a3b8" tick={{fontSize: 12}} />
                            <YAxis stroke="#94a3b8" tickFormatter={(val) => `${(val * 100).toFixed(0)}%`} />
                            <RechartsTooltip
                                cursor={{fill: 'rgba(148, 163, 184, 0.1)'}}
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                                formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
                            />
                            <ReferenceLine y={0} stroke="#94a3b8" />
                            <Bar dataKey="growth" name="YoY Growth" fill="#8884d8">
                                {combinedData.slice(1).map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.growth >= 0 ? '#10b981' : '#f43f5e'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* CAGR Summary Table */}
                <div className="mt-8 pt-6 border-t border-slate-700">
                    <div className="flex items-center gap-2 mb-4">
                        <TableCellsIcon className="h-5 w-5 text-emerald-400" />
                        <h3 className="text-lg font-semibold text-white">Growth Summary (CAGR)</h3>
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-slate-700">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr>
                                    <th className="px-6 py-3">Metric</th>
                                    <th className="px-6 py-3 text-right">Historical CAGR (Y-3 to Y-1)</th>
                                    <th className="px-6 py-3 text-right">Projected CAGR (Y-1 to Y+5)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {cagrSummary.map((item) => (
                                    <tr key={item.label} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-3 font-medium text-white">{item.label}</td>
                                        <td className={`px-6 py-3 text-right font-mono font-medium ${item.histCAGR && item.histCAGR >= 0 ? 'text-emerald-400' : item.histCAGR === null ? 'text-slate-500' : 'text-red-400'}`}>
                                            {item.histCAGR !== null ? `${(item.histCAGR * 100).toFixed(2)}%` : 'N/M'}
                                        </td>
                                        <td className={`px-6 py-3 text-right font-mono font-medium ${item.projCAGR && item.projCAGR >= 0 ? 'text-emerald-400' : item.projCAGR === null ? 'text-slate-500' : 'text-red-400'}`}>
                                            {item.projCAGR !== null ? `${(item.projCAGR * 100).toFixed(2)}%` : 'N/M'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default TimeSeriesAnalysisDisplay;
