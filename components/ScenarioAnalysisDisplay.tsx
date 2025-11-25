
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { Scenarios, ScenarioOutput, ScenarioModifiers } from '../types';

interface ScenarioAnalysisDisplayProps {
    scenarios: Scenarios;
    onScenarioChange: (scenarios: Scenarios) => void;
    scenarioAnalysis: ScenarioOutput[] | null;
}

const scenarioInputs: { key: keyof ScenarioModifiers; label: string; isPercentage: boolean; step: number }[] = [
    { key: 'revenueGrowth', label: 'Revenue Growth', isPercentage: true, step: 0.005 },
    { key: 'cogsPercentage', label: 'COGS %', isPercentage: true, step: 0.005 },
    { key: 'sgaPercentage', label: 'SG&A %', isPercentage: true, step: 0.005 },
    { key: 'taxRate', label: 'Tax Rate', isPercentage: true, step: 0.01 },
];

const formatValue = (value: number | undefined, format: 'currency' | 'percentage' | 'multiple' | 'number') => {
    if (value === undefined || isNaN(value)) return 'N/A';
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    let formattedValue: string;
    switch (format) {
        case 'currency': formattedValue = absValue.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }); break;
        case 'percentage': formattedValue = `${(absValue * 100).toFixed(1)}%`; break;
        case 'multiple': formattedValue = `${absValue.toFixed(1)}x`; break;
        default: formattedValue = absValue.toLocaleString(); break;
    }
    return isNegative ? `(${formattedValue})` : formattedValue;
};

const ScenarioInput: React.FC<{ label: string; value: number; onChange: (v: number) => void; isPercentage: boolean; step: number; }> = ({ label, value, onChange, isPercentage, step }) => (
    <div>
        <label className="block text-sm font-medium text-slate-400">{label}</label>
        <div className="mt-1 relative rounded-md shadow-sm">
            <input type="number" step={step}
                value={isPercentage ? (value * 100).toFixed(1) : value}
                onChange={e => {
                    const parsed = parseFloat(e.target.value) || 0;
                    onChange(isPercentage ? parsed / 100 : parsed);
                }}
                className="w-full bg-slate-700 border-slate-600 rounded-md py-1.5 px-2 focus:ring-sky-500 focus:border-sky-500 text-white"
            />
            {isPercentage && <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">%</div>}
        </div>
    </div>
);

const ScenarioAnalysisDisplay: React.FC<ScenarioAnalysisDisplayProps> = ({ scenarios, onScenarioChange, scenarioAnalysis }) => {

    const handleModifierChange = (type: 'upside' | 'downside', key: keyof ScenarioModifiers, value: number) => {
        onScenarioChange({
            ...scenarios,
            [type]: {
                ...scenarios[type],
                [key]: value
            }
        });
    };

    const metric = 'netIncome';
    const format = 'currency';

    return (
        <div className="space-y-8">
            <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                <h3 className="text-xl font-semibold text-white mb-4">Scenario Manager</h3>
                <p className="text-sm text-slate-400 mb-6">Define inputs for Upside and Downside cases relative to the Base Case. These modifiers are added to the base assumptions.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    <div>
                        <h4 className="text-lg font-semibold text-green-400 mb-3">Upside Case (+)</h4>
                        <div className="space-y-3">
                            {scenarioInputs.map(input => (
                                <ScenarioInput key={`upside-${input.key}`} {...input}
                                    value={scenarios.upside[input.key] || 0}
                                    onChange={v => handleModifierChange('upside', input.key, v)} />
                            ))}
                        </div>
                    </div>
                    <div>
                        <h4 className="text-lg font-semibold text-red-400 mb-3">Downside Case (-)</h4>
                        <div className="space-y-3">
                            {scenarioInputs.map(input => (
                                <ScenarioInput key={`downside-${input.key}`} {...input}
                                    value={scenarios.downside[input.key] || 0}
                                    onChange={v => handleModifierChange('downside', input.key, v)} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {scenarioAnalysis && (
                <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-xl font-semibold text-sky-300 mb-4">Scenario Results (Net Income Y+5)</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="text-xs text-slate-400 uppercase">
                                    <tr>
                                        <th className="py-2 px-2 text-left">Scenario</th>
                                        <th className="py-2 px-2 text-right">Net Income (Y+5)</th>
                                    </tr>
                                </thead>
                                <tbody className="text-slate-200">
                                    {scenarioAnalysis.map(res => (
                                        <tr key={res.scenario} className="border-t border-slate-700">
                                            <td className="py-3 px-2 font-medium">{res.scenario}</td>
                                            <td className="py-3 px-2 text-right font-mono">{formatValue(res[metric], format)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={scenarioAnalysis} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                    <XAxis dataKey="scenario" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                                    <YAxis stroke="#94a3b8" tickFormatter={v => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(v)} />
                                    <RechartsTooltip cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} formatter={(v: number) => formatValue(v, format)} />
                                    <Bar dataKey={metric} name="Net Income">
                                        {scenarioAnalysis.map((entry) => (
                                            <Cell key={entry.scenario} fill={
                                                entry.scenario === 'Upside Case' ? '#34d399' :
                                                entry.scenario === 'Downside Case' ? '#f87171' :
                                                '#60a5fa'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScenarioAnalysisDisplay;
