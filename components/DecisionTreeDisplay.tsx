
import React from 'react';
import { DecisionTreeState, DecisionOption } from '../types';
import { ShareIcon } from './icons/Icons';

interface DecisionTreeDisplayProps {
    state: DecisionTreeState;
    onChange: (newState: DecisionTreeState) => void;
}

const formatCurrency = (val: number) => val.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const formatPercent = (val: number) => `${(val * 100).toFixed(0)}%`;

const DecisionTreeDisplay: React.FC<DecisionTreeDisplayProps> = ({ state, onChange }) => {
    const { options } = state;

    const handleOptionChange = (index: number, field: keyof DecisionOption, value: string | number) => {
        const newOptions = [...options];
        newOptions[index] = { ...newOptions[index], [field]: value };
        onChange({ options: newOptions });
    };

    // Calculations
    const calculatedOptions = options.map(opt => {
        const probFailure = 1 - opt.probSuccess;
        const emvSuccess = opt.probSuccess * opt.payoffSuccess;
        const emvFailure = probFailure * opt.payoffFailure;
        const totalEMV = emvSuccess + emvFailure - opt.cost;
        return { ...opt, probFailure, emvSuccess, emvFailure, totalEMV };
    });

    const bestOption = calculatedOptions.reduce((prev, current) => (prev.totalEMV > current.totalEMV) ? prev : current);

    return (
        <div className="space-y-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex items-center gap-3 mb-6">
                    <ShareIcon className="h-8 w-8 text-sky-400" />
                    <div>
                        <h2 className="text-2xl font-semibold text-white">Decision Tree Analysis</h2>
                        <p className="text-slate-400 text-sm">Evaluate investment options by calculating Expected Monetary Value (EMV) based on probabilities and payoffs.</p>
                    </div>
                </div>

                {/* Input Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {options.map((option, idx) => (
                        <div key={option.id} className="bg-slate-700/30 p-5 rounded-xl border border-slate-600 relative">
                            <div className="absolute top-0 right-0 p-3 opacity-10 text-5xl font-bold text-slate-500">{idx + 1}</div>
                            <h3 className="text-lg font-semibold text-white mb-4">Option {idx + 1} Configuration</h3>
                            
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Option Name</label>
                                    <input
                                        type="text"
                                        value={option.name}
                                        onChange={e => handleOptionChange(idx, 'name', e.target.value)}
                                        className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2 text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Initial Cost</label>
                                    <input
                                        type="number"
                                        value={option.cost}
                                        onChange={e => handleOptionChange(idx, 'cost', parseFloat(e.target.value))}
                                        className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2 text-white"
                                    />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <div>
                                        <label className="block text-xs text-emerald-400 mb-1">Success Prob. (0-1)</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            max="1"
                                            value={option.probSuccess}
                                            onChange={e => handleOptionChange(idx, 'probSuccess', parseFloat(e.target.value))}
                                            className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2 text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-emerald-400 mb-1">Success Payoff</label>
                                        <input
                                            type="number"
                                            value={option.payoffSuccess}
                                            onChange={e => handleOptionChange(idx, 'payoffSuccess', parseFloat(e.target.value))}
                                            className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2 text-white"
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-red-400 mb-1">Failure Prob.</label>
                                        <div className="w-full bg-slate-800/50 border border-slate-700 rounded px-3 py-2 text-slate-400">
                                            {((1 - option.probSuccess) * 100).toFixed(0)}%
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-red-400 mb-1">Failure Payoff</label>
                                        <input
                                            type="number"
                                            value={option.payoffFailure}
                                            onChange={e => handleOptionChange(idx, 'payoffFailure', parseFloat(e.target.value))}
                                            className="w-full bg-slate-800 border-slate-600 rounded px-3 py-2 text-white"
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-4 pt-4 border-t border-slate-600 flex justify-between items-center">
                                <span className="text-sm font-semibold text-slate-300">Expected Value (EMV)</span>
                                <span className="text-xl font-mono font-bold text-sky-400">{formatCurrency(calculatedOptions[idx].totalEMV)}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Visualization */}
                <div className="mt-8 bg-slate-900/50 rounded-xl p-6 border border-slate-800 overflow-x-auto">
                    <div className="min-w-[600px] flex justify-center">
                        <svg width="600" height="400" viewBox="0 0 600 400" className="overflow-visible">
                            {/* Root Node */}
                            <rect x="20" y="180" width="100" height="40" rx="5" fill="#1e293b" stroke="#94a3b8" />
                            <text x="70" y="205" textAnchor="middle" fill="white" fontSize="12">Decision</text>
                            
                            {/* Branches to Options */}
                            <path d="M120 200 L180 100" stroke="#475569" strokeWidth="2" />
                            <path d="M120 200 L180 300" stroke="#475569" strokeWidth="2" />
                            
                            {calculatedOptions.map((opt, i) => {
                                const yBase = i === 0 ? 100 : 300;
                                const color = opt.id === bestOption.id ? '#38bdf8' : '#64748b';
                                
                                return (
                                    <g key={opt.id}>
                                        {/* Option Node */}
                                        <rect x="180" y={yBase - 20} width="120" height="40" rx="5" fill="#1e293b" stroke={color} strokeWidth={opt.id === bestOption.id ? 3 : 1} />
                                        <text x="240" y={yBase + 5} textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">{opt.name}</text>
                                        <text x="240" y={yBase - 25} textAnchor="middle" fill="#ef4444" fontSize="10">Cost: {formatCurrency(opt.cost)}</text>
                                        
                                        {/* Success Branch */}
                                        <path d={`M300 ${yBase} L400 ${yBase - 40}`} stroke="#10b981" strokeWidth="2" />
                                        <text x="350" y={yBase - 25} textAnchor="middle" fill="#10b981" fontSize="10">{formatPercent(opt.probSuccess)}</text>
                                        
                                        {/* Failure Branch */}
                                        <path d={`M300 ${yBase} L400 ${yBase + 40}`} stroke="#ef4444" strokeWidth="2" />
                                        <text x="350" y={yBase + 35} textAnchor="middle" fill="#ef4444" fontSize="10">{formatPercent(opt.probFailure)}</text>
                                        
                                        {/* Outcomes */}
                                        <text x="410" y={yBase - 35} fill="white" fontSize="12">{formatCurrency(opt.payoffSuccess)}</text>
                                        <text x="410" y={yBase + 45} fill="white" fontSize="12">{formatCurrency(opt.payoffFailure)}</text>
                                        
                                        {/* Net EMV Display */}
                                        <text x="550" y={yBase + 5} textAnchor="end" fill={color} fontSize="14" fontWeight="bold">EMV: {formatCurrency(opt.totalEMV)}</text>
                                    </g>
                                );
                            })}
                        </svg>
                    </div>
                </div>

                <div className="mt-6 p-4 bg-sky-900/20 border border-sky-800/50 rounded-lg flex items-center gap-3">
                     <div className="p-2 bg-sky-500 rounded-full">
                        <ShareIcon className="h-5 w-5 text-white" />
                     </div>
                     <div>
                         <h4 className="text-sm font-bold text-white">Recommendation</h4>
                         <p className="text-sm text-sky-200">
                             Based on Expected Monetary Value, <strong>{bestOption.name}</strong> is the statistically superior choice with an EMV of <strong>{formatCurrency(bestOption.totalEMV)}</strong>.
                         </p>
                     </div>
                </div>

            </div>
        </div>
    );
};

export default DecisionTreeDisplay;
