
import React from 'react';
import { XCircleIcon } from './icons/Icons';

interface HelpModalProps {
    onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b border-slate-700 sticky top-0 bg-slate-800">
                    <h2 className="text-xl font-bold text-white">Financial Due Diligence</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <XCircleIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="p-6">
                    <div className="space-y-5">
                        <div>
                            <h3 className="text-base font-bold text-sky-400 mb-1">Insights and analysis</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                Discover hidden patterns, real-time predictive insights, and actionable recommendations.
                            </p>
                        </div>
                        
                        <div>
                            <h3 className="text-base font-bold text-sky-400 mb-1">Commentary and explanations</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                Generate contextual commentary that explains the "why" behind the numbers.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-base font-bold text-sky-400 mb-1">Budget variance analysis</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                Automatically identifies critical variances and explains root causes.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-base font-bold text-sky-400 mb-1">Dashboarding</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                Interactive real-time dashboards with predictive alerts.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-base font-bold text-sky-400 mb-1">Planning and budgeting</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                Forecasting that combines historical data with market intelligence.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-base font-bold text-sky-400 mb-1">Reviewing and validation</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                Automatically detects anomalies and suggests corrections.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-base font-bold text-sky-400 mb-1">Reporting</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                Auto-generated reports, creates narratives and explanations.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HelpModal;
