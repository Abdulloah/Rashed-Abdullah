
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { SearchIcon } from './icons/Icons';
import { metricDefinitions } from '../utils/tooltipDefinitions';
import { formatCamelCase } from '../utils/formatters';

interface SearchableItem {
    name: string;
    category: 'View' | 'Assumption' | 'Metric';
    view: string;
}

const GlobalSearch: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    const searchableItems = useMemo<SearchableItem[]>(() => {
        const views: SearchableItem[] = [
            { name: 'Dashboard', category: 'View', view: 'dashboard' },
            { name: 'Inputs', category: 'View', view: 'inputs' },
            // Assumptions removed
            { name: 'Auditing', category: 'View', view: 'auditing' },
            { name: 'Portfolio Analysis', category: 'View', view: 'portfolio' },
            { name: 'Price-Volume-Mix Analysis', category: 'View', view: 'pvm' },
            { name: 'Decision Tree Analysis', category: 'View', view: 'decisionTree' },
            { name: 'Sensitivity Analysis', category: 'View', view: 'sensitivity' },
            { name: 'Statistical Analysis', category: 'View', view: 'statistics' },
            { name: 'Time Series Analysis', category: 'View', view: 'timeSeries' },
            { name: 'Common Size Analysis', category: 'View', view: 'commonSize' },
            { name: 'Projections', category: 'View', view: 'projections' },
            { name: 'Debt Schedule', category: 'View', view: 'debtSchedule' },
            { name: 'Key Ratios', category: 'View', view: 'keyRatios' },
            { name: 'Benchmarking', category: 'View', view: 'benchmarking' },
            { name: 'DuPont Analysis', category: 'View', view: 'dupont' },
            { name: 'AFN / EFN Analysis', category: 'View', view: 'afn' },
            { name: 'Working Capital', category: 'View', view: 'workingCapital' },
            { name: 'CVP Analysis', category: 'View', view: 'cvp' },
            { name: 'Variance Analysis', category: 'View', view: 'variance' },
            { name: 'Scenario Manager', category: 'View', view: 'scenarios' },
        ];

        // Removed Assumption category as they are now auto-calculated and not a primary view.
        
        const metricToViewMap: { [key: string]: string } = {
            'revenue': 'inputs', 'cogs': 'inputs', 'sga': 'inputs', 'depreciation': 'inputs',
            'ebitda': 'projections', 'ebit': 'projections', 'netIncome': 'projections',
            'cash': 'inputs', 'accountsReceivable': 'inputs', 'inventory': 'inputs', 'ppe': 'inputs',
            'longTermDebt': 'inputs', 'retainedEarnings': 'inputs',
            'capex': 'inputs', 'freeCashFlow': 'projections',
            'currentRatio': 'keyRatios', 'quickRatio': 'keyRatios',
            'assetTurnover': 'keyRatios', 'inventoryTurnover': 'keyRatios',
            'returnOnEquityROE': 'dupont', 'netProfitMargin': 'dupont', 'equityMultiplier': 'dupont',
            'debtToEquity': 'keyRatios', 'debtToEbitda': 'keyRatios', 'interestCoverageRatio': 'keyRatios',
            'priceToEarningsPE': 'keyRatios', 'evToEbitda': 'keyRatios',
            'contributionMargin': 'cvp', 'breakEvenSales': 'cvp',
            'daysSalesOutstandingDSO': 'workingCapital', 'cashConversionCycleCCC': 'workingCapital',
            'sustainableGrowthRate': 'afn', 'afn': 'afn',
            'correlationCoefficient': 'portfolio', 'diversificationBenefit': 'portfolio',
            'beta': 'inputs' // mapped to inputs conceptually or remove
        };

        // Add stats terms
        const statsTerms: SearchableItem[] = [
            { name: 'Mean', category: 'Metric', view: 'statistics' },
            { name: 'Median', category: 'Metric', view: 'statistics' },
            { name: 'Mode', category: 'Metric', view: 'statistics' },
            { name: 'Standard Deviation', category: 'Metric', view: 'statistics' },
            { name: 'Variance', category: 'Metric', view: 'statistics' },
            { name: 'Covariance', category: 'Metric', view: 'statistics' },
            { name: 'Regression', category: 'Metric', view: 'statistics' },
            { name: 'Correlation', category: 'Metric', view: 'statistics' },
        ];

        const metrics: SearchableItem[] = Object.keys(metricDefinitions)
            .map(key => ({
                name: formatCamelCase(key),
                category: 'Metric',
                view: metricToViewMap[key] || 'keyRatios'
            }));

        return [...views, ...metrics, ...statsTerms];
    }, []);

    const filteredResults = useMemo(() => {
        if (!query) return [];
        const lowerCaseQuery = query.toLowerCase();
        return searchableItems.filter(item =>
            item.name.toLowerCase().includes(lowerCaseQuery)
        );
    }, [query, searchableItems]);

    const groupedResults = useMemo(() => {
        return filteredResults.reduce((acc, item) => {
            if (!acc[item.category]) {
                acc[item.category] = [];
            }
            acc[item.category].push(item);
            return acc;
        }, {} as { [key: string]: SearchableItem[] });
    }, [filteredResults]);

    const handleSelect = (view: string) => {
        onNavigate(view);
        setQuery('');
        setIsOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    return (
        <div className="relative w-full max-w-xs" ref={searchRef}>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-5 w-5 text-slate-400" />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    placeholder="Search metrics, views..."
                    className="w-full bg-slate-700 border-slate-600 rounded-lg py-2 pl-10 pr-4 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-white placeholder-slate-400"
                />
            </div>
            {isOpen && query && (
                <div className="absolute mt-2 w-full bg-slate-800 border border-slate-700 rounded-lg shadow-2xl z-50 max-h-80 overflow-y-auto">
                    {filteredResults.length > 0 ? (
                        Object.keys(groupedResults).map((category) => (
                            <div key={category}>
                                <h3 className="text-xs font-semibold uppercase text-slate-500 px-4 pt-3 pb-1">{category}</h3>
                                <ul>
                                    {groupedResults[category].map((item, index) => (
                                        <li key={`${item.name}-${index}`}>
                                            <button
                                                onClick={() => handleSelect(item.view)}
                                                className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-sky-500/20 hover:text-sky-300"
                                            >
                                                {item.name}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))
                    ) : (
                        <p className="p-4 text-sm text-slate-400">No results found.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;
