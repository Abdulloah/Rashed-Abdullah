
import React from 'react';
import { PvmState, PvmProduct } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { InformationCircleIcon, TagIcon } from './icons/Icons';

interface PriceVolumeMixAnalysisDisplayProps {
    state: PvmState;
    onChange: (newState: PvmState) => void;
}

const formatCurrency = (value: number) => {
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const formatted = absValue.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    return isNegative ? `(${formatted})` : formatted;
};

const formatNumber = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 0 });

const PriceVolumeMixAnalysisDisplay: React.FC<PriceVolumeMixAnalysisDisplayProps> = ({ state, onChange }) => {
    const { products } = state;

    const handleAddProduct = () => {
        const newId = (products.length + 1).toString();
        const newProduct: PvmProduct = {
            id: newId,
            name: `Product ${String.fromCharCode(65 + products.length)}`, // A, B, C...
            budgetPrice: 100,
            budgetVolume: 1000,
            actualPrice: 105,
            actualVolume: 1100,
        };
        onChange({ products: [...products, newProduct] });
    };

    const handleRemoveProduct = (index: number) => {
        const newProducts = [...products];
        newProducts.splice(index, 1);
        onChange({ products: newProducts });
    };

    const handleProductChange = (index: number, field: keyof PvmProduct, value: string | number) => {
        const newProducts = [...products];
        newProducts[index] = { ...newProducts[index], [field]: value };
        onChange({ products: newProducts });
    };

    // --- Calculations ---

    let totalBudgetRevenue = 0;
    let totalActualRevenue = 0;
    let priceEffect = 0;
    
    // For Mix/Volume split calculation
    let totalBudgetVolume = 0;
    let totalActualVolume = 0;

    products.forEach(p => {
        totalBudgetRevenue += p.budgetPrice * p.budgetVolume;
        totalActualRevenue += p.actualPrice * p.actualVolume;
        
        // Price Effect: (Actual Price - Budget Price) * Actual Volume
        priceEffect += (p.actualPrice - p.budgetPrice) * p.actualVolume;
        
        totalBudgetVolume += p.budgetVolume;
        totalActualVolume += p.actualVolume;
    });

    const totalVariance = totalActualRevenue - totalBudgetRevenue;
    
    // Weighted Average Budget Price
    const weightedAvgBudgetPrice = totalBudgetVolume > 0 ? totalBudgetRevenue / totalBudgetVolume : 0;

    // Volume Effect (Pure Volume): (Total Actual Vol - Total Budget Vol) * Weighted Avg Budget Price
    // This isolates the effect of selling MORE units, assuming the average budget price.
    const volumeEffect = (totalActualVolume - totalBudgetVolume) * weightedAvgBudgetPrice;

    // Mix Effect: The residual. 
    // Alternatively: Sum((Actual Vol - (Total Actual Vol * (Budget Vol / Total Budget Vol))) * (Budget Price - Weighted Avg Budget Price))
    // We'll use the residual method for reconciliation exactness: Total Var - Price - Volume = Mix.
    const mixEffect = totalVariance - priceEffect - volumeEffect;

    // Chart Data (Waterfall-ish using Bar Chart with custom stack/floating logic usually, but simple bars work for variance comparison)
    // A better visualization for Variance Analysis is a "Bridge" chart. 
    // We will plot: Budget, Price Effect, Volume Effect, Mix Effect, Actual.
    
    const bridgeData = [
        { name: 'Budget', value: totalBudgetRevenue, type: 'total' },
        { name: 'Price', value: priceEffect, type: 'variance' },
        { name: 'Volume', value: volumeEffect, type: 'variance' },
        { name: 'Mix', value: mixEffect, type: 'variance' },
        { name: 'Actual', value: totalActualRevenue, type: 'total' },
    ];

    // Prepare data for waterfall: start, end, value
    let runningTotal = 0;
    const waterfallData = bridgeData.map((d, i) => {
        if (i === 0) {
            runningTotal = d.value;
            return { ...d, start: 0, end: d.value, color: '#94a3b8' }; // Slate for base
        } else if (i === bridgeData.length - 1) {
            return { ...d, start: 0, end: d.value, color: d.value >= bridgeData[0].value ? '#10b981' : '#ef4444' }; // Green/Red based on growth
        } else {
            const prevTotal = runningTotal;
            runningTotal += d.value;
            return { 
                ...d, 
                start: d.value >= 0 ? prevTotal : prevTotal + d.value,
                end: d.value >= 0 ? prevTotal + d.value : prevTotal,
                displayValue: d.value,
                color: d.value >= 0 ? '#10b981' : '#ef4444' // Green for pos, Red for neg
            };
        }
    });

    return (
        <div className="space-y-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <TagIcon className="h-8 w-8 text-sky-400" />
                            <h2 className="text-2xl font-semibold text-white">Price - Volume - Mix Analysis</h2>
                        </div>
                        <p className="text-slate-400 text-sm">
                            Analyze revenue variance by breaking it down into Price effects (pricing changes), Volume effects (quantity changes), and Mix effects (selling different proportions of high/low value products).
                        </p>
                    </div>
                    <button
                        onClick={handleAddProduct}
                        className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm"
                    >
                        + Add Product
                    </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Input Table */}
                    <div className="xl:col-span-2 overflow-x-auto rounded-lg border border-slate-700">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr>
                                    <th className="px-4 py-3">Product / SKU</th>
                                    <th className="px-4 py-3 text-right bg-slate-700/30 border-l border-slate-600">Budget Price ($)</th>
                                    <th className="px-4 py-3 text-right bg-slate-700/30">Budget Units</th>
                                    <th className="px-4 py-3 text-right bg-slate-800/30 border-l border-slate-600">Actual Price ($)</th>
                                    <th className="px-4 py-3 text-right bg-slate-800/30">Actual Units</th>
                                    <th className="px-4 py-3 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {products.map((product, index) => (
                                    <tr key={product.id} className="bg-slate-800/50 hover:bg-slate-800">
                                        <td className="px-4 py-2">
                                            <input
                                                type="text"
                                                value={product.name}
                                                onChange={e => handleProductChange(index, 'name', e.target.value)}
                                                className="bg-transparent border-b border-slate-600 focus:border-sky-500 outline-none w-full py-1 text-white font-medium"
                                            />
                                        </td>
                                        <td className="px-4 py-2 border-l border-slate-700">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={product.budgetPrice}
                                                onChange={e => handleProductChange(index, 'budgetPrice', parseFloat(e.target.value) || 0)}
                                                className="bg-slate-700 border border-slate-600 rounded px-2 py-1 w-full text-right text-white focus:ring-1 focus:ring-sky-500"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                step="1"
                                                value={product.budgetVolume}
                                                onChange={e => handleProductChange(index, 'budgetVolume', parseFloat(e.target.value) || 0)}
                                                className="bg-slate-700 border border-slate-600 rounded px-2 py-1 w-full text-right text-white focus:ring-1 focus:ring-sky-500"
                                            />
                                        </td>
                                        <td className="px-4 py-2 border-l border-slate-700">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={product.actualPrice}
                                                onChange={e => handleProductChange(index, 'actualPrice', parseFloat(e.target.value) || 0)}
                                                className="bg-slate-700 border border-slate-600 rounded px-2 py-1 w-full text-right text-white focus:ring-1 focus:ring-sky-500"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                step="1"
                                                value={product.actualVolume}
                                                onChange={e => handleProductChange(index, 'actualVolume', parseFloat(e.target.value) || 0)}
                                                className="bg-slate-700 border border-slate-600 rounded px-2 py-1 w-full text-right text-white focus:ring-1 focus:ring-sky-500"
                                            />
                                        </td>
                                        <td className="px-4 py-2 text-center">
                                            <button 
                                                onClick={() => handleRemoveProduct(index)}
                                                className="text-slate-500 hover:text-red-400 transition-colors"
                                                disabled={products.length <= 1}
                                            >
                                                &times;
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-slate-700/30 font-semibold text-slate-300 border-t border-slate-600">
                                <tr>
                                    <td className="px-4 py-3">Total</td>
                                    <td className="px-4 py-3 text-right border-l border-slate-600">-</td>
                                    <td className="px-4 py-3 text-right font-mono">{formatNumber(totalBudgetVolume)}</td>
                                    <td className="px-4 py-3 text-right border-l border-slate-600">-</td>
                                    <td className="px-4 py-3 text-right font-mono">{formatNumber(totalActualVolume)}</td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Summary Cards */}
                    <div className="space-y-4">
                         <div className="bg-slate-700/30 p-5 rounded-xl border border-slate-600">
                            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Variance Bridge</h3>
                            
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-slate-300">Budget Revenue</span>
                                <span className="font-mono font-bold text-slate-200">{formatCurrency(totalBudgetRevenue)}</span>
                            </div>
                            <div className="flex justify-between items-center mb-2 pl-3 border-l-2 border-sky-500/30">
                                <span className="text-sm text-slate-400">Price Effect</span>
                                <span className={`font-mono font-medium ${priceEffect >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {priceEffect >= 0 ? '+' : ''}{formatCurrency(priceEffect)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center mb-2 pl-3 border-l-2 border-sky-500/30">
                                <span className="text-sm text-slate-400">Volume Effect</span>
                                <span className={`font-mono font-medium ${volumeEffect >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {volumeEffect >= 0 ? '+' : ''}{formatCurrency(volumeEffect)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center mb-4 pl-3 border-l-2 border-sky-500/30">
                                <span className="text-sm text-slate-400">Mix Effect</span>
                                <span className={`font-mono font-medium ${mixEffect >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {mixEffect >= 0 ? '+' : ''}{formatCurrency(mixEffect)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t border-slate-600">
                                <span className="text-white font-bold">Actual Revenue</span>
                                <span className="font-mono font-bold text-white">{formatCurrency(totalActualRevenue)}</span>
                            </div>
                             <div className="flex justify-between items-center mt-2 text-xs">
                                <span className="text-slate-500">Total Variance</span>
                                <span className={`font-mono font-bold ${totalVariance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {totalVariance >= 0 ? '+' : ''}{formatCurrency(totalVariance)}
                                </span>
                            </div>
                         </div>

                         <div className="bg-sky-900/20 p-4 rounded-xl border border-sky-800/30 flex gap-3">
                            <InformationCircleIcon className="h-5 w-5 text-sky-400 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-sky-200/80 leading-relaxed">
                                <strong>Mix Effect</strong> captures the impact of selling a different proportion of products than budgeted. Selling more high-priced units improves Mix, while selling more low-priced units hurts it, even if total volume stays the same.
                            </p>
                         </div>
                    </div>
                </div>

                {/* Waterfall Chart */}
                <div className="mt-8 h-80 w-full">
                    <h3 className="text-lg font-semibold text-white mb-4 text-center">Revenue Variance Bridge</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={waterfallData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                            <YAxis stroke="#94a3b8" tickFormatter={(val) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val)} />
                            <RechartsTooltip
                                cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }}
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const data = payload[0].payload;
                                        const val = data.type === 'total' ? data.value : data.displayValue;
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
                            <Bar dataKey="end" fill="#8884d8" isAnimationActive={false}>
                                {waterfallData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill="transparent" />
                                ))}
                            </Bar>
                            {/* This is a visual trick for waterfall: The 'floating' bars are made by stacking transparent bars underneath */}
                            <Bar dataKey="displayValue" stackId="a" fill="#8884d8">
                                 {waterfallData.map((entry, index) => {
                                    // For total columns (start/end), we want the full bar
                                    if (entry.type === 'total') {
                                         return <Cell key={`cell-${index}`} fill={entry.color} />;
                                    }
                                    // For variance columns, we handle the stack manually by rendering a bar of the 'diff' height
                                    return <Cell key={`cell-${index}`} fill={entry.color} />;
                                })}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

            </div>
        </div>
    );
};

export default PriceVolumeMixAnalysisDisplay;
