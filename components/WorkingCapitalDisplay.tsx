
import React, { useState, useEffect } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { WorkingCapitalAnalysis, Projections, Assumptions } from '../types';
import FinancialDataTable from './FinancialDataTable';
import { metricDefinitions } from '../utils/tooltipDefinitions';
import Tooltip from './Tooltip';
import { BanknotesIcon, ArrowPathIcon, SparklesIcon, ScaleIcon } from './icons/Icons';

interface WorkingCapitalDisplayProps {
    data: WorkingCapitalAnalysis;
    projections: Projections;
    assumptions: Assumptions;
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-600 p-3 rounded-lg shadow-lg text-sm">
        <p className="label font-bold text-slate-200 mb-2">{label}</p>
        {payload.map((p: any) => (
            <p key={p.dataKey} style={{ color: p.color }}>
                {`${p.name}: ${Math.round(p.value)} days`}
            </p>
        ))}
      </div>
    );
  }
  return null;
};

const renderLegend = (props: any) => {
  const { payload } = props;
  const keyMap: { [key: string]: string } = {
    'DSO': 'daysSalesOutstandingDSO',
    'DIO': 'daysInventoryOutstandingDIO',
    'DPO': 'daysPayablesOutstandingDPO',
    'Cash Conversion Cycle (Days)': 'cashConversionCycleCCC'
  };

  return (
    <ul className="flex justify-center items-center space-x-4 mt-4">
      {
        payload.map((entry: any, index: number) => {
          const definitionKey = keyMap[entry.value];
          return (
            <li key={`item-${index}`} className="flex items-center text-sm text-slate-300">
              <svg className="w-3 h-3 mr-2" viewBox="0 0 32 32" fill={entry.color}><path d="M0,4h32v24h-32z"/></svg>
              <Tooltip text={definitionKey ? metricDefinitions[definitionKey] : 'No definition available.'}>
                <span className="cursor-help border-b border-dashed border-slate-500">{entry.value}</span>
              </Tooltip>
            </li>
          );
        })
      }
    </ul>
  );
};

const formatCurrency = (value: number) => {
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const formatted = absValue.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    return isNegative ? `(${formatted})` : formatted;
};

const WorkingCapitalDisplay: React.FC<WorkingCapitalDisplayProps> = ({ data, projections, assumptions }) => {
    const [targetDSO, setTargetDSO] = useState<number>(0);
    const [targetDIO, setTargetDIO] = useState<number>(0);
    const [targetDPO, setTargetDPO] = useState<number>(0);
    const [activeTab, setActiveTab] = useState<'dashboard' | 'simulator'>('simulator');

    // Initialize targets with Year 1 values
    useEffect(() => {
        if (data && data.daysSalesOutstandingDSO.length > 0) {
            setTargetDSO(Math.round(data.daysSalesOutstandingDSO[0]));
            setTargetDIO(Math.round(data.daysInventoryOutstandingDIO[0]));
            setTargetDPO(Math.round(data.daysPayablesOutstandingDPO[0]));
        }
    }, [data]);

    // --- Cash Release Logic ---
    // We focus on Year 1 (index 0) for the immediate impact simulation
    const baseDSO = data.daysSalesOutstandingDSO[0] || 0;
    const baseDIO = data.daysInventoryOutstandingDIO[0] || 0;
    const baseDPO = data.daysPayablesOutstandingDPO[0] || 0;

    const annualRevenue = projections.incomeStatement.revenue[0] || 0;
    const annualCOGS = projections.incomeStatement.cogs[0] || 0;
    
    const dailyRevenue = annualRevenue / 365;
    const dailyCOGS = annualCOGS / 365;

    // Cash Released = (Old Days - New Days) * Daily Value
    // Note: For AP, Increasing days releases cash.
    const cashReleasedAR = (baseDSO - targetDSO) * dailyRevenue;
    const cashReleasedInv = (baseDIO - targetDIO) * dailyCOGS;
    const cashReleasedAP = (targetDPO - baseDPO) * dailyCOGS;
    
    const totalCashReleased = cashReleasedAR + cashReleasedInv + cashReleasedAP;
    const targetCCC = targetDSO + targetDIO - targetDPO;

    // Financing Savings Calculation (Annual)
    const financingSavings = totalCashReleased * assumptions.wacc;

    const chartData = data.cashConversionCycleCCC.map((ccc, index) => ({
        name: `Y+${index + 1}`,
        dso: data.daysSalesOutstandingDSO[index],
        dio: data.daysInventoryOutstandingDIO[index],
        dpo: data.daysPayablesOutstandingDPO[index],
        ccc: ccc,
    }));

    return (
        <div className="space-y-8">
            
            {/* Header / Tabs */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                <div className="flex items-center gap-3 mb-4 md:mb-0">
                    <ArrowPathIcon className="h-8 w-8 text-sky-400" />
                    <div>
                        <h2 className="text-xl font-semibold text-white">Working Capital Optimization</h2>
                        <p className="text-sm text-slate-400">Manage liquidity and unlock hidden cash within operations.</p>
                    </div>
                </div>
                <div className="flex bg-slate-700 rounded-lg p-1">
                     <button
                        onClick={() => setActiveTab('simulator')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'simulator' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
                    >
                        Cash Release Simulator
                    </button>
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'dashboard' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'}`}
                    >
                        Trend Dashboard
                    </button>
                </div>
            </div>

            {/* SIMULATOR VIEW */}
            {activeTab === 'simulator' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Controls Column */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700">
                            <h3 className="text-lg font-semibold text-white mb-4">Optimization Targets (Next Year)</h3>
                            <p className="text-sm text-slate-400 mb-6">
                                Adjust the sliders to see how operational improvements in collecting receivables, managing inventory, and extending payables can release cash.
                            </p>

                            {/* DSO Slider */}
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-medium text-sky-300">Days Sales Outstanding (DSO)</label>
                                    <div className="text-right">
                                        <span className="text-2xl font-mono font-bold text-white">{targetDSO}</span>
                                        <span className="text-xs text-slate-500 ml-2">Base: {Math.round(baseDSO)}</span>
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min={Math.max(0, Math.round(baseDSO - 30))}
                                    max={Math.round(baseDSO + 30)}
                                    value={targetDSO}
                                    onChange={(e) => setTargetDSO(parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
                                />
                                <div className="flex justify-between mt-1 text-xs">
                                    <span className="text-emerald-400">Faster Collection (Releases Cash)</span>
                                    <span className="text-red-400">Slower Collection (Consumes Cash)</span>
                                </div>
                            </div>

                            {/* DIO Slider */}
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-medium text-purple-300">Days Inventory Outstanding (DIO)</label>
                                    <div className="text-right">
                                        <span className="text-2xl font-mono font-bold text-white">{targetDIO}</span>
                                        <span className="text-xs text-slate-500 ml-2">Base: {Math.round(baseDIO)}</span>
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min={Math.max(0, Math.round(baseDIO - 30))}
                                    max={Math.round(baseDIO + 30)}
                                    value={targetDIO}
                                    onChange={(e) => setTargetDIO(parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                />
                                <div className="flex justify-between mt-1 text-xs">
                                    <span className="text-emerald-400">Leaner Inventory (Releases Cash)</span>
                                    <span className="text-red-400">Higher Stock (Consumes Cash)</span>
                                </div>
                            </div>

                            {/* DPO Slider */}
                            <div className="mb-2">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-medium text-amber-300">Days Payables Outstanding (DPO)</label>
                                    <div className="text-right">
                                        <span className="text-2xl font-mono font-bold text-white">{targetDPO}</span>
                                        <span className="text-xs text-slate-500 ml-2">Base: {Math.round(baseDPO)}</span>
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min={Math.max(0, Math.round(baseDPO - 30))}
                                    max={Math.round(baseDPO + 30)}
                                    value={targetDPO}
                                    onChange={(e) => setTargetDPO(parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                />
                                <div className="flex justify-between mt-1 text-xs">
                                    <span className="text-red-400">Faster Payment (Consumes Cash)</span>
                                    <span className="text-emerald-400">Extended Terms (Releases Cash)</span>
                                </div>
                            </div>
                        </div>

                         {/* Cycle Impact */}
                         <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
                                <p className="text-xs text-slate-400 uppercase">Base Cycle (CCC)</p>
                                <p className="text-xl font-bold text-slate-300">{Math.round(baseDSO + baseDIO - baseDPO)} Days</p>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
                                <p className="text-xs text-slate-400 uppercase">Target Cycle (CCC)</p>
                                <p className={`text-xl font-bold ${targetCCC < (baseDSO + baseDIO - baseDPO) ? 'text-emerald-400' : 'text-white'}`}>
                                    {Math.round(targetCCC)} Days
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Results Column */}
                    <div className="space-y-6">
                        <div className="bg-emerald-900/20 p-6 rounded-xl border border-emerald-500/50 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <BanknotesIcon className="h-24 w-24 text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-emerald-100 mb-1">Total Cash Potential</h3>
                            <p className={`text-4xl font-bold tracking-tight mb-4 ${totalCashReleased >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {totalCashReleased >= 0 ? '+' : ''}{formatCurrency(totalCashReleased)}
                            </p>
                            <p className="text-xs text-emerald-200/70 mb-6">
                                {totalCashReleased >= 0 
                                    ? "Operational cash flow unlocked by efficiency improvements." 
                                    : "Additional working capital investment required."}
                            </p>

                            <div className="space-y-3 border-t border-emerald-800/50 pt-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-300">From Receivables (AR)</span>
                                    <span className={`font-mono font-medium ${cashReleasedAR >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {cashReleasedAR >= 0 ? '+' : ''}{formatCurrency(cashReleasedAR)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-300">From Inventory</span>
                                    <span className={`font-mono font-medium ${cashReleasedInv >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {cashReleasedInv >= 0 ? '+' : ''}{formatCurrency(cashReleasedInv)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-300">From Payables (AP)</span>
                                    <span className={`font-mono font-medium ${cashReleasedAP >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {cashReleasedAP >= 0 ? '+' : ''}{formatCurrency(cashReleasedAP)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Financing Savings Card */}
                         <div className="bg-indigo-900/20 p-5 rounded-xl border border-indigo-500/50 relative overflow-hidden">
                            <div className="flex items-center gap-3 mb-2">
                                <SparklesIcon className="h-5 w-5 text-indigo-400" />
                                <h3 className="text-sm font-semibold text-indigo-100 uppercase tracking-wide">Value Creation</h3>
                            </div>
                            <p className={`text-2xl font-mono font-bold ${financingSavings >= 0 ? 'text-indigo-300' : 'text-red-400'}`}>
                                {financingSavings >= 0 ? '+' : ''}{formatCurrency(financingSavings)} <span className="text-sm font-normal text-indigo-200/60">/ yr</span>
                            </p>
                            <p className="text-xs text-indigo-200/70 mt-2">
                                Annual financing savings (Cost of Capital: {(assumptions.wacc * 100).toFixed(1)}%).
                            </p>
                        </div>
                        
                        {/* Strategic Insight Card */}
                        <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-emerald-400 to-teal-600"></div>
                            <div className="flex items-center gap-2 mb-2">
                                <ScaleIcon className="h-4 w-4 text-emerald-400" />
                                <h4 className="text-sm font-bold text-white">Optimize First, Cut Last</h4>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                                Before touching R&D, product innovation, or talent budgets, CFOs should first extract cash through balance sheet optimization. This approach preserves long-term competitiveness while improving short-term liquidity.
                            </p>
                        </div>
                        
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                            <h4 className="text-sm font-semibold text-white mb-3">Impact Summary</h4>
                             <ul className="space-y-2 text-xs text-slate-400">
                                 <li className="flex items-start gap-2">
                                     <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-sky-400"></div>
                                     <span>Improving DSO by 1 day releases <strong>{formatCurrency(dailyRevenue)}</strong> in cash.</span>
                                 </li>
                                 <li className="flex items-start gap-2">
                                     <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-purple-400"></div>
                                     <span>Reducing Inventory holding by 1 day saves <strong>{formatCurrency(dailyCOGS)}</strong>.</span>
                                 </li>
                                 <li className="flex items-start gap-2">
                                     <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-amber-400"></div>
                                     <span>Extending Payables by 1 day funds <strong>{formatCurrency(dailyCOGS)}</strong> of operations.</span>
                                 </li>
                             </ul>
                        </div>
                    </div>
                </div>
            )}

            {/* DASHBOARD VIEW */}
            {activeTab === 'dashboard' && (
                <>
                <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-xl font-semibold text-sky-300 mb-2">Working Capital Analysis</h3>
                    <p className="text-sm text-slate-400 max-w-prose">
                        Working capital analysis evaluates a company's operational liquidity and its efficiency in managing short-term assets and liabilities. It focuses on the Cash Conversion Cycle (CCC), which measures the time it takes to convert investments in inventory and other resources into cash from sales. A shorter cycle indicates greater efficiency.
                    </p>
                </div>

                <FinancialDataTable
                    title="Working Capital Metrics"
                    data={data}
                    years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']}
                />

                <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-xl font-semibold text-emerald-300 mb-4 text-center">Cash Conversion Cycle Components</h3>
                    <div className="h-96 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                <XAxis dataKey="name" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" label={{ value: "Days", angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
                                <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }} />
                                <Legend content={renderLegend} verticalAlign="top"/>
                                <Bar dataKey="ccc" name="Cash Conversion Cycle (Days)" fill="#a78bfa" />
                                <Line type="monotone" dataKey="dso" name="DSO" stroke="#22d3ee" strokeWidth={2} />
                                <Line type="monotone" dataKey="dio" name="DIO" stroke="#f472b6" strokeWidth={2} />
                                <Line type="monotone" dataKey="dpo" name="DPO" stroke="#facc15" strokeWidth={2} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                </>
            )}
        </div>
    );
};

export default WorkingCapitalDisplay;
