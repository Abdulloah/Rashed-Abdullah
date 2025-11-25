
import React from 'react';
import { Projections, HistoricalData, Ratios } from '../types';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Area } from 'recharts';
import FinancialDataTable from './FinancialDataTable';
import { CreditCardIcon, ScaleIcon, BanknotesIcon } from './icons/Icons';

interface DebtScheduleDisplayProps {
    projections: Projections;
    historicalData: HistoricalData;
    ratios: Ratios;
}

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
};

const last = (arr: number[]) => arr[arr.length - 1];

const DebtScheduleDisplay: React.FC<DebtScheduleDisplayProps> = ({ projections, historicalData, ratios }) => {
    
    // Construct Schedule Data for DCF
    // Infer schedule from Balance Sheet changes
    const endingBalances = projections.balanceSheet.longTermDebt;
    const beginningBalances = [];
    const repayments = [];
    const issuances = [];
    const interestExpenses = projections.incomeStatement.interestExpense;

    for (let i = 0; i < endingBalances.length; i++) {
        const end = endingBalances[i];
        const beg = i === 0 ? last(historicalData.balanceSheet.longTermDebt) : endingBalances[i-1];
        
        beginningBalances.push(beg);
        
        // Simple logic: If balance decreased, it's repayment. If increased, issuance.
        if (beg > end) {
            repayments.push(beg - end);
            issuances.push(0);
        } else {
            repayments.push(0);
            issuances.push(end - beg);
        }
    }

    const scheduleData = {
        beginningBalance: beginningBalances,
        plusIssuances: issuances,
        lessRepayment: repayments,
        endingBalance: endingBalances,
        interestExpense: interestExpenses,
        debtToEbitda: ratios.debtToEbitda || [],
        interestCoverageRatio: ratios.interestCoverageRatio || []
    };

    const chartData = interestExpenses.map((interest, i) => ({
        year: `Y+${i+1}`,
        balance: endingBalances[i],
        principal: repayments[i],
        interest: interest
    }));

    // Key Metrics for Card
    const firstYearLeverage = ratios.debtToEbitda?.[0] ?? 0;
    const firstYearCoverage = ratios.interestCoverageRatio?.[0] ?? 0;
    const totalServiceNextYear = chartData[0].principal + chartData[0].interest;

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
                <div className="flex items-center gap-3 mb-6">
                    <CreditCardIcon className="h-8 w-8 text-sky-400" />
                    <div>
                        <h2 className="text-2xl font-semibold text-white">Debt Schedule & Credit Analysis</h2>
                        <p className="text-slate-400 text-sm">Detailed breakdown of debt obligations, repayment profile, and credit health.</p>
                    </div>
                </div>

                {/* Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600">
                        <div className="flex items-center gap-2 mb-2">
                            <ScaleIcon className="h-5 w-5 text-emerald-400" />
                            <h3 className="text-xs font-semibold text-slate-400 uppercase">Net Leverage (Y+1)</h3>
                        </div>
                        <p className="text-2xl font-mono font-bold text-white">{firstYearLeverage.toFixed(2)}x</p>
                        <p className="text-xs text-slate-500 mt-1">Debt / EBITDA</p>
                    </div>

                    <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600">
                        <div className="flex items-center gap-2 mb-2">
                            <BanknotesIcon className="h-5 w-5 text-sky-400" />
                            <h3 className="text-xs font-semibold text-slate-400 uppercase">Interest Coverage (Y+1)</h3>
                        </div>
                        <p className="text-2xl font-mono font-bold text-white">{firstYearCoverage.toFixed(2)}x</p>
                        <p className="text-xs text-slate-500 mt-1">EBIT / Interest Exp.</p>
                    </div>

                     <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600">
                        <div className="flex items-center gap-2 mb-2">
                            <CreditCardIcon className="h-5 w-5 text-amber-400" />
                            <h3 className="text-xs font-semibold text-slate-400 uppercase">Total Debt Service (Y+1)</h3>
                        </div>
                        <p className="text-2xl font-mono font-bold text-white">{formatCurrency(totalServiceNextYear)}</p>
                        <p className="text-xs text-slate-500 mt-1">Principal + Interest</p>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Chart 1: Debt Balance Evolution */}
                    <div className="h-72 w-full">
                        <h4 className="text-sm font-semibold text-slate-300 mb-4 text-center">Debt Balance Evolution</h4>
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                                <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                                <YAxis stroke="#94a3b8" tickFormatter={(val) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val)} />
                                <RechartsTooltip 
                                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
                                    formatter={(val: number) => formatCurrency(val)}
                                />
                                <Legend verticalAlign="top" height={36}/>
                                <Area type="monotone" dataKey="balance" name="Ending Debt Balance" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.2} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Chart 2: Debt Service Profile */}
                    <div className="h-72 w-full">
                        <h4 className="text-sm font-semibold text-slate-300 mb-4 text-center">Debt Service Profile</h4>
                        <ResponsiveContainer width="100%" height="100%">
                             <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
                                <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                                <YAxis stroke="#94a3b8" tickFormatter={(val) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val)} />
                                <RechartsTooltip 
                                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
                                    formatter={(val: number) => formatCurrency(val)}
                                />
                                <Legend verticalAlign="top" height={36}/>
                                <Bar dataKey="interest" name="Interest" stackId="a" fill="#f472b6" />
                                <Bar dataKey="principal" name="Principal Repayment" stackId="a" fill="#34d399" />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Detailed Table */}
            <FinancialDataTable 
                title="Detailed Debt Schedule" 
                data={scheduleData} 
                years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} 
            />
        </div>
    );
};

export default DebtScheduleDisplay;
