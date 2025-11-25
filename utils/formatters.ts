
export const formatCamelCase = (key: string): string => {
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
    // General formatting
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
};
