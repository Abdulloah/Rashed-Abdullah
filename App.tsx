
import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import FinancialDataTable from './components/FinancialDataTable';
import GettingStarted from './components/GettingStarted';
import ErrorDisplay from './components/ErrorDisplay';
import RatioAnalysisDisplay from './components/RatioAnalysisDisplay';
import WorkingCapitalDisplay from './components/WorkingCapitalDisplay';
import CvpAnalysisDisplay from './components/CvpAnalysisDisplay';
import VarianceAnalysisDisplay from './components/VarianceAnalysisDisplay';
import ScenarioAnalysisDisplay from './components/ScenarioAnalysisDisplay';
import SensitivityAnalysisDisplay from './components/SensitivityAnalysisDisplay';
import StatisticalAnalysisDisplay from './components/StatisticalAnalysisDisplay';
import DebtScheduleDisplay from './components/DebtScheduleDisplay';
import CommonSizeAnalysisDisplay from './components/CommonSizeAnalysisDisplay';
import TimeSeriesAnalysisDisplay from './components/TimeSeriesAnalysisDisplay';
import AfnAnalysisDisplay from './components/AfnAnalysisDisplay';
import PortfolioAnalysisDisplay from './components/PortfolioAnalysisDisplay';
import PriceVolumeMixAnalysisDisplay from './components/PriceVolumeMixAnalysisDisplay';
import DecisionTreeDisplay from './components/DecisionTreeDisplay';
import PresentationDisplay from './components/PresentationDisplay';
import AuditLogDisplay from './components/AuditLogDisplay';
import FCFReconciliationDisplay from './components/FCFReconciliationDisplay';
import InfographicDisplay from './components/InfographicDisplay';
import GlobalSearch from './components/GlobalSearch';
import HelpModal from './components/HelpModal';

import { 
    HistoricalData, Assumptions, IndustryBenchmarks, ActualsData, Scenarios, PortfolioState, 
    PvmState, DecisionTreeState, AuditLogEntry 
} from './types';

import { 
    projectFinancials, calculateRatios, calculateCvpAnalysis, 
    runScenarioAnalysis, runSensitivityAnalysis, calculateDupontAnalysis, 
    calculateWorkingCapitalAnalysis, calculateAfn 
} from './utils/financialCalculations';

import { getFinancialAnalysis } from './services/geminiService';
import { exportToExcel, importFromJson, importFromExcel, importFromCsv } from './utils/excelUtils';
import { SpinnerIcon, SparklesIcon, UploadIcon, DownloadIcon, ArrowTrendingUpIcon, ChartPieIcon, BanknotesIcon, SaveExitIcon, FolderOpenIcon, QuestionMarkCircleIcon } from './components/icons/Icons';

const initialHistoricalData: HistoricalData = {
    incomeStatement: {
        revenue: [1000000, 1100000, 1250000],
        cogs: [600000, 650000, 720000],
        sga: [200000, 210000, 230000],
        depreciation: [50000, 55000, 60000],
        interestExpense: [20000, 18000, 15000]
    },
    balanceSheet: {
        cash: [50000, 60000, 75000],
        accountsReceivable: [80000, 85000, 95000],
        inventory: [100000, 110000, 120000],
        ppe: [400000, 420000, 450000],
        accountsPayable: [60000, 65000, 70000],
        longTermDebt: [200000, 180000, 150000],
        commonStock: [100000, 100000, 100000],
        retainedEarnings: [270000, 330000, 420000]
    },
    cashFlow: {
        capex: [40000, 45000, 50000]
    }
};

const initialAssumptions: Assumptions = {
    revenueGrowth: 0.10,
    cogsPercentage: 0.58,
    sgaPercentage: 0.18,
    taxRate: 0.25,
    wacc: 0.151,
    terminalGrowthRate: 0.03,
    sharesOutstanding: 1000000,
    variableCogsPercentage: 0.80,
    variableSgaPercentage: 0.40,
    beta: 1.2,
    riskFreeRate: 0.035,
    marketRiskPremium: 0.055,
    costOfEquity: 0.101,
    costOfDebt: 0.05,
    weightOfDebt: 0.30,
    dividendPayoutRatio: 0.20,
    annualPrincipalRepayment: 20000
};

const initialScenarios: Scenarios = {
    upside: { revenueGrowth: 0.05, cogsPercentage: -0.02 },
    downside: { revenueGrowth: -0.05, cogsPercentage: 0.02 }
};

