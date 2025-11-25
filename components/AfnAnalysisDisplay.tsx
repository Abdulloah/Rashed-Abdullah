
import React, { useState, useEffect } from 'react';
import { AfnAnalysis } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import FinancialDataTable from './FinancialDataTable';
import { BanknotesIcon, InformationCircleIcon, ArrowTrendingUpIcon } from './icons/Icons';

interface AfnAnalysisDisplayProps {
    afnAnalysis: AfnAnalysis;
    onDividendPayoutChange: (ratio: number) => void;
    initialDividendPayoutRatio: number;
}

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
};

const AfnAnalysisDisplay: React.FC<AfnAnalysisDisplayProps> = ({ afnAnalysis, onDividendPayoutChange, initialDividendPayoutRatio }) => {
    // Local state for smooth slider interaction without triggering heavy recalculations on every drag event
    const [sliderValue, setSliderValue] = useState(initialDividendPayoutRatio);

    // Sync local state if the prop changes externally (e.g., resetting assumptions)
    useEffect(() => {
        setSliderValue(initialDividendPayoutRatio);
    }, [initialDividendPayoutRatio]);

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSliderValue(parseFloat(e.target.value));
    };

    const handleSliderCommit = () => {
        if (sliderValue !== initialDividendPayoutRatio) {
            onDividendPayoutChange(sliderValue);
        }
    };

    const chartData = [
        {
            name: 'Required Asset Increase',
            value: afnAnalysis.requiredIncreaseInAssets[0],
            fill: '#38bdf8', // sky-400
        },
        {
            name: 'Spontaneous Liabilities',
            value: -afnAnalysis.increaseInSpontaneousLiabilities[0],
            fill: '#a78bfa', // purple-400
        },
        {
            name: 'Retained Earnings',
            value: -afnAnalysis.increaseInRetainedEarnings[0],
            fill: '#34d399', // emerald-400
        },
        {
            name: 'AFN (Funding Gap)',
            value: afnAnalysis.afn[0],
            fill: afnAnalysis.afn[0] > 0 ? '#f472b6' : '#94a3b8', // pink-400 if gap, slate if surplus
            isTotal: true
        }
    ];

    // Waterfall Logic for Chart
    let runningTotal = 0;
    const waterfallData = chartData.map((d, i) => {
         const prevTotal = runningTotal;
         runningTotal += d.value;
         
         // For the final total column (AFN), we just show the value from 0
         if (d.isTotal) {
             return { ...d, start: 0, end: d.value };
         }

         // For intermediate steps
         return { 
             ...d, 
             start: d.value >= 0 ? prevTotal : prevTotal + d.value,
             end: d.value >= 0 ? prevTotal + d.value : prevTotal,
             displayValue: d.value,
             fill: d.fill
         };
    });

    return (
        <div className="space-y-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div className="flex items-center gap-3">
                        <BanknotesIcon className="h-8 w-8 text-emerald-400" />
                        <div>
                            <h2 className="text-2xl font-semibold text-white">AFN & Growth Capacity Analysis</h2>
                            <p className="text-slate-400 text-sm">Determine external funding needs and analyze the company's sustainable growth limits.</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700 mb-6">
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-medium text-slate-300">Target Dividend Payout Ratio</label>
                                <span className="text-sky-400 font-mono font-bold">{(sliderValue * 100).toFixed(0)}%</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.05"
                                value={sliderValue}
                                onChange={handleSliderChange}
                                onMouseUp={handleSliderCommit}
                                onTouchEnd={handleSliderCommit}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
                            />
                            <p className="text-xs text-slate-500 mt-2">
                                Adjusting the payout ratio changes Retained Earnings. <span className="text-sky-400">Release slider to recalculate model.</span>
                            </p>
                        </div>

                        <div className="h-80 w-full">
                            <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wide text-center">Funding Sources & Needs (Next Year)</h3>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={waterfallData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} interval={0} />
                                    <YAxis stroke="#94a3b8" tickFormatter={(val) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val)} />
                                    <RechartsTooltip
                                        cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                const val = data.isTotal ? data.value : data.displayValue;
                                                return (
                                                    <div className="bg-slate-800 border border-slate-600 p-2 rounded shadow-lg text-sm">
                                                        <p className="font-bold text-slate-200">{data.name}</p>
                                                        <p className="text-sky-400">{formatCurrency(val)}</p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <ReferenceLine y={0} stroke="#94a3b8" />
                                    <Bar dataKey="start" fill="transparent" stackId="a" />
                                    <Bar dataKey="displayValue" stackId="a">
                                        {waterfallData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Growth Rates Card */}
                        <div className="bg-slate-700/30 p-5 rounded-xl border border-slate-600">
                            <div className="flex items-center gap-2 mb-4">
                                <ArrowTrendingUpIcon className="h-5 w-5 text-sky-400" />
                                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">Growth Limits</h3>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                                        <span>Internal Growth Rate</span>
                                        <span>{(afnAnalysis.internalGrowthRate[0] * 100).toFixed(2)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-600 h-2 rounded-full overflow-hidden">
                                        <div className="bg-teal-400 h-2" style={{ width: `${Math.min(afnAnalysis.internalGrowthRate[0] * 100 * 2, 100)}%` }}></div>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-0.5">Max growth using only Retained Earnings.</p>
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                                        <span>Sustainable Growth Rate</span>
                                        <span>{(afnAnalysis.sustainableGrowthRate[0] * 100).toFixed(2)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-600 h-2 rounded-full overflow-hidden">
                                        <div className="bg-sky-400 h-2" style={{ width: `${Math.min(afnAnalysis.sustainableGrowthRate[0] * 100 * 2, 100)}%` }}></div>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-0.5">Max growth maintaining constant Debt/Equity.</p>
                                </div>
                            </div>
                        </div>

                         <div className="bg-sky-900/20 p-4 rounded-xl border border-sky-800/30">
                            <div className="flex items-center gap-2 mb-2">
                                <InformationCircleIcon className="h-5 w-5 text-sky-400" />
                                <h4 className="font-semibold text-sky-300">Projected AFN</h4>
                            </div>
                             <p className={`text-2xl font-bold mb-1 ${afnAnalysis.afn[0] > 0 ? 'text-pink-400' : 'text-emerald-400'}`}>
                                {formatCurrency(afnAnalysis.afn[0])}
                            </p>
                            <p className="text-xs text-sky-200/80">
                                {afnAnalysis.afn[0] > 0 
                                    ? "External capital required to support projected sales growth." 
                                    : "Excess capital generated. Available for dividends or debt reduction."}
                            </p>
                         </div>
                    </div>
                </div>

                <div className="mt-8">
                    <FinancialDataTable 
                        title="5-Year AFN & Growth Forecast" 
                        data={afnAnalysis} 
                        years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} 
                    />
                </div>

            </div>
        </div>
    );
};

export default AfnAnalysisDisplay;
    