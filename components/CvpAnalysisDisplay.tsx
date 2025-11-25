
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Area, ReferenceLine, BarChart, Bar, Cell } from 'recharts';
import { CvpAnalysis, Projections, Assumptions } from '../types';
import FinancialDataTable from './FinancialDataTable';
import { ScaleIcon, VariableIcon } from './icons/Icons';

interface CvpAnalysisDisplayProps {
    selectedYear: string;
    onYearChange: (year: string) => void;
    cvpAnalysisData: CvpAnalysis;
    projections: Projections;
    assumptions: Assumptions;
}

const compactFormatter = new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' });
const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
const percentFormatter = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1 });

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    // Heuristic to check if we are in the sensitivity chart (which uses percent values)
    const isSensitivityChart = typeof payload[0].value === 'number' && Math.abs(payload[0].value) < 5; 

    if (isSensitivityChart) {
         return (
            <div className="bg-slate-800 border border-slate-600 p-3 rounded-lg shadow-lg text-sm">
                <p className="label font-bold text-slate-200 mb-2">{label}</p>
                {payload.map((p: any) => (
                    <p key={p.dataKey} style={{ color: p.color }}>
                        {`${p.name}: ${percentFormatter.format(p.value)}`}
                    </p>
                ))}
            </div>
         );
    }

    const isSalesVolume = typeof label === 'number';
    return (
      <div className="bg-slate-800 border border-slate-600 p-3 rounded-lg shadow-lg text-sm">
        <p className="label font-bold text-slate-200 mb-2">{isSalesVolume ? `Sales: ${currencyFormatter.format(label)}` : label}</p>
        {payload.map((p: any) => (
            <p key={p.dataKey} style={{ color: p.color }}>{`${p.name}: ${currencyFormatter.format(p.value)}`}</p>
        ))}
      </div>
    );
  }
  return null;
};

