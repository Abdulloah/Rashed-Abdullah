
import React from 'react';
import { Statement, Ratios } from '../types';
import Tooltip from './Tooltip';
import { metricDefinitions } from '../utils/tooltipDefinitions';

interface FinancialDataTableProps {
  title: string;
  data: Statement | Ratios | any;
  years: string[];
  className?: string;
  editable?: boolean;
  onDataChange?: (metric: string, valueIndex: number, newValue: number) => void;
  forceFormat?: 'currency' | 'percentage' | 'number' | 'multiple';
  showCAGR?: boolean;
}

const FinancialDataTable: React.FC<FinancialDataTableProps> = ({ title, data, years, className, editable, onDataChange, forceFormat, showCAGR }) => {
  const formatValue = (key: string, value: number) => {
    if (isNaN(value) || value === undefined) return 'N/A';
    
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    let formattedValue: string;

    const keyLower = key.toLowerCase();
    const isPercentage = keyLower.includes('margin') || keyLower.includes('roe') || keyLower.includes('roa') || keyLower.includes('irr') || keyLower.includes('rate');
    const isMultipleX = keyLower.includes('pe') || keyLower.includes('ps') || keyLower.includes('ebitda') || keyLower.includes('moic') || keyLower.includes('multiple') || keyLower.includes('turnover');
    const isDays = keyLower.includes('days') || keyLower.includes('cycle');
    
    if (forceFormat === 'percentage' || (!forceFormat && isPercentage)) {
        formattedValue = `${(absValue * 100).toFixed(1)}%`;
    } else if (forceFormat === 'multiple' || (!forceFormat && isMultipleX)) {
        formattedValue = `${absValue.toFixed(1)}x`;
    } else if (!forceFormat && isDays) {
        formattedValue = `${Math.round(absValue)}`;
    } else if (!forceFormat && Math.abs(value) < 100 && value !== 0) { // For most ratios
        formattedValue = absValue.toFixed(2);
    } else {
        formattedValue = Math.round(absValue).toLocaleString();
    }
    
    return isNegative ? `(${formattedValue})` : formattedValue;
  };
  
  const formatHeader = (key: string) => {
    // Specific overrides for acronyms
    if (key === 'returnOnEquityROE') return 'Return on Equity (ROE)';
    if (key === 'returnOnAssetsROA') return 'Return on Assets (ROA)';
    if (key === 'priceToEarningsPE') return 'Price/Earnings (P/E)';
    if (key === 'priceToSalesPS') return 'Price/Sales (P/S)';
    if (key === 'evToEbitda') return 'EV/EBITDA';
    if (key === 'ebitdaMargin') return 'EBITDA Margin';
    if (key === 'debtToEbitda') return 'Debt/EBITDA';
    if (key === 'daysSalesOutstandingDSO') return 'Days Sales Outstanding (DSO)';
    if (key === 'daysInventoryOutstandingDIO') return 'Days Inventory Outstanding (DIO)';
    if (key === 'daysPayablesOutstandingDPO') return 'Days Payables Outstanding (DPO)';
    if (key === 'cashConversionCycleCCC') return 'Cash Conversion Cycle (CCC)';
    if (key === 'freeCashFlow') return 'Free Cash Flow';
    if (key === 'nopat') return 'NOPAT';
    if (key === 'capex') return 'Capital Expenditures';

    // General formatting for camelCase
    return key
      .replace(/([A-Z])/g, ' $1') // insert a space before all caps
      .replace(/^./, (str) => str.toUpperCase()); // uppercase the first character
  };

  const handleInputChange = (metric: string, index: number, value: string) => {
    if (onDataChange) {
        const numericValue = parseFloat(value);
        // Default to 0 if input is empty or invalid to prevent NaN
        onDataChange(metric, index, isNaN(numericValue) ? 0 : numericValue);
    }
  };

  const calculateRowCAGR = (values: number[]) => {
    if (!values || values.length < 2) return 'N/A';
    const start = values[0];
    const end = values[values.length - 1];
    const years = values.length - 1;
    
    if (start <= 0) return 'N/M'; // Not Meaningful if start is negative/zero
    
    // If end is negative while start was positive (unlikely for financial metrics like Revenue but possible for Net Income), CAGR is undefined in real domain.
    // However, for financial display, if start > 0 and end < 0, we usually show N/M or -100% capped.
    if (end <= 0) return 'N/M';

    const cagr = Math.pow(end / start, 1 / years) - 1;
    return `${(cagr * 100).toFixed(1)}%`;
  };

  return (
    <div className={className}>
      <h3 className="text-lg font-semibold text-sky-300 mb-2">{title}</h3>
      <div className="overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
            <tr>
              <th scope="col" className="px-4 py-3 sticky left-0 bg-slate-700/50">Metric</th>
              {years.map(year => (
                <th key={year} scope="col" className="px-4 py-3 text-right">{year}</th>
              ))}
              {showCAGR && <th scope="col" className="px-4 py-3 text-right border-l border-slate-600 text-emerald-400">CAGR</th>}
            </tr>
          </thead>
          {/* Fix: Use Object.keys to iterate over data to ensure type safety.
              Object.entries was causing a type inference issue where 'values' was 'unknown'.
              Accessing data[key] correctly infers the type as number[]. */}
          <tbody>
            {Object.keys(data).map((key) => (
              <tr key={key} className="border-b border-slate-700 hover:bg-slate-700/30">
                <th scope="row" className="px-4 py-2 font-medium text-slate-200 whitespace-nowrap sticky left-0 bg-slate-800/80 backdrop-blur-sm">
                  <Tooltip text={metricDefinitions[key] || 'No definition available.'}>
                    <span className="cursor-help border-b border-dashed border-slate-500">{formatHeader(key)}</span>
                  </Tooltip>
                </th>
                {data[key].map((value: number, index: number) => (
                  <td key={index} className={`px-4 py-2 text-right font-mono ${!editable && value < 0 ? 'text-red-400' : ''}`}>
                    {editable ? (
                      <input
                        type="number"
                        step="any"
                        value={value}
                        onChange={(e) => handleInputChange(key, index, e.target.value)}
                        className="w-full bg-slate-700 border-slate-600 rounded-md py-1 px-2 text-right focus:ring-sky-500 focus:border-sky-500 text-white font-mono"
                      />
                    ) : (
                      formatValue(key, value)
                    )}
                  </td>
                ))}
                {showCAGR && (
                    <td className="px-4 py-2 text-right font-mono font-semibold text-emerald-400 border-l border-slate-700 bg-slate-800/30">
                        {calculateRowCAGR(data[key])}
                    </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FinancialDataTable;
