
import React from 'react';
import { Ratios, IndustryBenchmarks } from '../types';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

interface BenchmarkingDisplayProps {
    ratios: Ratios;
    benchmarks: IndustryBenchmarks;
}

const unfavorableMetrics = ['dpo', 'dio', 'ccc', 'debtto', 'days'];
const isFavorable = (key: string, companyVal: number, benchmarkVal: number): 'favorable' | 'unfavorable' | 'neutral' => {
    if (companyVal === benchmarkVal || isNaN(companyVal) || isNaN(benchmarkVal)) return 'neutral';
    const isLowerBetter = unfavorableMetrics.some(m => key.toLowerCase().includes(m));
    if (isLowerBetter) {
        return companyVal < benchmarkVal ? 'favorable' : 'unfavorable';
    }
    return companyVal > benchmarkVal ? 'favorable' : 'unfavorable';
};

const getVarianceColor = (status: 'favorable' | 'unfavorable' | 'neutral') => {
    if (status === 'favorable') return 'text-green-400';
    if (status === 'unfavorable') return 'text-red-400';
    return 'text-slate-400';
};

const formatHeader = (key: string) => {
    if (key === 'returnOnEquityROE') return 'Return on Equity (ROE)';
    if (key === 'priceToEarningsPE') return 'Price/Earnings (P/E)';
    if (key === 'evToEbitda') return 'EV/EBITDA';
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
};

const formatValue = (value: number | undefined, format: 'percentage' | 'multiple' | 'number') => {
    if (value === undefined || isNaN(value)) return 'N/A';
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    let formattedValue: string;

    if (format === 'percentage') {
        formattedValue = `${(absValue * 100).toFixed(1)}%`;
    } else if (format === 'multiple') {
        formattedValue = `${absValue.toFixed(1)}x`;
    } else if (Math.abs(value) < 100 && value !== 0) {
        formattedValue = absValue.toFixed(2);
    } else {
        formattedValue = Math.round(absValue).toLocaleString();
    }
    return isNegative ? `(${formattedValue})` : formattedValue;
};


const BenchmarkingDisplay: React.FC<BenchmarkingDisplayProps> = ({ ratios, benchmarks }) => {
    const radarMetrics = [
        { key: 'netProfitMargin', name: 'Net Margin' },
        { key: 'returnOnEquityROE', name: 'ROE' },
        { key: 'assetTurnover', name: 'Asset Turnover' },
        { key: 'debtToEquity', name: 'Debt/Equity' },
        { key: 'currentRatio', name: 'Current Ratio' },
    ];
    
    const radarData = radarMetrics.map(({ key, name }) => {
        const companyValue = ratios[key]?.[4] ?? 0; // Use Y+5 value
        const benchmarkValue = benchmarks[key] ?? 0;
        const max = Math.max(companyValue, benchmarkValue, 0) * 1.2;
        return {
            subject: name,
            company: companyValue,
            benchmark: benchmarkValue,
            fullMark: max > 0 ? max : 1,
        }
    });

    return (
        <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
            <h3 className="text-xl font-semibold text-sky-300 mb-4">Ratio Benchmarking</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                 <div className="h-96 w-full">
                    <ResponsiveContainer>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                            <PolarGrid stroke="#475569" />
                            <PolarAngleAxis dataKey="subject" stroke="#94a3b8" />
                            <PolarRadiusAxis angle={30} domain={[0, 'dataMax']} tick={false} axisLine={false} />
                            <Radar name="Company (Y+5)" dataKey="company" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.6} />
                            <Radar name="Industry Benchmark" dataKey="benchmark" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.6} />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <div className="max-h-96 overflow-y-auto">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-slate-400 uppercase">
                            <tr>
                                <th className="py-2 px-2 text-left">Metric</th>
                                <th className="py-2 px-2 text-right">Company (Y+5)</th>
                                <th className="py-2 px-2 text-right">Benchmark</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-200">
                             {Object.keys(benchmarks).map(key => {
                                const companyValue = ratios[key]?.[4]; // Y+5
                                const benchmarkValue = benchmarks[key];
                                const favorability = isFavorable(key, companyValue, benchmarkValue);
                                const color = getVarianceColor(favorability);
                                const isPercentage = key.toLowerCase().includes('margin') || key.toLowerCase().includes('roe');
                                const isMultiple = key.toLowerCase().includes('pe') || key.toLowerCase().includes('ebitda') || key.toLowerCase().includes('turnover');
                                const format = isPercentage ? 'percentage' : isMultiple ? 'multiple' : 'number';

                                return(
                                <tr key={key} className="border-t border-slate-700">
                                    <td className="py-2 px-2 font-medium">{formatHeader(key)}</td>
                                    <td className={`py-2 px-2 text-right font-mono ${color}`}>{formatValue(companyValue, format)}</td>
                                    <td className="py-2 px-2 text-right font-mono">{formatValue(benchmarkValue, format)}</td>
                                </tr>
                                )
                             })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default BenchmarkingDisplay;
