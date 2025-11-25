
import React, { useMemo } from 'react';
import { PortfolioState, Asset } from '../types';
import { InformationCircleIcon, ScaleIcon, PresentationChartLineIcon } from './icons/Icons';
import Tooltip from './Tooltip';
import { metricDefinitions } from '../utils/tooltipDefinitions';
import {
    ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
    ResponsiveContainer, Cell, LabelList, ReferenceDot, Legend
} from 'recharts';

interface PortfolioAnalysisDisplayProps {
    state: PortfolioState;
    onChange: (newState: PortfolioState) => void;
}

const PortfolioAnalysisDisplay: React.FC<PortfolioAnalysisDisplayProps> = ({ state, onChange }) => {
    const { numAssets, assets, correlations } = state;

    const handleNumAssetsChange = (num: 2 | 3) => {
        let newAssets = [...assets];
        if (num === 3 && assets.length === 2) {
            newAssets.push({ id: '3', name: 'Asset C', weight: 0, expectedReturn: 0.10, stdDev: 0.15 });
        } else if (num === 2 && assets.length === 3) {
            newAssets = newAssets.slice(0, 2);
        }
        onChange({ ...state, numAssets: num, assets: newAssets });
    };

    const handleAssetChange = (index: number, field: keyof Asset, value: string | number) => {
        const newAssets = [...assets];
        newAssets[index] = { ...newAssets[index], [field]: value };
        onChange({ ...state, assets: newAssets });
    };

    const handleCorrelationChange = (id1: string, id2: string, value: number) => {
        const key = [id1, id2].sort().join('-');
        onChange({
            ...state,
            correlations: { ...correlations, [key]: value }
        });
    };

    const getCorrelation = (id1: string, id2: string) => {
        if (id1 === id2) return 1;
        const key = [id1, id2].sort().join('-');
        return correlations[key] || 0;
    };

    // --- Calculations ---

    // Helper to calculate stats for any set of weights
    const calculateStats = (currentWeights: number[]) => {
        // Return
        const ret = assets.reduce((sum, asset, i) => sum + currentWeights[i] * asset.expectedReturn, 0);
        
        // Variance
        let variance = 0;
        for (let i = 0; i < assets.length; i++) {
            for (let j = 0; j < assets.length; j++) {
                const rho = (i === j) ? 1 : (correlations[[assets[i].id, assets[j].id].sort().join('-')] || 0);
                variance += currentWeights[i] * currentWeights[j] * rho * assets[i].stdDev * assets[j].stdDev;
            }
        }
        return { return: ret, stdDev: Math.sqrt(variance) };
    };

    // 1. Current Portfolio Stats
    const currentWeights = assets.map(a => a.weight);
    const currentStats = calculateStats(currentWeights);
    const portfolioReturn = currentStats.return;
    const portfolioStdDev = currentStats.stdDev;
    const portfolioVariance = Math.pow(portfolioStdDev, 2);

    const totalWeight = assets.reduce((sum, a) => sum + a.weight, 0);
    
    // 2. Diversification Benefit
    const weightedAvgStdDev = assets.reduce((sum, a) => sum + (a.weight * a.stdDev), 0);
    const diversificationBenefit = weightedAvgStdDev - portfolioStdDev;

    // 3. Efficient Frontier Generation
    const frontierData = useMemo(() => {
        const points = [];
        
        if (numAssets === 2) {
            // Systematic Curve for 2 assets (0% to 100%)
            for (let w1 = 0; w1 <= 1.01; w1 += 0.01) {
                const w2 = 1 - w1;
                const stats = calculateStats([w1, w2]);
                points.push({ x: stats.stdDev, y: stats.return, weights: [w1, w2] });
            }
        } else {
            // Monte Carlo for 3 assets (1000 points)
            for (let i = 0; i < 1000; i++) {
                // Generate random weights summing to 1
                let r1 = Math.random();
                let r2 = Math.random();
                // Sort to cut stick into 3 pieces
                if (r1 > r2) [r1, r2] = [r2, r1];
                
                const w1 = r1;
                const w2 = r2 - r1;
                const w3 = 1 - r2;
                
                const stats = calculateStats([w1, w2, w3]);
                points.push({ x: stats.stdDev, y: stats.return, weights: [w1, w2, w3] });
            }
            
            // Add pure asset points to simulation to define boundaries
            assets.forEach((_, i) => {
                const w = assets.map((_, j) => i === j ? 1 : 0);
                const stats = calculateStats(w);
                points.push({ x: stats.stdDev, y: stats.return, weights: w });
            });
        }
        return points;
    }, [assets, correlations, numAssets]);

    // Individual Asset Data for Chart
    const assetPoints = assets.map(a => ({
        x: a.stdDev,
        y: a.expectedReturn,
        name: a.name
    }));

    const formatPercent = (val: number) => `${(val * 100).toFixed(2)}%`;
    const formatNumber = (val: number) => val.toFixed(4);

    // Helper for Heatmap coloring
    const getCorrelationColorStyle = (value: number) => {
        if (value < 0) {
            const intensity = Math.min(Math.abs(value), 1);
            return { backgroundColor: `rgba(16, 185, 129, ${intensity * 0.3})`, borderColor: `rgba(16, 185, 129, ${intensity})` };
        } else if (value > 0) {
             const intensity = Math.min(value, 1);
             return { backgroundColor: `rgba(244, 63, 94, ${intensity * 0.3})`, borderColor: `rgba(244, 63, 94, ${intensity})` };
        }
        return { backgroundColor: 'transparent', borderColor: '#475569' };
    };

    return (
        <div className="space-y-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold text-white">Portfolio Risk Analysis</h2>
                        <p className="text-slate-400 text-sm mt-1">Calculate Portfolio Variance, Standard Deviation, and Covariance based on Modern Portfolio Theory (MPT).</p>
                    </div>
                    <div className="flex bg-slate-700 rounded-lg p-1">
                        <button
                            onClick={() => handleNumAssetsChange(2)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${numAssets === 2 ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                            2 Assets
                        </button>
                        <button
                            onClick={() => handleNumAssetsChange(3)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${numAssets === 3 ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                            3 Assets
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Asset Inputs */}
                    <div className="lg:col-span-2 space-y-6">
                         <div className="overflow-hidden rounded-lg border border-slate-700">
                            <table className="w-full text-sm text-left text-slate-300">
                                <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                    <tr>
                                        <th className="px-4 py-3">Asset Name</th>
                                        <th className="px-4 py-3 w-32">Weight (%)</th>
                                        <th className="px-4 py-3 w-32">Return (%)</th>
                                        <th className="px-4 py-3 w-32">Std Dev (%)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700">
                                    {assets.map((asset, index) => (
                                        <tr key={asset.id} className="bg-slate-800/50">
                                            <td className="px-4 py-3">
                                                <input
                                                    type="text"
                                                    value={asset.name}
                                                    onChange={e => handleAssetChange(index, 'name', e.target.value)}
                                                    className="bg-transparent border-b border-slate-600 focus:border-sky-500 outline-none w-full py-1 text-white"
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                 <input
                                                    type="number"
                                                    step="1"
                                                    value={(asset.weight * 100).toFixed(2)}
                                                    onChange={e => handleAssetChange(index, 'weight', parseFloat(e.target.value) / 100)}
                                                    className="bg-slate-700 border border-slate-600 rounded px-2 py-1 w-24 text-right text-white focus:ring-1 focus:ring-sky-500"
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    value={(asset.expectedReturn * 100).toFixed(2)}
                                                    onChange={e => handleAssetChange(index, 'expectedReturn', parseFloat(e.target.value) / 100)}
                                                    className="bg-slate-700 border border-slate-600 rounded px-2 py-1 w-24 text-right text-white focus:ring-1 focus:ring-sky-500"
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    value={(asset.stdDev * 100).toFixed(2)}
                                                    onChange={e => handleAssetChange(index, 'stdDev', parseFloat(e.target.value) / 100)}
                                                    className="bg-slate-700 border border-slate-600 rounded px-2 py-1 w-24 text-right text-white focus:ring-1 focus:ring-sky-500"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                         </div>
                         {Math.abs(totalWeight - 1) > 0.001 && (
                            <div className="flex items-center space-x-2 text-amber-400 text-sm bg-amber-900/20 p-3 rounded-lg border border-amber-900/50">
                                <InformationCircleIcon className="h-5 w-5" />
                                <span>Total weight is {formatPercent(totalWeight)}. Ideally, weights should sum to 100%.</span>
                            </div>
                         )}

                         {/* Correlation Matrix */}
                         <div>
                            <div className="flex items-center gap-2 mb-3">
                                <h3 className="text-lg font-semibold text-slate-200">Correlation Matrix</h3>
                                <Tooltip text={metricDefinitions['correlationCoefficient']}>
                                    <InformationCircleIcon className="h-4 w-4 text-slate-400 cursor-help" />
                                </Tooltip>
                            </div>
                            <div className="overflow-x-auto rounded-lg border border-slate-700">
                                <table className="w-full text-sm text-center text-slate-300">
                                    <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                        <tr>
                                            <th className="px-4 py-3 text-left bg-slate-800">Asset</th>
                                            {assets.map(a => <th key={a.id} className="px-4 py-3">{a.name}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-700">
                                        {assets.map((rowAsset, i) => (
                                            <tr key={rowAsset.id}>
                                                <td className="px-4 py-3 text-left font-medium text-slate-200 bg-slate-800/50">{rowAsset.name}</td>
                                                {assets.map((colAsset, j) => {
                                                    if (i === j) return <td key={colAsset.id} className="px-4 py-3 text-slate-500 bg-slate-800/20">1.00</td>;
                                                    if (j > i) {
                                                        // Upper triangle (inputs)
                                                        const corr = getCorrelation(rowAsset.id, colAsset.id);
                                                        const style = getCorrelationColorStyle(corr);
                                                        return (
                                                            <td key={colAsset.id} className="px-4 py-3">
                                                                <div className="flex items-center justify-center">
                                                                    <input
                                                                        type="number"
                                                                        step="0.1"
                                                                        min="-1"
                                                                        max="1"
                                                                        value={corr}
                                                                        onChange={e => handleCorrelationChange(rowAsset.id, colAsset.id, parseFloat(e.target.value))}
                                                                        style={style}
                                                                        className="rounded px-2 py-1 w-20 text-center text-white focus:ring-2 focus:ring-white outline-none transition-colors border"
                                                                    />
                                                                </div>
                                                            </td>
                                                        );
                                                    }
                                                    // Lower triangle (read-only mirror)
                                                    const corr = getCorrelation(rowAsset.id, colAsset.id);
                                                    const style = getCorrelationColorStyle(corr);
                                                    return (
                                                        <td key={colAsset.id} className="px-4 py-3 text-slate-300" style={style}>
                                                             {corr}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                             <div className="flex justify-end mt-2 gap-4 text-xs text-slate-500">
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500/50 border border-emerald-500"></div>
                                    <span>Diversifying (Negative Correlation)</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-full bg-red-500/50 border border-red-500"></div>
                                    <span>Risk Concentrating (Positive Correlation)</span>
                                </div>
                             </div>
                         </div>
                    </div>

                    {/* Results Panel */}
                    <div className="space-y-6">
                         <div className="bg-slate-700/30 p-6 rounded-xl border border-slate-600">
                            <h3 className="text-lg font-semibold text-white mb-4">Portfolio Statistics</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center pb-3 border-b border-slate-600">
                                    <span className="text-slate-400">Expected Return</span>
                                    <span className="text-xl font-mono font-bold text-sky-400">{formatPercent(portfolioReturn)}</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-slate-600">
                                    <span className="text-slate-400">Variance</span>
                                    <span className="text-xl font-mono font-bold text-indigo-400">{formatNumber(portfolioVariance)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-1">
                                    <span className="text-slate-400">Standard Deviation</span>
                                    <span className="text-2xl font-mono font-bold text-white">{formatPercent(portfolioStdDev)}</span>
                                </div>
                            </div>
                         </div>
                         
                         {/* Diversification Benefit Card */}
                         <div className="bg-emerald-900/20 p-6 rounded-xl border border-emerald-800/50">
                            <div className="flex items-center gap-2 mb-4">
                                <ScaleIcon className="h-6 w-6 text-emerald-400" />
                                <div>
                                    <h3 className="text-lg font-semibold text-emerald-100">Diversification Benefit</h3>
                                    <Tooltip text={metricDefinitions['diversificationBenefit']}>
                                        <span className="text-xs text-emerald-400/70 border-b border-dashed border-emerald-400/30 cursor-help">Risk Reduction</span>
                                    </Tooltip>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm text-slate-400">
                                    <span>Weighted Avg Risk</span>
                                    <span className="font-mono">{formatPercent(weightedAvgStdDev)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-white">
                                    <span>Portfolio Risk</span>
                                    <span className="font-mono">{formatPercent(portfolioStdDev)}</span>
                                </div>
                                <div className="mt-3 pt-3 border-t border-emerald-800/50 flex justify-between items-center">
                                    <span className="font-semibold text-emerald-200">Risk Saved</span>
                                    <span className="text-xl font-mono font-bold text-emerald-400">{formatPercent(diversificationBenefit)}</span>
                                </div>
                            </div>
                         </div>

                         <div className="bg-slate-700/30 p-6 rounded-xl border border-slate-600">
                             <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">Covariance Matrix</h3>
                             <div className="overflow-x-auto">
                                <table className="w-full text-xs text-right font-mono text-slate-300">
                                    <thead>
                                        <tr className="border-b border-slate-600 text-slate-400">
                                            <th className="pb-2 pr-2 text-left">Asset</th>
                                            {assets.map(a => <th key={a.id} className="pb-2">{a.name.substring(0, 4)}...</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {assets.map((rowAsset, i) => (
                                            <tr key={rowAsset.id}>
                                                <td className="py-2 pr-2 text-left font-sans text-slate-400">{rowAsset.name.substring(0, 4)}...</td>
                                                {assets.map((colAsset, j) => {
                                                    // Calculate Covariance: Rho * SD1 * SD2
                                                    const rho = getCorrelation(rowAsset.id, colAsset.id);
                                                    const cov = rho * rowAsset.stdDev * colAsset.stdDev;
                                                    return (
                                                        <td key={colAsset.id} className="py-2">{formatNumber(cov)}</td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                             </div>
                         </div>
                    </div>
                </div>
            </div>

            {/* Efficient Frontier Chart */}
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                    <PresentationChartLineIcon className="h-8 w-8 text-sky-400" />
                    <div>
                        <h2 className="text-2xl font-semibold text-white">Efficient Frontier {numAssets === 3 ? '& Feasible Set' : ''}</h2>
                        <p className="text-slate-400 text-sm">Visualizing the optimal trade-off between Risk (Standard Deviation) and Return.</p>
                    </div>
                </div>

                <div className="h-[400px] w-full bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis
                                type="number"
                                dataKey="x"
                                name="Standard Deviation"
                                label={{ value: "Risk (Std Dev)", position: 'bottom', fill: '#94a3b8', offset: 0 }}
                                tickFormatter={(val) => `${(val * 100).toFixed(1)}%`}
                                stroke="#94a3b8"
                            />
                            <YAxis
                                type="number"
                                dataKey="y"
                                name="Expected Return"
                                label={{ value: "Expected Return", angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                                tickFormatter={(val) => `${(val * 100).toFixed(1)}%`}
                                stroke="#94a3b8"
                            />
                            <RechartsTooltip
                                cursor={{ strokeDasharray: '3 3' }}
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const data = payload[0].payload;
                                        return (
                                            <div className="bg-slate-800 border border-slate-600 p-3 rounded shadow-lg text-sm z-50">
                                                <p className="font-bold text-white mb-1">{data.name || 'Simulated Portfolio'}</p>
                                                <p className="text-sky-300">Return: {formatPercent(data.y)}</p>
                                                <p className="text-pink-400">Risk: {formatPercent(data.x)}</p>
                                                {data.weights && (
                                                    <div className="mt-2 pt-2 border-t border-slate-700 text-xs text-slate-400">
                                                        {data.weights.map((w: number, i: number) => (
                                                            <div key={i} className="flex justify-between gap-4">
                                                                <span>{assets[i]?.name}:</span>
                                                                <span className="font-mono text-slate-200">{formatPercent(w)}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} verticalAlign="top" />
                            
                            {/* Frontier Points */}
                            <Scatter name={numAssets === 3 ? "Simulated Portfolios" : "Efficient Frontier"} data={frontierData} fill="#3b82f6" fillOpacity={0.4} shape="circle">
                                {frontierData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={numAssets === 3 ? "#3b82f6" : "#3b82f6"} />
                                ))}
                            </Scatter>

                            {/* Individual Assets */}
                            <Scatter name="Assets" data={assetPoints} fill="#f472b6" shape="triangle">
                                <LabelList dataKey="name" position="top" style={{ fill: '#f472b6', fontSize: '11px' }} />
                            </Scatter>

                            {/* Current Portfolio Position */}
                            <Scatter name="Current Portfolio" data={[{ x: portfolioStdDev, y: portfolioReturn, name: 'Current Portfolio', weights: currentWeights }]} fill="#10b981" shape="star">
                                <ReferenceDot x={portfolioStdDev} y={portfolioReturn} r={6} fill="#10b981" stroke="#fff" />
                            </Scatter>
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default PortfolioAnalysisDisplay;
