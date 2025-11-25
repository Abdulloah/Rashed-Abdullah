
import React, { useState, useMemo } from 'react';
import { HistoricalData, Projections } from '../types';
import { calculateMean, calculateMedian, calculateMode, calculateVariance, calculateStdDev, calculateRegression } from '../utils/statistics';
import { MathOperationsIcon, ArrowTrendingUpIcon, VariableIcon } from './icons/Icons';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts';

interface StatisticalAnalysisDisplayProps {
    historicalData: HistoricalData;
    projections: Projections | null;
}

// Define data sources
type DataSource = 'Custom' | 'Revenue' | 'EBITDA' | 'Net Income' | 'Cash' | 'Total Debt' | 'COGS' | 'SG&A';

const DATA_SOURCES: DataSource[] = ['Custom', 'Revenue', 'EBITDA', 'Net Income', 'Cash', 'Total Debt', 'COGS', 'SG&A'];

const StatisticalAnalysisDisplay: React.FC<StatisticalAnalysisDisplayProps> = ({ historicalData, projections }) => {
    // State for datasets
    const [sourceX, setSourceX] = useState<DataSource>('Revenue');
    const [sourceY, setSourceY] = useState<DataSource>('COGS');
    
    const [customDataX, setCustomDataX] = useState<string>("100, 120, 130, 145, 160");
    const [customDataY, setCustomDataY] = useState<string>("60, 70, 75, 85, 90");

    // Helper to extract data based on source selection
    const getDataset = (source: DataSource, customInput: string): { name: string, data: number[] } => {
        if (source === 'Custom') {
            const data = customInput.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
            return { name: 'Custom Series', data };
        }

        // Combine Historical (Y-3 to Y-1) and Projected (Y+1 to Y+5) if available
        const getDataPoints = (histArr: number[], projArr: number[] | undefined) => {
            const combined = [...histArr];
            if (projArr && projections) {
                combined.push(...projArr);
            }
            return combined;
        };

        let data: number[] = [];
        
        switch (source) {
            case 'Revenue':
                data = getDataPoints(historicalData.incomeStatement.revenue, projections?.incomeStatement.revenue);
                break;
            case 'EBITDA':
                 // Approx Hist EBITDA = Revenue - COGS - SGA
                const histEbitda = historicalData.incomeStatement.revenue.map((r, i) => r - historicalData.incomeStatement.cogs[i] - historicalData.incomeStatement.sga[i]);
                data = getDataPoints(histEbitda, projections?.incomeStatement.ebitda);
                break;
            case 'Net Income':
                // Approx Hist Net Income
                const histNI = historicalData.incomeStatement.revenue.map((r, i) => {
                    const ebit = r - historicalData.incomeStatement.cogs[i] - historicalData.incomeStatement.sga[i] - historicalData.incomeStatement.depreciation[i];
                    return ebit - historicalData.incomeStatement.interestExpense[i];
                });
                data = getDataPoints(histNI, projections?.incomeStatement.netIncome);
                break;
            case 'Cash':
                data = getDataPoints(historicalData.balanceSheet.cash, projections?.balanceSheet.cash);
                break;
            case 'Total Debt':
                data = getDataPoints(historicalData.balanceSheet.longTermDebt, projections?.balanceSheet.longTermDebt);
                break;
             case 'COGS':
                data = getDataPoints(historicalData.incomeStatement.cogs, projections?.incomeStatement.cogs);
                break;
             case 'SG&A':
                data = getDataPoints(historicalData.incomeStatement.sga, projections?.incomeStatement.sga);
                break;
        }
        return { name: source, data };
    };

    const datasetX = useMemo(() => getDataset(sourceX, customDataX), [sourceX, customDataX, historicalData, projections]);
    const datasetY = useMemo(() => getDataset(sourceY, customDataY), [sourceY, customDataY, historicalData, projections]);

    // Calculate Statistics
    const statsX = useMemo(() => ({
        mean: calculateMean(datasetX.data),
        median: calculateMedian(datasetX.data),
        mode: calculateMode(datasetX.data),
        variance: calculateVariance(datasetX.data),
        stdDev: calculateStdDev(datasetX.data),
    }), [datasetX]);

    const statsY = useMemo(() => ({
        mean: calculateMean(datasetY.data),
        median: calculateMedian(datasetY.data),
        mode: calculateMode(datasetY.data),
        variance: calculateVariance(datasetY.data),
        stdDev: calculateStdDev(datasetY.data),
    }), [datasetY]);

    const regression = useMemo(() => {
        // Only calculate if lengths match and sufficient data
        if (datasetX.data.length !== datasetY.data.length || datasetX.data.length < 2) return null;
        return calculateRegression(datasetX.data, datasetY.data);
    }, [datasetX, datasetY]);


    // Chart Data
    const scatterData = useMemo(() => {
        if (!regression) return [];
        return datasetX.data.map((x, i) => ({
            x,
            y: datasetY.data[i],
            // y = mx + c
            yPred: (regression.slope * x) + regression.intercept
        })).sort((a, b) => a.x - b.x);
    }, [datasetX, datasetY, regression]);

    const formatNumber = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

    return (
        <div className="space-y-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex items-center gap-3 mb-6">
                    <MathOperationsIcon className="h-8 w-8 text-sky-400" />
                    <div>
                        <h2 className="text-2xl font-semibold text-white">Statistical Analysis</h2>
                        <p className="text-slate-400 text-sm">Descriptive statistics, correlation, and regression analysis for financial datasets.</p>
                    </div>
                </div>

                {/* Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div className="bg-slate-700/30 p-5 rounded-xl border border-slate-600">
                        <h3 className="text-lg font-semibold text-sky-300 mb-4">Variable X (Independent)</h3>
                        <select
                            value={sourceX}
                            onChange={e => setSourceX(e.target.value as DataSource)}
                            className="w-full bg-slate-800 border-slate-600 rounded-md py-2 px-3 text-white mb-3"
                        >
                            {DATA_SOURCES.map(ds => <option key={ds} value={ds}>{ds}</option>)}
                        </select>
                        {sourceX === 'Custom' && (
                            <textarea
                                value={customDataX}
                                onChange={e => setCustomDataX(e.target.value)}
                                placeholder="Enter comma-separated numbers..."
                                className="w-full bg-slate-800 border-slate-600 rounded-md py-2 px-3 text-white text-xs font-mono h-24"
                            />
                        )}
                        <div className="mt-2 text-xs text-slate-400">
                             Data Points: <span className="text-white font-mono">{datasetX.data.length}</span>
                        </div>
                    </div>

                    <div className="bg-slate-700/30 p-5 rounded-xl border border-slate-600">
                        <h3 className="text-lg font-semibold text-emerald-300 mb-4">Variable Y (Dependent)</h3>
                        <select
                            value={sourceY}
                            onChange={e => setSourceY(e.target.value as DataSource)}
                            className="w-full bg-slate-800 border-slate-600 rounded-md py-2 px-3 text-white mb-3"
                        >
                            {DATA_SOURCES.map(ds => <option key={ds} value={ds}>{ds}</option>)}
                        </select>
                        {sourceY === 'Custom' && (
                             <textarea
                                value={customDataY}
                                onChange={e => setCustomDataY(e.target.value)}
                                placeholder="Enter comma-separated numbers..."
                                className="w-full bg-slate-800 border-slate-600 rounded-md py-2 px-3 text-white text-xs font-mono h-24"
                            />
                        )}
                        <div className="mt-2 text-xs text-slate-400">
                             Data Points: <span className="text-white font-mono">{datasetY.data.length}</span>
                        </div>
                    </div>
                </div>

                {/* Descriptive Statistics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {/* Stats X */}
                    <div className="space-y-4">
                         <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700 pb-2">
                            Statistics: {sourceX}
                         </h4>
                         <div className="grid grid-cols-2 gap-4">
                             <StatCard label="Mean (Avg)" value={formatNumber(statsX.mean)} />
                             <StatCard label="Median" value={formatNumber(statsX.median)} />
                             <StatCard label="Mode" value={statsX.mode.length > 0 ? statsX.mode.join(', ') : 'No Mode'} />
                             <StatCard label="Standard Dev" value={formatNumber(statsX.stdDev)} />
                             <StatCard label="Variance" value={formatNumber(statsX.variance)} />
                             <StatCard label="Count (N)" value={datasetX.data.length} />
                         </div>
                    </div>

                    {/* Stats Y */}
                     <div className="space-y-4">
                         <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700 pb-2">
                            Statistics: {sourceY}
                         </h4>
                         <div className="grid grid-cols-2 gap-4">
                             <StatCard label="Mean (Avg)" value={formatNumber(statsY.mean)} color="emerald" />
                             <StatCard label="Median" value={formatNumber(statsY.median)} color="emerald" />
                             <StatCard label="Mode" value={statsY.mode.length > 0 ? statsY.mode.join(', ') : 'No Mode'} color="emerald" />
                             <StatCard label="Standard Dev" value={formatNumber(statsY.stdDev)} color="emerald" />
                             <StatCard label="Variance" value={formatNumber(statsY.variance)} color="emerald" />
                             <StatCard label="Count (N)" value={datasetY.data.length} color="emerald" />
                         </div>
                    </div>
                </div>

                {/* Regression & Correlation Section */}
                {regression ? (
                    <div className="bg-slate-900/50 rounded-xl border border-slate-700 overflow-hidden">
                        <div className="p-6 border-b border-slate-700">
                            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                                <ArrowTrendingUpIcon className="h-5 w-5 text-sky-400" />
                                Regression Analysis
                            </h3>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-3">
                            {/* Regression Stats */}
                            <div className="p-6 space-y-6 border-b lg:border-b-0 lg:border-r border-slate-700 bg-slate-800/20">
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Regression Equation</p>
                                    <div className="p-3 bg-slate-800 rounded border border-slate-600">
                                        <p className="font-mono text-lg text-sky-300">
                                            y = {regression.slope.toFixed(4)}x {regression.intercept >= 0 ? '+' : '-'} {Math.abs(regression.intercept).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-300">Correlation (r)</span>
                                        <span className={`font-mono font-bold ${Math.abs(regression.correlation) > 0.7 ? 'text-green-400' : 'text-yellow-400'}`}>
                                            {regression.correlation.toFixed(4)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-300">R-Squared (R²)</span>
                                        <span className="font-mono font-bold text-white">
                                            {regression.rSquared.toFixed(4)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-300">Covariance</span>
                                        <span className="font-mono text-slate-400">
                                            {regression.covariance.toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-4 bg-sky-900/10 border border-sky-800/30 rounded text-xs text-sky-200/80">
                                    <p className="mb-1"><strong>Interpretation:</strong></p>
                                    <p>A correlation of <strong>{regression.correlation.toFixed(2)}</strong> suggests a {Math.abs(regression.correlation) > 0.7 ? 'strong' : Math.abs(regression.correlation) > 0.3 ? 'moderate' : 'weak'} relationship.</p>
                                    <p className="mt-1">Approximately <strong>{(regression.rSquared * 100).toFixed(1)}%</strong> of the variation in {sourceY} can be explained by {sourceX}.</p>
                                </div>
                            </div>

                            {/* Chart */}
                            <div className="lg:col-span-2 p-6 h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                        <XAxis type="number" dataKey="x" name={sourceX} stroke="#94a3b8" tick={{fontSize: 12}} label={{ value: sourceX, position: 'bottom', offset: 0, fill: '#94a3b8' }} />
                                        <YAxis type="number" dataKey="y" name={sourceY} stroke="#94a3b8" tick={{fontSize: 12}} label={{ value: sourceY, angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
                                        <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }} />
                                        <Legend verticalAlign="top" height={36}/>
                                        <Scatter name="Actual Data" data={scatterData} fill="#38bdf8" />
                                        <Scatter name="Trend Line" data={scatterData} line={{ stroke: '#10b981', strokeWidth: 2 }} shape={() => <></>} legendType="line" />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-slate-800/50 p-8 rounded-xl border border-slate-700 border-dashed text-center">
                         <VariableIcon className="h-12 w-12 text-slate-600 mx-auto mb-3" />
                         <h3 className="text-lg font-semibold text-slate-400">Regression Unavailable</h3>
                         <p className="text-sm text-slate-500 max-w-md mx-auto mt-2">
                             To perform regression analysis, both datasets must have the same number of data points (N > 1). Currently X has {datasetX.data.length} points and Y has {datasetY.data.length}.
                         </p>
                    </div>
                )}

            </div>
        </div>
    );
};

const StatCard: React.FC<{ label: string, value: string | number, color?: 'sky' | 'emerald' }> = ({ label, value, color = 'sky' }) => (
    <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
        <p className="text-xs text-slate-500 uppercase">{label}</p>
        <p className={`text-lg font-mono font-semibold ${color === 'sky' ? 'text-sky-300' : 'text-emerald-300'}`}>
            {value}
        </p>
    </div>
);

export default StatisticalAnalysisDisplay;