const initialBenchmarks: IndustryBenchmarks = {
    grossProfitMargin: 0.45,
    netProfitMargin: 0.15,
    returnOnEquityROE: 0.18,
    debtToEquity: 0.8,
    priceToEarningsPE: 15.0,
    evToEbitda: 10.0
};

const initialPortfolioState: PortfolioState = {
    numAssets: 2,
    assets: [
        { id: '1', name: 'Asset A', weight: 0.6, expectedReturn: 0.08, stdDev: 0.12 },
        { id: '2', name: 'Asset B', weight: 0.4, expectedReturn: 0.12, stdDev: 0.20 }
    ],
    correlations: { '1-2': 0.3 }
};

const initialPvmState: PvmState = {
    products: [
        { id: '1', name: 'Product A', budgetPrice: 100, budgetVolume: 5000, actualPrice: 105, actualVolume: 4800 },
        { id: '2', name: 'Product B', budgetPrice: 50, budgetVolume: 10000, actualPrice: 48, actualVolume: 11000 }
    ]
};

const initialDecisionTreeState: DecisionTreeState = {
    options: [
        { id: '1', name: 'Option A (Aggressive)', cost: 100000, probSuccess: 0.6, payoffSuccess: 500000, payoffFailure: -50000 },
        { id: '2', name: 'Option B (Conservative)', cost: 50000, probSuccess: 0.8, payoffSuccess: 200000, payoffFailure: 20000 }
    ]
};

