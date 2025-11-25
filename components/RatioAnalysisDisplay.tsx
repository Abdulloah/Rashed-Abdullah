
import React from 'react';
import { Ratios, IndustryBenchmarks, DupontAnalysis, Projections } from '../types';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import ProjectionsChart from './ValuationChart';
import FinancialDataTable from './FinancialDataTable';

interface RatioAnalysisDisplayProps {
    ratios: Ratios;
    benchmarks: IndustryBenchmarks;
    dupontAnalysis: DupontAnalysis | null;
    projections: Projections | null;
}

const formatValue = (value: number, format: 'percentage' | 'multiple' | 'number') => {
    if (isNaN(value) || value === undefined) return 'N/A';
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


// --- DuPont Analysis Display ---
const DupontDisplay: React.FC<{ data: DupontAnalysis }> = ({ data }) => (
    <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
        <h3 className="text-xl font-semibold text-sky-300 mb-4">DuPont Analysis (ROE Decomposition)</h3>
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

// --- Benchmarking Display ---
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

const BenchmarkingDisplay: React.FC<{ ratios: Ratios, benchmarks: IndustryBenchmarks }> = ({ ratios, benchmarks }) => {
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

// --- Main Component ---
const RatioAnalysisDisplay: React.FC<RatioAnalysisDisplayProps> = ({ ratios, benchmarks, dupontAnalysis, projections }) => {
    return (
        <div className="space-y-8">
            {dupontAnalysis && <DupontDisplay data={dupontAnalysis} />}
            <BenchmarkingDisplay ratios={ratios} benchmarks={benchmarks} />
             {projections && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FinancialDataTable title="Key Financial Ratios" data={ratios} years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} />
                    <ProjectionsChart netIncomeData={projections.incomeStatement.netIncome} revenueData={projections.incomeStatement.revenue} />
                </div>
            )}
        </div>
    );
};

export default RatioAnalysisDisplay;
