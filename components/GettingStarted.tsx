
import React from 'react';
import { 
    InformationCircleIcon, 
    CalculatorIcon, 
    PresentationChartLineIcon, 
    ArrowTrendingUpIcon, 
    BanknotesIcon, 
    ChartPieIcon,
    SparklesIcon,
    FolderOpenIcon
} from './icons/Icons';

interface GettingStartedProps {
    onNavigate: (view: string) => void;
    onResume?: () => void;
    hasSavedSession?: boolean;
}

const GettingStarted: React.FC<GettingStartedProps> = ({ onNavigate, onResume, hasSavedSession }) => {
    const capabilities = [
        { icon: CalculatorIcon, title: "Financial Modeling", desc: "Build robust 3-statement financial models.", view: 'projections' },
        { icon: PresentationChartLineIcon, title: "Reporting & Analysis", desc: "Visualize key performance indicators.", view: 'keyRatios' },
        { icon: ArrowTrendingUpIcon, title: "Budgeting & Forecasting", desc: "Create data-driven growth scenarios.", view: 'scenarios' },
        { icon: BanknotesIcon, title: "Investments & Valuations", desc: "Perform DCF and comparable analysis.", view: 'sensitivity' },
        { icon: ChartPieIcon, title: "Private Equity", desc: "Evaluate portfolio risk and return metrics.", view: 'portfolio' },
        { icon: SparklesIcon, title: "AI Insights", desc: "Interpret results with intelligent qualitative analysis.", view: 'dashboard' }
    ];

    return (
        <div className="bg-slate-800/50 p-8 rounded-2xl shadow-lg border border-slate-700 flex flex-col items-center text-center">
            <div className="p-4 bg-sky-500/10 rounded-full mb-6">
                <InformationCircleIcon className="h-12 w-12 text-sky-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Welcome to the Gemini Financial Analyst</h2>
            <p className="text-slate-400 max-w-2xl text-lg mb-10">
                A comprehensive platform for modern financial planning and analysis, powered by AI.
            </p>

            {hasSavedSession && onResume && (
                <button 
                    onClick={onResume}
                    className="mb-10 flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-6 py-3 rounded-xl shadow-lg shadow-emerald-500/20 transition-all transform hover:scale-105 group"
                >
                    <FolderOpenIcon className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                    <span className="font-semibold">Open Saved File</span>
                </button>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4 w-full mb-10">
                {capabilities.map((cap, index) => (
                    <button 
                        key={index} 
                        onClick={() => onNavigate(cap.view)}
                        className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/50 hover:bg-slate-700/50 hover:border-sky-500/30 transition-all group text-left w-full focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-900"
                    >
                        <cap.icon className="h-6 w-6 text-sky-400 mb-3 group-hover:scale-110 transition-transform duration-300" />
                        <h3 className="font-semibold text-white text-sm mb-1">{cap.title}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{cap.desc}</p>
                    </button>
                ))}
            </div>

            <div className="w-full max-w-3xl bg-slate-900/40 rounded-xl border border-slate-700/50 p-6 text-left">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Getting Started Guide</h3>
                <ol className="space-y-4">
                    <li className="flex gap-4">
                        <div className="flex-shrink-0 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center text-sky-400 font-mono font-bold text-xs border border-slate-600">1</div>
                        <div>
                            <h4 className="text-white font-medium text-sm">Input Historical Data</h4>
                            <p className="text-slate-400 text-xs mt-1">Review pre-filled data or import your own financials via the <span className="text-sky-300 cursor-pointer hover:underline" onClick={() => onNavigate('inputs')}>Inputs</span> tab.</p>
                        </div>
                    </li>
                    <li className="flex gap-4">
                        <div className="flex-shrink-0 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center text-sky-400 font-mono font-bold text-xs border border-slate-600">2</div>
                        <div>
                            <h4 className="text-white font-medium text-sm">Define Assumptions</h4>
                            <p className="text-slate-400 text-xs mt-1">Fine-tune growth drivers, margins, and cost of capital in the <span className="text-sky-300 cursor-pointer hover:underline" onClick={() => onNavigate('assumptions')}>Assumptions</span> tab.</p>
                        </div>
                    </li>
                    <li className="flex gap-4">
                        <div className="flex-shrink-0 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center text-sky-400 font-mono font-bold text-xs border border-slate-600">3</div>
                        <div>
                            <h4 className="text-white font-medium text-sm">Generate Insights</h4>
                            <p className="text-slate-400 text-xs mt-1">Navigate through Projections, Ratios, and Valuation models. Use the <span className="text-indigo-400 font-semibold">Interpret Results</span> button for intelligent qualitative analysis.</p>
                        </div>
                    </li>
                </ol>
            </div>
        </div>
    );
};

export default GettingStarted;
