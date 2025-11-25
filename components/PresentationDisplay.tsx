
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Projections, HistoricalData, Ratios, Assumptions, ScenarioOutput } from '../types';
import ProjectionsChart from './ValuationChart';
import InfographicDisplay from './InfographicDisplay';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell } from 'recharts';
import { ComputerDesktopIcon, ClipboardDocumentListIcon, ChevronDownIcon, BeakerIcon, ArrowTrendingUpIcon, ExclamationTriangleIcon, SparklesIcon, VariableIcon, PlayIcon, PauseIcon, ArrowsPointingOutIcon, ArrowsPointingInIcon } from './icons/Icons';

interface PresentationDisplayProps {
    projections: Projections;
    historicalData: HistoricalData;
    ratios: Ratios;
    assumptions: Assumptions;
    aiAnalysis?: string;
    scenarioAnalysis: ScenarioOutput[] | null;
}

// Slide Component
const Slide = ({ 
    children, 
    title, 
    isActive, 
    mode 
}: { 
    children?: React.ReactNode, 
    title: string, 
    isActive: boolean, 
    mode: 'slide' | 'list' 
}) => {
    // In slide mode, hide inactive slides. In list mode, show all.
    // Use 'hidden' class for inactive slides in slide mode.
    const visibilityClass = mode === 'slide' && !isActive ? 'hidden' : 'flex';
    
    return (
        <div className={`${visibilityClass} aspect-video bg-slate-800 border border-slate-700 p-8 rounded-xl flex-col relative overflow-hidden shadow-2xl mb-8 transition-all duration-300 print:mb-0 print:break-after-always print:shadow-none print:border-none print:bg-white print:text-black print:h-auto print:aspect-auto print:block`}>
           <div className="flex justify-between items-end border-b border-slate-600 pb-4 mb-6 print:border-slate-300">
                <h2 className="text-3xl font-bold text-white print:text-black">{title}</h2>
                <div className="text-right">
                    <span className="block text-slate-300 text-sm font-semibold print:text-slate-600">Confidential</span>
                    <span className="text-slate-500 text-xs print:text-slate-400">{new Date().toLocaleDateString()}</span>
                </div>
           </div>
           <div className="flex-grow flex flex-col relative z-10 overflow-y-auto print:overflow-visible">
                {children}
           </div>
           {/* Decorative Background Element */}
           <div className="absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-sky-500/10 to-transparent rounded-tl-full pointer-events-none print:hidden"></div>
        </div>
    );
};