const App: React.FC = () => {
    const [activeView, setActiveView] = useState<string>('dashboard');
    const [historicalData, setHistoricalData] = useState<HistoricalData>(initialHistoricalData);
    const [assumptions, setAssumptions] = useState<Assumptions>(initialAssumptions);
    const [scenarios, setScenarios] = useState<Scenarios>(initialScenarios);
    const [actuals, setActuals] = useState<ActualsData>({});
    const [portfolioState, setPortfolioState] = useState<PortfolioState>(initialPortfolioState);
    const [pvmState, setPvmState] = useState<PvmState>(initialPvmState);
    const [decisionTreeState, setDecisionTreeState] = useState<DecisionTreeState>(initialDecisionTreeState);
    const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
    const [aiAnalysis, setAiAnalysis] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<{ title: string; message: string } | null>(null);
    const [hasSavedSession, setHasSavedSession] = useState(false);
    const [showHelp, setShowHelp] = useState(false);

    // Check for saved session on mount
    useEffect(() => {
        setHasSavedSession(!!localStorage.getItem('gemini_financial_session'));
    }, []);

    // Auto-generate assumptions from Historical Data
    useEffect(() => {
        const { incomeStatement, balanceSheet } = historicalData;
        
        // Helper to safely calculate averages
        const safeAvg = (numerators: number[], denominators: number[]) => {
            if (denominators.length === 0) return 0;
            const sum = numerators.reduce((acc, val, i) => {
                return acc + (denominators[i] !== 0 ? val / denominators[i] : 0);
            }, 0);
            return sum / denominators.length;
        };

        // 1. Revenue Growth (CAGR based on available years)
        const revs = incomeStatement.revenue;
        const startRev = revs[0];
        const endRev = revs[revs.length - 1];
        const years = revs.length - 1;
        const revenueGrowth = (startRev > 0 && years > 0) ? Math.pow(endRev / startRev, 1 / years) - 1 : 0;

        // 2. Margins
        const cogsPercentage = safeAvg(incomeStatement.cogs, revs);
        const sgaPercentage = safeAvg(incomeStatement.sga, revs);

        // 3. Debt Drivers (Using latest year Y-1)
        const lastDebt = balanceSheet.longTermDebt[balanceSheet.longTermDebt.length - 1];
        const lastInterest = incomeStatement.interestExpense[incomeStatement.interestExpense.length - 1];
        const lastEquity = balanceSheet.commonStock[balanceSheet.commonStock.length - 1] + balanceSheet.retainedEarnings[balanceSheet.retainedEarnings.length - 1];
        
        const costOfDebt = lastDebt > 0 ? lastInterest / lastDebt : 0.05;
        const totalCapital = lastDebt + lastEquity;
        const weightOfDebt = totalCapital > 0 ? lastDebt / totalCapital : 0;

        setAssumptions(prev => {
            // Recalculate WACC with new drivers but keeping static Cost of Equity params
            const wacc = (weightOfDebt * costOfDebt * (1 - prev.taxRate)) + 
                         ((1 - weightOfDebt) * prev.costOfEquity);

            return {
                ...prev,
                revenueGrowth: parseFloat(revenueGrowth.toFixed(4)),
                cogsPercentage: parseFloat(cogsPercentage.toFixed(4)),
                sgaPercentage: parseFloat(sgaPercentage.toFixed(4)),
                costOfDebt: parseFloat(costOfDebt.toFixed(4)),
                weightOfDebt: parseFloat(weightOfDebt.toFixed(4)),
                wacc: parseFloat(wacc.toFixed(4))
            };
        });

    }, [historicalData]);

    const projections = useMemo(() => projectFinancials(historicalData, assumptions), [historicalData, assumptions]);
    const ratios = useMemo(() => calculateRatios(historicalData, projections, assumptions), [historicalData, projections, assumptions]);
    const cvpAnalysis = useMemo(() => calculateCvpAnalysis(projections, assumptions), [projections, assumptions]);
    const scenarioAnalysis = useMemo(() => runScenarioAnalysis({ historicalData, assumptions, scenarios }), [historicalData, assumptions, scenarios]);
    const sensitivityAnalysis = useMemo(() => runSensitivityAnalysis({ historicalData, assumptions }), [historicalData, assumptions]);
    const dupontAnalysis = useMemo(() => calculateDupontAnalysis(projections, historicalData), [projections, historicalData]);
    const workingCapitalAnalysis = useMemo(() => calculateWorkingCapitalAnalysis(historicalData, projections), [historicalData, projections]);
    const afnAnalysis = useMemo(() => calculateAfn(historicalData, projections), [historicalData, projections]);

    // Clear AI Analysis when inputs change
    useEffect(() => {
        setAiAnalysis('');
    }, [historicalData, assumptions, scenarios]);

    const handleHistoricalChange = (metric: string, index: number, value: number) => {
        // Find old value for audit log - checking all 3 potential locations
        const oldValue = (historicalData.incomeStatement as any)[metric]?.[index] || 
                         (historicalData.balanceSheet as any)[metric]?.[index] || 
                         (historicalData.cashFlow as any)[metric]?.[index];

        setHistoricalData(prev => {
            const newData = { ...prev };
            // Need to clone the specific array to avoid mutation
            if ((newData.incomeStatement as any)[metric]) {
                newData.incomeStatement = { ...prev.incomeStatement, [metric]: [...(prev.incomeStatement as any)[metric]] };
                (newData.incomeStatement as any)[metric][index] = value;
            }
            else if ((newData.balanceSheet as any)[metric]) {
                newData.balanceSheet = { ...prev.balanceSheet, [metric]: [...(prev.balanceSheet as any)[metric]] };
                (newData.balanceSheet as any)[metric][index] = value;
            }
            else if ((newData.cashFlow as any)[metric]) {
                newData.cashFlow = { ...prev.cashFlow, [metric]: [...(prev.cashFlow as any)[metric]] };
                (newData.cashFlow as any)[metric][index] = value;
            }

            return newData;
        });
        
        setAuditLog(prev => [{
            timestamp: new Date().toISOString(),
            category: 'Historical Data',
            metric: `${metric} (Y-${3-index})`,
            oldValue: oldValue || 0,
            newValue: value
        }, ...prev]);
    };

    const handleAssumptionChange = (key: keyof Assumptions, value: number) => {
        const oldValue = assumptions[key];
        
        setAssumptions(prev => {
            const newAssumptions = { ...prev, [key]: value };

            // 1. Auto-calculate Cost of Equity (CAPM) if inputs change
            if (['beta', 'riskFreeRate', 'marketRiskPremium'].includes(key)) {
                newAssumptions.costOfEquity = newAssumptions.riskFreeRate + (newAssumptions.beta * newAssumptions.marketRiskPremium);
            }

            // 2. Auto-calculate WACC
            // Simplified Formula as requested: WACC = Cost of Debt + Cost of Equity
            if (['beta', 'riskFreeRate', 'marketRiskPremium', 'costOfEquity', 'costOfDebt'].includes(key)) {
                 const Ke = newAssumptions.costOfEquity;
                 const Kd = newAssumptions.costOfDebt;
                 newAssumptions.wacc = Kd + Ke;
            }

            return newAssumptions;
        });

        setAuditLog(prev => [{
            timestamp: new Date().toISOString(),
            category: 'Assumption',
            metric: key,
            oldValue: oldValue,
            newValue: value
        }, ...prev]);
    };

    const handleAiInterpretation = async () => {
        setLoading(true);
        setError(null);
        try {
            const analysis = await getFinancialAnalysis({ historicalData, assumptions, projections, ratios, industryBenchmarks: initialBenchmarks });
            setAiAnalysis(analysis);
        } catch (err) {
            setError({ title: "AI Error", message: "Failed to generate insights. Check API Key." });
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            let data;
            if (file.name.endsWith('.json')) {
                data = await importFromJson(file);
            } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                data = await importFromExcel(file);
            } else if (file.name.endsWith('.csv')) {
                data = await importFromCsv(file);
            }

            if (data) {
                if (data.historicalData) setHistoricalData(data.historicalData);
                if (data.scenarios) setScenarios(data.scenarios);
            }
        } catch (err) {
            setError({ title: "Import Error", message: "Failed to import data. Check file format." });
        }
    };

    const handleExport = () => {
        const exportData = {
            historicalData, assumptions, projections, ratios, cvpAnalysis,
            workingCapitalAnalysis, scenarios, scenarioAnalysis, portfolioState
        };
        exportToExcel(exportData);
    };

    const handleSaveAndExit = () => {
        const sessionData = {
            historicalData,
            assumptions,
            scenarios,
            actuals,
            portfolioState,
            pvmState,
            decisionTreeState,
            auditLog,
            date: new Date().toISOString()
        };
        localStorage.setItem('gemini_financial_session', JSON.stringify(sessionData));
        setHasSavedSession(true);

        // Reset to defaults to simulate "Exit"
        setHistoricalData(initialHistoricalData);
        setAssumptions(initialAssumptions);
        setScenarios(initialScenarios);
        setActuals({});
        setPortfolioState(initialPortfolioState);
        setPvmState(initialPvmState);
        setDecisionTreeState(initialDecisionTreeState);
        setAuditLog([]);
        setAiAnalysis('');
        
        setActiveView('dashboard');
        alert("Session saved securely to browser storage. State has been reset.");
    };

    const handleResume = () => {
        const saved = localStorage.getItem('gemini_financial_session');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (data.historicalData) setHistoricalData(data.historicalData);
                if (data.assumptions) setAssumptions(data.assumptions);
                if (data.scenarios) setScenarios(data.scenarios);
                if (data.actuals) setActuals(data.actuals);
                if (data.portfolioState) setPortfolioState(data.portfolioState);
                if (data.pvmState) setPvmState(data.pvmState);
                if (data.decisionTreeState) setDecisionTreeState(data.decisionTreeState);
                if (data.auditLog) setAuditLog(data.auditLog);
            } catch (e) {
                console.error("Failed to load session", e);
                setError({ title: "Load Error", message: "Could not restore previous session." });
            }
        }
    };

    const renderContent = () => {
        switch (activeView) {
            case 'dashboard':
                return (
                    <div className="space-y-8">
                        <GettingStarted onNavigate={setActiveView} onResume={handleResume} hasSavedSession={hasSavedSession} />
                        
                        {/* Derived Drivers Summary */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex items-center gap-4">
                                <div className="p-3 bg-emerald-500/10 rounded-lg">
                                    <ArrowTrendingUpIcon className="h-6 w-6 text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold">Derived Growth (CAGR)</p>
                                    <p className="text-xl font-bold text-white">{(assumptions.revenueGrowth * 100).toFixed(2)}%</p>
                                </div>
                            </div>
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex items-center gap-4">
                                <div className="p-3 bg-sky-500/10 rounded-lg">
                                    <ChartPieIcon className="h-6 w-6 text-sky-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold">Derived EBITDA Margin</p>
                                    <p className="text-xl font-bold text-white">{((1 - assumptions.cogsPercentage - assumptions.sgaPercentage) * 100).toFixed(1)}%</p>
                                </div>
                            </div>
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex items-center gap-4">
                                <div className="p-3 bg-indigo-500/10 rounded-lg">
                                    <BanknotesIcon className="h-6 w-6 text-indigo-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold">Implied WACC</p>
                                    <p className="text-xl font-bold text-white">{(assumptions.wacc * 100).toFixed(2)}%</p>
                                </div>
                            </div>
                        </div>

                        {projections && (
                             <div className="flex justify-center">
                                <button
                                    onClick={handleAiInterpretation}
                                    disabled={loading}
                                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-8 py-4 rounded-xl shadow-lg shadow-indigo-500/30 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                                >
                                    {loading ? <SpinnerIcon className="h-6 w-6" /> : <SparklesIcon className="h-6 w-6" />}
                                    <span className="font-bold text-lg">{aiAnalysis ? 'Regenerate Analysis' : 'Validate Assumptions & Forecast'}</span>
                                </button>
                             </div>
                        )}
                        
                        {aiAnalysis && (
                            <div className="bg-slate-800/80 p-6 rounded-xl border border-slate-700 shadow-2xl">
                                <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 mb-4 flex items-center gap-2">
                                    <SparklesIcon className="h-6 w-6 text-purple-400" />
                                    AI Executive Summary
                                </h3>
                                <div className="prose prose-invert prose-sm max-w-none text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                                    {aiAnalysis}
                                </div>
                            </div>
                        )}
                        <InfographicDisplay projections={projections} />
                    </div>
                );
            case 'inputs':
                return (
                    <div className="space-y-8">
                         <FinancialDataTable 
                            title="Historical Income Statement" 
                            data={historicalData.incomeStatement} 
                            years={['Y-3', 'Y-2', 'Y-1']} 
                            editable 
                            onDataChange={handleHistoricalChange} 
                        />
                        <FinancialDataTable 
                            title="Historical Balance Sheet" 
                            data={historicalData.balanceSheet} 
                            years={['Y-3', 'Y-2', 'Y-1']} 
                            editable 
                            onDataChange={handleHistoricalChange} 
                        />
                         <FinancialDataTable 
                            title="Historical Cash Flow" 
                            data={historicalData.cashFlow} 
                            years={['Y-3', 'Y-2', 'Y-1']} 
                            editable 
                            onDataChange={handleHistoricalChange} 
                        />
                    </div>
                );
            case 'projections':
                return (
                    <div className="space-y-8">
                        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 mb-4">
                            <div className="flex items-center gap-2 mb-2 text-emerald-400">
                                <SparklesIcon className="h-5 w-5" />
                                <span className="font-semibold text-sm uppercase tracking-wide">Generated Drivers</span>
                            </div>
                            <p className="text-xs text-slate-400">
                                Projections are automatically driven by historical performance. 
                                <span className="ml-2 text-slate-300">
                                    Rev Growth: <span className="font-mono font-bold">{(assumptions.revenueGrowth * 100).toFixed(1)}%</span>, 
                                    COGS: <span className="font-mono font-bold">{(assumptions.cogsPercentage * 100).toFixed(1)}%</span>, 
                                    WACC: <span className="font-mono font-bold">{(assumptions.wacc * 100).toFixed(1)}%</span>
                                </span>
                            </p>
                        </div>
                        <FinancialDataTable title="Projected Income Statement" data={projections.incomeStatement} years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} />
                        <FinancialDataTable title="Projected Balance Sheet" data={projections.balanceSheet} years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} />
                        <FinancialDataTable title="Projected Cash Flow" data={projections.cashFlowStatement} years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} />
                        <FCFReconciliationDisplay projections={projections} assumptions={assumptions} historicalData={historicalData} />
                    </div>
                );
            case 'keyRatios':
                return <RatioAnalysisDisplay ratios={ratios} benchmarks={initialBenchmarks} dupontAnalysis={dupontAnalysis} projections={projections} />;
            case 'cvp':
                return <CvpAnalysisDisplay selectedYear="Y+1" onYearChange={() => {}} cvpAnalysisData={cvpAnalysis} projections={projections} assumptions={assumptions} />;
            case 'workingCapital':
                return <WorkingCapitalDisplay data={workingCapitalAnalysis} projections={projections} assumptions={assumptions} />;
            case 'scenarios':
                return <ScenarioAnalysisDisplay scenarios={scenarios} onScenarioChange={setScenarios} scenarioAnalysis={scenarioAnalysis} />;
            case 'sensitivity':
                return <SensitivityAnalysisDisplay historicalData={historicalData} assumptions={assumptions} sensitivityAnalysis={sensitivityAnalysis} />;
            case 'variance':
                return <VarianceAnalysisDisplay year="Y+1" projectedIncomeStatement={projections.incomeStatement} actuals={actuals['Y+1'] || {}} onActualsChange={(m, v) => setActuals(prev => ({ ...prev, 'Y+1': { ...prev['Y+1'], [m]: v } }))} />;
            case 'portfolio':
                return <PortfolioAnalysisDisplay state={portfolioState} onChange={setPortfolioState} />;
            case 'pvm':
                return <PriceVolumeMixAnalysisDisplay state={pvmState} onChange={setPvmState} />;
            case 'decisionTree':
                return <DecisionTreeDisplay state={decisionTreeState} onChange={setDecisionTreeState} />;
            case 'debtSchedule':
                return <DebtScheduleDisplay projections={projections} historicalData={historicalData} ratios={ratios} />;
            case 'commonSize':
                return <CommonSizeAnalysisDisplay historicalData={historicalData} projections={projections} />;
            case 'timeSeries':
                return <TimeSeriesAnalysisDisplay historicalData={historicalData} projections={projections} />;
            case 'afn':
                return <AfnAnalysisDisplay afnAnalysis={afnAnalysis} onDividendPayoutChange={val => handleAssumptionChange('dividendPayoutRatio', val)} initialDividendPayoutRatio={assumptions.dividendPayoutRatio} />;
            case 'statistics':
                return <StatisticalAnalysisDisplay historicalData={historicalData} projections={projections} />;
            case 'auditing':
                return <AuditLogDisplay auditLog={auditLog} />;
            case 'benchmarking':
                return <RatioAnalysisDisplay ratios={ratios} benchmarks={initialBenchmarks} dupontAnalysis={null} projections={null} />;
            case 'dupont':
                return <RatioAnalysisDisplay ratios={ratios} benchmarks={initialBenchmarks} dupontAnalysis={dupontAnalysis} projections={null} />;
            case 'presentation':
                return <PresentationDisplay projections={projections} historicalData={historicalData} ratios={ratios} assumptions={assumptions} aiAnalysis={aiAnalysis} scenarioAnalysis={scenarioAnalysis} />;
            default:
                return <div className="text-center text-slate-500 mt-10">View not implemented yet.</div>;
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-300 font-sans selection:bg-sky-500/30">
            <div className="max-w-[1600px] mx-auto p-4 lg:p-8">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-sky-500/20">
                                <span className="text-white font-bold text-xl">F</span>
                            </div>
                            Gemini Financial Analyst
                        </h1>
                        <p className="text-slate-400 text-sm mt-1 ml-14">Advanced Modeling & Valuation Platform</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <button
                             onClick={() => setShowHelp(true)}
                             className="text-slate-400 hover:text-sky-400 transition-colors p-2"
                             title="Help & Guide"
                        >
                            <QuestionMarkCircleIcon className="h-6 w-6" />
                        </button>

                        <GlobalSearch onNavigate={setActiveView} />
                        
                        <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-lg border border-slate-700">
                             <label className="p-2 text-slate-400 hover:text-white cursor-pointer transition-colors" title="Import External Data">
                                <UploadIcon className="h-5 w-5" />
                                <input type="file" accept=".xlsx,.xls,.json,.csv" onChange={handleImport} className="hidden" />
                            </label>
                            <div className="w-px h-4 bg-slate-700"></div>
                             <button 
                                onClick={handleResume} 
                                className={`p-2 transition-colors ${hasSavedSession ? 'text-slate-400 hover:text-sky-400' : 'text-slate-700 cursor-not-allowed'}`} 
                                title={hasSavedSession ? "Open Saved File" : "No Saved File Found"}
                                disabled={!hasSavedSession}
                            >
                                <FolderOpenIcon className="h-5 w-5" />
                            </button>
                            <div className="w-px h-4 bg-slate-700"></div>
                             <button onClick={handleExport} className="p-2 text-slate-400 hover:text-emerald-400 transition-colors" title="Export to Excel">
                                <DownloadIcon className="h-5 w-5" />
                            </button>
                            <div className="w-px h-4 bg-slate-700"></div>
                             <button onClick={handleSaveAndExit} className="p-2 text-slate-400 hover:text-sky-400 transition-colors" title="Save Session & Exit">
                                <SaveExitIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </header>

                {error && <ErrorDisplay error={error} onClose={() => setError(null)} />}
                {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <Sidebar activeView={activeView} setActiveView={setActiveView} hasProjections={!!projections} />
                    
                    <main className="lg:col-span-10 bg-slate-800/30 rounded-3xl border border-slate-700/50 p-6 lg:p-8 shadow-xl backdrop-blur-sm min-h-[80vh]">
                        {renderContent()}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default App;
