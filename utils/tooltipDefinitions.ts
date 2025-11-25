
export const metricDefinitions: { [key: string]: string } = {
  // Income Statement
  revenue: "Total income generated from the sale of goods or services, before any costs or expenses are deducted.",
  cogs: "Cost of Goods Sold: The direct costs attributable to the production of the goods sold by a company. Includes material and direct labor costs.",
  sga: "Selling, General & Administrative Expenses: All non-production expenses incurred by a company. Includes salaries, advertising, and rent.",
  ebitda: "Earnings Before Interest, Taxes, Depreciation, and Amortization: A measure of a company's overall financial performance, used as an alternative to net income.",
  depreciation: "An accounting method of allocating the cost of a tangible asset over its useful life. It is a non-cash expense.",
  ebit: "Earnings Before Interest and Taxes: An indicator of a company's profitability, calculated as revenue minus expenses, excluding tax and interest.",
  interestExpense: "The cost incurred by an entity for borrowed funds. It is a non-operating expense shown on the income statement.",
  taxes: "The amount of tax a company is obligated to pay to a government authority, typically based on its taxable income.",
  netIncome: "A company's total earnings (or profit). Net income is calculated by subtracting total expenses from total revenues.",
  nopat: "Net Operating Profit After Tax (NOPAT): A company's potential cash earnings if its capitalization were unleveraged (i.e., it had no debt). Calculated as Net Income + Interest Expense * (1 - Tax Rate).",

  // Balance Sheet
  cash: "The most liquid asset, representing currency or currency equivalents that a company holds.",
  accountsReceivable: "The balance of money due to a firm for goods or services delivered or used but not yet paid for by customers.",
  inventory: "The raw materials, work-in-process goods, and completely finished goods that are considered to be the portion of a business's assets that are ready or will be ready for sale.",
  ppe: "Property, Plant, and Equipment: Long-term, tangible assets used in the operations of a business.",
  totalAssets: "The sum of all current and non-current assets owned by a company.",
  accountsPayable: "The amount of money a company owes to its creditors (suppliers, etc.) in return for goods and/or services they have delivered.",
  longTermDebt: "Loans and other financial obligations lasting over one year.",
  totalLiabilities: "The combined debts and obligations that a company owes to outside parties.",
  commonStock: "A security that represents ownership in a corporation. Holders of common stock exercise control by electing a board of directors and voting on corporate policy.",
  retainedEarnings: "The portion of a company's net income that is not paid out as dividends, but rather retained by the company to be reinvested in its core business or to pay debt.",
  totalEquity: "Represents the amount of money that would be returned to a company's shareholders if all of the assets were liquidated and all of the company's debt was paid off.",
  totalLiabilitiesAndEquity: "The sum of a company's liabilities and shareholders' equity. By accounting principles, this must equal Total Assets.",

  // Cash Flow
  capex: "Capital Expenditures: Funds used by a company to acquire, upgrade, and maintain physical assets such as property, plants, buildings, technology, or equipment.",
  freeCashFlow: "Free Cash Flow (FCF): The cash a company produces through its operations, less the cost of expenditures on assets. FCF is the cash left over after a company pays for its operating expenses and capital expenditures.",

  // Ratios
  // Liquidity
  currentRatio: "Current Ratio: A liquidity ratio that measures a company's ability to pay short-term obligations or those due within one year. (Current Assets / Current Liabilities)",
  quickRatio: "(Current Assets - Inventory) / Current Liabilities. Also known as the Acid-Test Ratio, it measures a company's ability to meet its short-term obligations with its most liquid assets.",
  // Asset Utilization
  assetTurnover: "Revenue / Average Total Assets. This ratio measures the efficiency of a company's use of its assets in generating sales revenue.",
  inventoryTurnover: "Cost of Goods Sold / Average Inventory. This ratio shows how many times a company has sold and replaced inventory during a given period.",
  receivablesTurnover: "Revenue / Average Accounts Receivable. This ratio quantifies a firm's effectiveness in collecting its receivables or money owed by clients.",
  daysSalesOutstandingDSO: "Days Sales Outstanding (DSO): The average number of days that it takes a company to collect payment for a sale. (365 / Receivables Turnover)",
  daysInventoryOutstandingDIO: "Days Inventory Outstanding (DIO): The average number of days a company holds inventory before selling it. (365 / Inventory Turnover)",
  daysPayablesOutstandingDPO: "Days Payables Outstanding (DPO): The average number of days it takes a company to pay its suppliers. (365 / Payables Turnover)",
  cashConversionCycleCCC: "Cash Conversion Cycle (CCC): The length of time, in days, that it takes for a company to convert its investments in inventory and other resources into cash flows from sales. (DSO + DIO - DPO)",
  // Profitability
  grossProfitMargin: "(Revenue - COGS) / Revenue. This profitability ratio shows the proportion of money left over from revenues after accounting for the cost of goods sold.",
  ebitdaMargin: "EBITDA / Revenue. Measures a company's operating profitability as a percentage of its total revenue.",
  operatingProfitMargin: "EBIT / Revenue. This ratio indicates how much profit a company makes from its core business operations, before interest and taxes.",
  netProfitMargin: "Net Profit Margin: The percentage of revenue left after all expenses, including taxes and interest, have been deducted. (Net Income / Revenue)",
  returnOnAssetsROA: "Return on Assets (ROA): Net Income / Average Total Assets. An indicator of how profitable a company is relative to its total assets.",
  returnOnEquityROE: "Return on Equity (ROE): A measure of financial performance calculated by dividing net income by shareholders' equity. It shows how effectively management is using a company’s assets to create profits.",
  // Debt
  debtToEquity: "Debt-to-Equity Ratio: A financial ratio indicating the relative proportion of shareholders' equity and debt used to finance a company's assets.",
  debtToAssets: "Total Debt / Total Assets. This ratio measures the extent of a company's leverage by showing what proportion of its assets are financed through debt.",
  debtToEbitda: "Total Debt / EBITDA. Measures a company's ability to pay off its incurred debt. A high ratio can indicate an over-leveraged company.",
  interestCoverageRatio: "EBIT / Interest Expense. This ratio is used to determine how easily a company can pay its interest expenses on outstanding debt.",
  // Valuation
  priceToEarningsPE: "Share Price / Earnings Per Share (EPS). A valuation ratio that compares a company's share price to its earnings per share. A high P/E could mean that a stock's price is high relative to earnings and possibly overvalued.",
  evToEbitda: "Enterprise Value / EBITDA. A valuation multiple that measures a company's value, including debt and liabilities, against its earnings. It's often used to compare companies across the same industry.",
  
  // CAPM / Risk
  wacc: "Weighted Average Cost of Capital (WACC): The average rate of return a company is expected to pay to its security holders (equity and debt) to finance its assets.",
  costOfEquity: "Cost of Equity (Ke): The return required by equity investors. Calculated via CAPM: Risk-Free Rate + Beta * Market Risk Premium.",
  beta: "Levered Beta (β): A measure of a stock's volatility in relation to the overall market. A beta > 1 indicates higher volatility/risk than the market.",
  unleveredBeta: "Unlevered Beta (Asset Beta): Measures the risk of the business operations without the impact of financial leverage (debt). Useful for comparing companies with different capital structures.",
  marketRiskPremium: "Market Risk Premium (Rm - Rf): The excess return that investing in the stock market provides over a risk-free rate.",
  riskFreeRate: "Risk-Free Rate (Rf): The theoretical rate of return of an investment with zero risk, typically based on 10-year Treasury bonds.",
  companyRiskPremium: "Company Risk Premium: The additional return above the risk-free rate required to hold this specific risky asset. Calculated as Beta * Market Risk Premium.",

  // Debt Schedule
  beginningBalance: "The outstanding debt balance at the start of the period.",
  endingBalance: "The outstanding debt balance at the end of the period, after all payments.",
  annualPrincipalRepayment: "The fixed amount of principal paid down each year to reduce the long-term debt balance.",

  // CVP Analysis
  contributionMargin: "Contribution Margin: The revenue remaining to cover fixed costs after variable costs have been paid. (Revenue - Variable Costs)",
  contributionMarginRatio: "Contribution Margin Ratio: The percentage of each sales dollar that remains to cover fixed costs and generate a profit. (Contribution Margin / Revenue)",
  breakEvenSales: "Break-Even Sales: The level of sales at which total revenues equal total costs, resulting in zero profit.",
  marginOfSafety: "Margin of Safety: The difference between actual or expected sales and sales at the break-even point. It indicates how much sales can decline before the company incurs a loss.",
  degreeOfOperatingLeverage: "Degree of Operating Leverage (DOL): A measure of how a company's operating income changes in response to a change in sales. A higher DOL implies higher risk and higher potential return. (Contribution Margin / EBIT)",
  variableCosts: "Costs that change in proportion to the good or service that a business produces (e.g., raw materials).",
  fixedCosts: "Business costs, such as rent, that are constant whatever the quantity of goods or services produced.",
  
  // Dividend Policy & AFN
  dividendPayoutRatio: "The percentage of net income distributed to shareholders as dividends.",
  dividends: "A distribution of corporate profits to eligible shareholders.",
  retainedEarningsSchedule: "A schedule detailing changes in retained earnings over a period, including net income additions and dividend deductions.",
  sustainableGrowthRate: "Sustainable Growth Rate (SGR): The maximum growth rate a company can sustain without increasing its financial leverage or issuing new equity. (ROE x Retention Ratio)",
  internalGrowthRate: "Internal Growth Rate (IGR): The maximum growth rate a company can achieve without obtaining any external financing, using only retained earnings. (ROA x Retention Ratio)",
  afn: "Additional Funds Needed (AFN): The amount of extra capital a company needs to secure to fund its projected growth.",

  // Portfolio Analysis
  correlationCoefficient: "A statistical measure from -1.0 to +1.0 that indicates how strongly two assets move in relation to each other. Low or negative correlation reduces portfolio risk.",
  diversificationBenefit: "The reduction in portfolio risk (Standard Deviation) achieved by combining assets with correlations less than 1.0. It is the difference between the Weighted Average Standard Deviation and the actual Portfolio Standard Deviation."
};
