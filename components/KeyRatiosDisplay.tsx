
import React from 'react';
import { Ratios, Projections } from '../types';
import FinancialDataTable from './FinancialDataTable';
import ProjectionsChart from './ValuationChart';

interface KeyRatiosDisplayProps {
    ratios: Ratios;
    projections: Projections | null;
}

const KeyRatiosDisplay: React.FC<KeyRatiosDisplayProps> = ({ ratios, projections }) => {
    return (
        <div className="space-y-8">
            {projections ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FinancialDataTable title="Key Financial Ratios" data={ratios} years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} />
                    <ProjectionsChart netIncomeData={projections.incomeStatement.netIncome} revenueData={projections.incomeStatement.revenue} />
                </div>
            ) : (
                <FinancialDataTable title="Key Financial Ratios" data={ratios} years={['Y+1', 'Y+2', 'Y+3', 'Y+4', 'Y+5']} />
            )}
        </div>
    );
};

export default KeyRatiosDisplay;