const PresentationDisplay: React.FC<PresentationDisplayProps> = ({ projections, historicalData, ratios, assumptions, aiAnalysis, scenarioAnalysis }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [mode, setMode] = useState<'slide' | 'list'>('slide');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    
    const totalSlides = 6;

    // Navigation Logic
    const nextSlide = useCallback(() => setCurrentSlide(c => Math.min(c + 1, totalSlides - 1)), [totalSlides]);
    const prevSlide = useCallback(() => setCurrentSlide(c => Math.max(c - 1, 0)), []);

    // Auto-play effect
    useEffect(() => {
        let interval: any;
        if (isPlaying && mode === 'slide') {
            interval = setInterval(() => {
                setCurrentSlide(curr => (curr + 1) % totalSlides);
            }, 5000);
        }
        return () => clearInterval(interval);
    }, [isPlaying, mode, totalSlides]);

    // Fullscreen Logic
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current?.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    useEffect(() => {
        const handleFSChange = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', handleFSChange);
        return () => document.removeEventListener('fullscreenchange', handleFSChange);
    }, []);

    // Keyboard Support
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (mode !== 'slide') return;
            if (e.key === 'ArrowRight') nextSlide();
            if (e.key === 'ArrowLeft') prevSlide();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mode, nextSlide, prevSlide]);

    // Scroll to top when switching modes or slides
    useEffect(() => {
        if (!isFullscreen) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [currentSlide, mode, isFullscreen]);

    const handlePrint = () => {
        setMode('list');
        setTimeout(() => window.print(), 100);
    };

    // Data Prep for Radar Chart
    const radarData = [
        { subject: 'Net Margin', A: ratios.netProfitMargin?.[4] || 0, fullMark: 0.3 },
        { subject: 'ROE', A: ratios.returnOnEquityROE?.[4] || 0, fullMark: 0.4 },
        { subject: 'Asset T/O', A: ratios.assetTurnover?.[4] || 0, fullMark: 1.5 },
        { subject: 'Current Ratio', A: ratios.currentRatio?.[4] || 0, fullMark: 3 },
        { subject: 'Debt/Equity', A: ratios.debtToEquity?.[4] || 0, fullMark: 2 },
    ];

    // Data Prep for Income Statement Summary
    const summaryIS = ['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5'].map((year, i) => ({
        year,
        Revenue: projections.incomeStatement.revenue[i],
        EBITDA: projections.incomeStatement.ebitda[i],
        NetIncome: projections.incomeStatement.netIncome[i]
    }));

    // Data Prep for Scenarios
    const baseCase = scenarioAnalysis?.find(s => s.scenario === 'Base Case')?.netIncome || 0;
    const upsideCase = scenarioAnalysis?.find(s => s.scenario === 'Upside Case')?.netIncome || 0;
    const downsideCase = scenarioAnalysis?.find(s => s.scenario === 'Downside Case')?.netIncome || 0;
    const upsidePotential = upsideCase - baseCase;
    const downsideRisk = baseCase - downsideCase;

    // Dynamic SWOT Data
    const swot = {
        strengths: [
            "Strong Brand Equity",
            (ratios.netProfitMargin?.[4] || 0) > 0.15 ? "High Profit Margins (>15%)" : "Stable Operating Cash Flow",
            assumptions.revenueGrowth > 0.08 ? "Aggressive Top-line Growth" : "Consistent Revenue Base",
            (ratios.currentRatio?.[4] || 0) > 1.5 ? "Robust Liquidity Profile" : "Efficient Working Capital"
        ],
        weaknesses: [
            (ratios.debtToEquity?.[4] || 0) > 1.0 ? "High Leverage Ratio" : "Limited Debt Capacity",
            (ratios.assetTurnover?.[4] || 0) < 0.8 ? "Asset Utilization Lags Peers" : "High Capital Intensity",
            "Reliance on Key Suppliers",
            "Legacy IT Infrastructure"
        ],
        opportunities: [
            "Market Expansion into APAC",
            "Digital Transformation",
            "Strategic M&A Integration",
            "Product Line Diversification"
        ],
        threats: [
            "Intensifying Competition",
            "Regulatory Compliance Costs",
            "Supply Chain Disruptions",
            (ratios.interestCoverageRatio?.[4] || 0) < 3 ? "Interest Rate Sensitivity" : "Macroeconomic Volatility"
        ]
    };

    const formatCurrency = (val: number) => val.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

    return (
        <div 
            ref={containerRef}
            className={`space-y-6 pb-20 transition-all duration-500 ${isFullscreen ? 'bg-slate-900 p-8 h-screen overflow-y-auto flex flex-col justify-start items-center' : ''}`}
        >
            {/* Toolbar */}
            <div className={`flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700 print:hidden sticky top-0 z-30 backdrop-blur-md w-full max-w-7xl ${isFullscreen ? 'mb-8' : 'top-20'}`}>
                <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-lg border border-slate-700">
                     <button 
                        onClick={() => setMode('slide')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${mode === 'slide' ? 'bg-sky-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        <div className="flex items-center gap-2">
                            <ComputerDesktopIcon className="h-4 w-4" /> Slideshow
                        </div>
                    </button>
                    <button 
                        onClick={() => setMode('list')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${mode === 'list' ? 'bg-sky-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        <div className="flex items-center gap-2">
                            <ClipboardDocumentListIcon className="h-4 w-4" /> Report View
                        </div>
                    </button>
                </div>

                <div className="flex items-center gap-4">
                     {mode === 'slide' && (
                        <>
                            <button 
                                onClick={() => setIsPlaying(!isPlaying)} 
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-sm ${isPlaying ? 'bg-green-500/20 text-green-400 border-green-500/50' : 'bg-slate-700 text-slate-300 border-slate-600 hover:text-white'}`}
                            >
                                {isPlaying ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
                                <span>{isPlaying ? 'Pause' : 'Auto-Play'}</span>
                            </button>

                             <div className="flex items-center gap-2 text-sm text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-700">
                                <span className="text-white">{currentSlide + 1}</span> / {totalSlides}
                            </div>

                            <button 
                                onClick={toggleFullscreen} 
                                className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"
                                title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                            >
                                {isFullscreen ? <ArrowsPointingInIcon className="h-4 w-4" /> : <ArrowsPointingOutIcon className="h-4 w-4" />}
                            </button>
                        </>
                    )}
                    <button 
                        onClick={handlePrint}
                        className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        Print
                    </button>
                </div>
            </div>

            {/* Slides Container */}
            <div className={`relative transition-all duration-500 w-full ${isFullscreen ? 'flex-grow flex items-center justify-center max-w-7xl' : 'min-h-[600px]'}`}>
                
                {/* Slide 1: Title Slide */}
                <Slide title="Executive Financial Summary" isActive={currentSlide === 0} mode={mode}>
                    <div className="flex flex-col items-center justify-center h-full text-center py-10">
                        <div className="w-24 h-24 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-sky-500/20 mb-8">
                            <span className="text-white font-bold text-5xl">F</span>
                        </div>
                        <h1 className="text-5xl font-bold text-white mb-4 print:text-black">Financial Forecast & Analysis</h1>
                        <p className="text-xl text-slate-400 max-w-2xl mb-12 print:text-slate-600">
                            A comprehensive review of projected financial performance, operational efficiency, and strategic valuation metrics.
                        </p>
                        <div className="grid grid-cols-3 gap-8 w-full max-w-4xl">
                            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300">
                                <p className="text-slate-400 text-sm uppercase font-semibold mb-1 print:text-slate-500">Forecast Period</p>
                                <p className="text-white text-lg font-bold print:text-black">5 Years</p>
                            </div>
                            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300">
                                <p className="text-slate-400 text-sm uppercase font-semibold mb-1 print:text-slate-500">Growth Strategy</p>
                                <p className="text-white text-lg font-bold print:text-black">{(assumptions.revenueGrowth * 100).toFixed(1)}% Rev Growth</p>
                            </div>
                            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300">
                                <p className="text-slate-400 text-sm uppercase font-semibold mb-1 print:text-slate-500">Capital Structure</p>
                                <p className="text-white text-lg font-bold print:text-black">{(assumptions.wacc * 100).toFixed(1)}% WACC</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 2: Strategic Highlights */}
                <Slide title="Strategic Highlights" isActive={currentSlide === 1} mode={mode}>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 h-full">
                        <div className="flex flex-col justify-center">
                            <h3 className="text-2xl font-semibold text-sky-400 mb-6 print:text-sky-700">Key Performance Indicators (Y+5)</h3>
                            <InfographicDisplay projections={projections} />
                            <div className="mt-8 p-4 bg-slate-700/30 rounded-xl border-l-4 border-emerald-500 print:bg-slate-100 print:border-slate-300">
                                <p className="text-slate-300 italic print:text-black">
                                    "The company is projected to achieve robust growth with a CAGR of {((Math.pow(projections.incomeStatement.revenue[4] / projections.incomeStatement.revenue[0], 0.2) - 1) * 100).toFixed(1)}% over the next 5 years, driven by sustained margin expansion."
                                </p>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700 print:bg-white print:border-slate-200 overflow-hidden flex flex-col">
                            <h3 className="text-xl font-semibold text-white mb-4 print:text-black flex-shrink-0">AI Analysis Summary</h3>
                            <div className="prose prose-invert prose-sm overflow-y-auto flex-grow print:prose-stone pr-2 custom-scrollbar">
                                {aiAnalysis ? (
                                    <div className="whitespace-pre-wrap font-sans text-slate-300 print:text-black">
                                        {aiAnalysis}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-slate-500">
                                        <p className="italic mb-2">No AI analysis generated yet.</p>
                                        <p className="text-xs">Run "Interpret Results" from the Dashboard to populate this slide.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 3: Revenue & Profitability */}
                <Slide title="Revenue & Profitability Trajectory" isActive={currentSlide === 2} mode={mode}>
                    <div className="h-full flex flex-col">
                        <div className="h-[300px] lg:h-[60%] w-full mb-8 bg-slate-900/20 rounded-lg p-2 border border-slate-800/50">
                            <ProjectionsChart netIncomeData={projections.incomeStatement.netIncome} revenueData={projections.incomeStatement.revenue} />
                        </div>
                        <div className="flex-grow overflow-hidden">
                            <h4 className="text-lg font-semibold text-slate-300 mb-4 print:text-slate-700">Pro-Forma Income Statement Summary</h4>
                            <div className="w-full overflow-x-auto">
                                <table className="w-full text-sm text-left text-slate-300 print:text-black">
                                    <thead className="text-xs text-slate-400 uppercase bg-slate-700/50 print:bg-slate-200 print:text-slate-700">
                                        <tr>
                                            <th className="px-4 py-2">Metric</th>
                                            {summaryIS.map(d => <th key={d.year} className="px-4 py-2 text-right">{d.year}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="border-b border-slate-700 print:border-slate-200">
                                            <td className="px-4 py-2 font-medium">Revenue</td>
                                            {summaryIS.map((d, i) => <td key={i} className="px-4 py-2 text-right font-mono text-white print:text-black">{d.Revenue.toLocaleString()}</td>)}
                                        </tr>
                                        <tr className="border-b border-slate-700 print:border-slate-200">
                                            <td className="px-4 py-2 font-medium">EBITDA</td>
                                            {summaryIS.map((d, i) => <td key={i} className="px-4 py-2 text-right font-mono text-sky-400 print:text-sky-700">{d.EBITDA.toLocaleString()}</td>)}
                                        </tr>
                                        <tr className="border-b border-slate-700 print:border-slate-200">
                                            <td className="px-4 py-2 font-medium">Net Income</td>
                                            {summaryIS.map((d, i) => <td key={i} className="px-4 py-2 text-right font-mono text-emerald-400 print:text-emerald-700">{d.NetIncome.toLocaleString()}</td>)}
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Slide 4: Operational Health */}
                <Slide title="Operational Efficiency & Health" isActive={currentSlide === 3} mode={mode}>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 h-full items-center">
                        <div className="h-[300px] lg:h-[400px] w-full">
                            <h4 className="text-center text-slate-300 mb-4 font-semibold">Key Financial Ratios (Y+5 Profile)</h4>
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                    <PolarGrid stroke="#475569" />
                                    <PolarAngleAxis dataKey="subject" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                                    <Radar name="Company" dataKey="A" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.5} />
                                    <Legend />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-6">
                            <div className="bg-slate-700/30 p-5 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300">
                                <h4 className="text-emerald-400 font-bold text-lg mb-2 print:text-emerald-700">Return on Equity (ROE)</h4>
                                <p className="text-3xl text-white font-bold mb-1 print:text-black">{(radarData.find(d => d.subject === 'ROE')?.A || 0 * 100).toFixed(1)}%</p>
                                <p className="text-slate-400 text-sm print:text-slate-600">Driven by a net profit margin of {((ratios.netProfitMargin?.[4] || 0) * 100).toFixed(1)}% and asset turnover of {(ratios.assetTurnover?.[4] || 0).toFixed(2)}x.</p>
                            </div>
                            
                            <div className="bg-slate-700/30 p-5 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300">
                                <h4 className="text-sky-400 font-bold text-lg mb-2 print:text-sky-700">Liquidity Position</h4>
                                <p className="text-3xl text-white font-bold mb-1 print:text-black">{(ratios.currentRatio?.[4] || 0).toFixed(2)}x</p>
                                <p className="text-slate-400 text-sm print:text-slate-600">Current Ratio indicates strong ability to meet short-term obligations.</p>
                            </div>

                            <div className="bg-slate-700/30 p-5 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300">
                                <h4 className="text-amber-400 font-bold text-lg mb-2 print:text-amber-700">Cash Conversion Cycle</h4>
                                <p className="text-3xl text-white font-bold mb-1 print:text-black">{Math.round(ratios.cashConversionCycleCCC?.[4] || 0)} Days</p>
                                <p className="text-slate-400 text-sm print:text-slate-600">Efficiency of working capital management in Year 5.</p>
                            </div>
                        </div>
                    </div>
                </Slide>

                 {/* Slide 5: Scenario Planning */}
                 <Slide title="Scenario Planning & Risk Assessment" isActive={currentSlide === 4} mode={mode}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 h-full">
                         <div className="lg:col-span-2 flex flex-col h-full">
                            <div className="bg-slate-900/20 p-4 rounded-xl border border-slate-800/50 h-full">
                                <h4 className="text-lg font-semibold text-slate-300 mb-4 text-center print:text-slate-700">Net Income Range (Y+5)</h4>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={scenarioAnalysis || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                                        <XAxis dataKey="scenario" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                                        <YAxis stroke="#94a3b8" tickFormatter={(val) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val)} />
                                        <RechartsTooltip 
                                            cursor={{ fill: 'rgba(71, 85, 105, 0.3)' }}
                                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#fff' }}
                                            formatter={(value: number) => formatCurrency(value)}
                                        />
                                        <Bar dataKey="netIncome" name="Net Income">
                                            {scenarioAnalysis?.map((entry) => (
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
                         
                         <div className="flex flex-col justify-center space-y-6">
                             <div className="bg-slate-700/30 p-6 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300 relative overflow-hidden">
                                <div className="flex items-center gap-2 mb-2 relative z-10">
                                    <BeakerIcon className="h-5 w-5 text-emerald-400" />
                                    <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wide print:text-emerald-700">Upside Potential</h4>
                                </div>
                                <p className="text-3xl text-white font-bold mb-1 relative z-10 print:text-black">+{formatCurrency(upsidePotential)}</p>
                                <p className="text-slate-400 text-xs relative z-10 print:text-slate-600">Revenue Growth +5%, Cost Reductions</p>
                                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl"></div>
                            </div>

                            <div className="bg-slate-700/30 p-6 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300 relative overflow-hidden">
                                <div className="flex items-center gap-2 mb-2 relative z-10">
                                    <BeakerIcon className="h-5 w-5 text-sky-400" />
                                    <h4 className="text-sky-400 font-bold text-sm uppercase tracking-wide print:text-sky-700">Base Case</h4>
                                </div>
                                <p className="text-3xl text-white font-bold mb-1 relative z-10 print:text-black">{formatCurrency(baseCase)}</p>
                                <p className="text-slate-400 text-xs relative z-10 print:text-slate-600">Management Forecast</p>
                                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-sky-500/10 rounded-full blur-xl"></div>
                            </div>

                             <div className="bg-slate-700/30 p-6 rounded-xl border border-slate-600 print:bg-slate-100 print:border-slate-300 relative overflow-hidden">
                                <div className="flex items-center gap-2 mb-2 relative z-10">
                                    <BeakerIcon className="h-5 w-5 text-red-400" />
                                    <h4 className="text-red-400 font-bold text-sm uppercase tracking-wide print:text-red-700">Downside Risk</h4>
                                </div>
                                <p className="text-3xl text-white font-bold mb-1 relative z-10 print:text-black">({formatCurrency(downsideRisk)})</p>
                                <p className="text-slate-400 text-xs relative z-10 print:text-slate-600">Market Contraction, Margin Compression</p>
                                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-red-500/10 rounded-full blur-xl"></div>
                            </div>
                         </div>
                    </div>
                 </Slide>

                 {/* Slide 6: SWOT Analysis */}
                 <Slide title="Strategic SWOT Analysis" isActive={currentSlide === 5} mode={mode}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                        {/* Strengths */}
                        <div className="bg-emerald-900/10 border border-emerald-500/30 p-6 rounded-xl relative overflow-hidden print:border-slate-300 print:bg-white">
                            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-emerald-500/20 rounded-lg print:bg-slate-100">
                                    <ArrowTrendingUpIcon className="h-6 w-6 text-emerald-400 print:text-black" />
                                </div>
                                <h3 className="text-xl font-bold text-white print:text-black">Strengths</h3>
                            </div>
                            <ul className="space-y-3">
                                {swot.strengths.map((item, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-300 print:text-slate-700">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Weaknesses */}
                        <div className="bg-amber-900/10 border border-amber-500/30 p-6 rounded-xl relative overflow-hidden print:border-slate-300 print:bg-white">
                            <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-amber-500/20 rounded-lg print:bg-slate-100">
                                    <ExclamationTriangleIcon className="h-6 w-6 text-amber-400 print:text-black" />
                                </div>
                                <h3 className="text-xl font-bold text-white print:text-black">Weaknesses</h3>
                            </div>
                            <ul className="space-y-3">
                                {swot.weaknesses.map((item, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-300 print:text-slate-700">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"></span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Opportunities */}
                        <div className="bg-sky-900/10 border border-sky-500/30 p-6 rounded-xl relative overflow-hidden print:border-slate-300 print:bg-white">
                            <div className="absolute top-0 left-0 w-1 h-full bg-sky-500"></div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-sky-500/20 rounded-lg print:bg-slate-100">
                                    <SparklesIcon className="h-6 w-6 text-sky-400 print:text-black" />
                                </div>
                                <h3 className="text-xl font-bold text-white print:text-black">Opportunities</h3>
                            </div>
                            <ul className="space-y-3">
                                {swot.opportunities.map((item, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-300 print:text-slate-700">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-500 flex-shrink-0"></span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Threats */}
                        <div className="bg-red-900/10 border border-red-500/30 p-6 rounded-xl relative overflow-hidden print:border-slate-300 print:bg-white">
                            <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-red-500/20 rounded-lg print:bg-slate-100">
                                    <VariableIcon className="h-6 w-6 text-red-400 print:text-black" />
                                </div>
                                <h3 className="text-xl font-bold text-white print:text-black">Threats</h3>
                            </div>
                            <ul className="space-y-3">
                                {swot.threats.map((item, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-300 print:text-slate-700">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0"></span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                 </Slide>

            </div>

            {/* Floating Navigation Controls (Slide Mode Only) */}
            {mode === 'slide' && !isFullscreen && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-slate-900/90 border border-slate-700 p-3 rounded-full shadow-2xl z-50 backdrop-blur-sm print:hidden">
                    <button 
                        onClick={prevSlide} 
                        disabled={currentSlide === 0}
                        className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors group"
                        aria-label="Previous Slide"
                    >
                        <ChevronDownIcon className="h-6 w-6 rotate-90 group-hover:-translate-x-1 transition-transform" />
                    </button>
                    
                    <div className="flex gap-2 px-2">
                        {Array.from({ length: totalSlides }).map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentSlide(idx)}
                                className={`w-3 h-3 rounded-full transition-all ${idx === currentSlide ? 'bg-sky-500 scale-125' : 'bg-slate-600 hover:bg-slate-500'}`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>

                    <button 
                        onClick={nextSlide} 
                        disabled={currentSlide === totalSlides - 1}
                        className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors group"
                        aria-label="Next Slide"
                    >
                         <ChevronDownIcon className="h-6 w-6 -rotate-90 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default PresentationDisplay;