const CvpAnalysisDisplay: React.FC<CvpAnalysisDisplayProps> = ({ selectedYear, onYearChange, cvpAnalysisData, projections, assumptions }) => {
    const yearIndex = parseInt(selectedYear.replace('Y+', '')) - 1;

    const revenue = projections.incomeStatement.revenue[yearIndex];
    const cogs = projections.incomeStatement.cogs[yearIndex];
    const sga = projections.incomeStatement.sga[yearIndex];
    
    const variableCosts = (cogs * assumptions.variableCogsPercentage) + (sga * assumptions.variableSgaPercentage);
    const fixedCosts = (cogs * (1 - assumptions.variableCogsPercentage)) + (sga * (1 - assumptions.variableSgaPercentage));
    const variableCostRatio = revenue > 0 ? variableCosts / revenue : 0;
    
    const breakEvenSales = cvpAnalysisData.breakEvenSales[yearIndex];
    const currentDOL = cvpAnalysisData.degreeOfOperatingLeverage[yearIndex];

    // Generate data points for the Break-Even chart
    const chartData = [];
    const maxSales = revenue * 1.5;
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
        const sales = (maxSales / steps) * i;
        const totalCosts = fixedCosts + (sales * variableCostRatio);
        chartData.push({
            sales,
            revenue: sales,
            totalCosts,
            fixedCosts,
        });
    }

    // Generate data for the Revenue Structure Chart (Contribution Margin Analysis)
    const years = ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5'];
    const structureData = years.map((year, i) => ({
        year,
        variableCosts: cvpAnalysisData.variableCosts[i],
        contributionMargin: cvpAnalysisData.contributionMargin[i],
        fixedCosts: cvpAnalysisData.fixedCosts[i]
    }));

    // Generate data for Operating Leverage Sensitivity
    const sensitivityScenarios = [-0.15, -0.05, 0.05, 0.15];
    const leverageData = sensitivityScenarios.map(change => ({
        name: `${change > 0 ? '+' : ''}${(change * 100).toFixed(0)}% Sales`,
        salesChange: change,
        ebitChange: change * currentDOL,
    }));

    return (
        <div className="space-y-8">
            <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                <h3 className="text-xl font-semibold text-sky-300 mb-2">Cost-Volume-Profit (CVP) Analysis</h3>
                <p className="text-sm text-slate-400 max-w-prose">
                    Break-Even Point, Operating Leverage, and Contribution Margin are pivotal concepts that shape a company's financial performance. This analysis utilizes these metrics to reveal how changes in costs and sales volume impact profitability, providing crucial insights into a company's cost structure, operational risk, and profit potential.
                </p>
            </div>

            <FinancialDataTable
                title="CVP Metrics"
                data={cvpAnalysisData}
                years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart 1: Break-Even Analysis */}
                <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
                        <h3 className="text-lg font-semibold text-emerald-300 mb-2 sm:mb-0">Break-Even Analysis</h3>
                        <div>
                            <label htmlFor="cvp-year-select" className="sr-only">Select Year</label>
                            <select
                                id="cvp-year-select"
                                value={selectedYear}
                                onChange={e => onYearChange(e.target.value)}
                                className="bg-slate-700 border-slate-600 rounded-md py-1 px-2 text-sm focus:ring-sky-500 focus:border-sky-500 text-white"
                            >
                                {['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5'].map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="h-80 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                <XAxis
                                    dataKey="sales"
                                    stroke="#94a3b8"
                                    tickFormatter={(value) => compactFormatter.format(value)}
                                    type="number"
                                    domain={[0, 'dataMax']}
                                    label={{ value: "Sales Volume ($)", position: "insideBottom", offset: -5, fill: "#94a3b8", fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    tickFormatter={(value) => compactFormatter.format(value)}
                                    label={{ value: "Total Amount ($)", angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
                                />
                                <RechartsTooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                
                                <defs>
                                    <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="50%" stopColor="#10b981" stopOpacity={0.4}/>
                                        <stop offset="50%" stopColor="#f43f5e" stopOpacity={0.4}/>
                                    </linearGradient>
                                </defs>

                                <Area type="monotone" dataKey="revenue" fill="url(#splitColor)" stroke="none" />
                                
                                <Line type="monotone" dataKey="revenue" name="Total Revenue" stroke="#22d3ee" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="totalCosts" name="Total Costs" stroke="#f472b6" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="fixedCosts" name="Fixed Costs" stroke="#a78bfa" strokeWidth={2} strokeDasharray="5 5" dot={false} />

                                <ReferenceLine
                                    x={breakEvenSales}
                                    stroke="#facc15"
                                    strokeDasharray="3 3"
                                    label={{ value: 'Break-Even', position: 'insideTopLeft', fill: '#facc15', fontSize: 10 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 text-center text-xs text-slate-400">
                        Break-Even Point: <span className="font-bold text-yellow-400">{currencyFormatter.format(breakEvenSales)}</span>
                    </div>
                </div>

                {/* Chart 2: Revenue Structure & Contribution */}
                <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-semibold text-sky-300 mb-4">Revenue Structure & Contribution</h3>
                    <div className="h-80 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={structureData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                                <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                                <YAxis stroke="#94a3b8" tickFormatter={(value) => compactFormatter.format(value)} />
                                <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }} />
                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                <Bar dataKey="variableCosts" name="Variable Costs" stackId="a" fill="#f472b6" />
                                <Bar dataKey="contributionMargin" name="Contribution Margin" stackId="a" fill="#34d399" />
                                <Line dataKey="fixedCosts" name="Fixed Costs Threshold" stroke="#facc15" strokeWidth={2} strokeDasharray="5 5" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 text-center text-xs text-slate-400 px-4">
                        This chart visualizes how Revenue is split between Variable Costs and Contribution Margin. 
                        Profitability is achieved when the <span className="text-emerald-400 font-bold">Contribution Margin</span> (Green) exceeds <span className="text-yellow-400 font-bold">Fixed Costs</span>.
                    </div>
                </div>
                
                {/* Chart 3: Degree of Operating Leverage Sensitivity */}
                <div className="lg:col-span-2 bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-4">
                        <ScaleIcon className="h-6 w-6 text-sky-400" />
                        <div>
                            <h3 className="text-lg font-semibold text-white">Degree of Operating Leverage (DOL) Analysis</h3>
                            <p className="text-xs text-slate-400">Measures the sensitivity of Operating Income (EBIT) to changes in Sales.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                        <div className="col-span-2 h-72 w-full">
                             <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={leverageData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                                    <YAxis stroke="#94a3b8" tickFormatter={(value) => percentFormatter.format(value)} />
                                    <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }} />
                                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                    <ReferenceLine y={0} stroke="#94a3b8" />
                                    <Bar dataKey="salesChange" name="% Change in Sales" fill="#38bdf8">
                                         {leverageData.map((entry, index) => (
                                            <Cell key={`cell-sales-${index}`} fillOpacity={0.6} />
                                        ))}
                                    </Bar>
                                    <Bar dataKey="ebitChange" name="% Change in EBIT" fill="#818cf8">
                                         {leverageData.map((entry, index) => (
                                            <Cell key={`cell-ebit-${index}`} fill={entry.ebitChange >= 0 ? '#10b981' : '#f43f5e'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        
                        <div className="space-y-4 bg-slate-800/50 p-4 rounded-xl border border-slate-600">
                            <div className="flex items-start gap-3">
                                <VariableIcon className="h-6 w-6 text-sky-400 mt-1" />
                                <div>
                                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">The Multiplier Effect</h4>
                                    <p className="text-sm text-slate-300 mt-1">
                                        In {selectedYear}, the DOL is <span className="font-mono font-bold text-sky-300">{currentDOL.toFixed(2)}x</span>.
                                    </p>
                                </div>
                            </div>
                            <div className="p-3 bg-slate-900/50 rounded-lg border-l-2 border-emerald-500">
                                <p className="text-xs text-slate-300">
                                    For every <span className="font-bold text-white">1%</span> increase in Sales, Operating Income (EBIT) will increase by <span className="font-bold text-emerald-400">{(currentDOL).toFixed(2)}%</span>.
                                </p>
                            </div>
                            <div className="p-3 bg-slate-900/50 rounded-lg border-l-2 border-red-500">
                                <p className="text-xs text-slate-300">
                                    Conversely, if Sales drop by <span className="font-bold text-white">1%</span>, Operating Income will fall by <span className="font-bold text-red-400">{(currentDOL).toFixed(2)}%</span>.
                                </p>
                            </div>
                            <p className="text-[10px] text-slate-500 italic mt-2">
                                *Higher DOL indicates higher fixed costs relative to variable costs, leading to higher risk but greater profit potential as volume scales.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CvpAnalysisDisplay;
