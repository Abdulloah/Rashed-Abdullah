
export type StatementRow = number[];

export interface Statement {
  [key: string]: StatementRow;
}

export interface HistoricalData {
  incomeStatement: {
    revenue: StatementRow;
    cogs: StatementRow;
    sga: StatementRow;
    depreciation: StatementRow;
    interestExpense: StatementRow;
  };
  balanceSheet: {
    cash: StatementRow;
    accountsReceivable: StatementRow;
    inventory: StatementRow;
    ppe: StatementRow;
    accountsPayable: StatementRow;
    longTermDebt: StatementRow;
    commonStock: StatementRow;
    retainedEarnings: StatementRow;
  };
  cashFlow: {
    capex: StatementRow;
  };
}

export interface Assumptions {
  revenueGrowth: number;
  cogsPercentage: number;
  sgaPercentage: number;
  taxRate: number;
  // WACC components retained for general cost of capital analysis, though not used for DCF valuation anymore
  wacc: number;
  terminalGrowthRate: number; 
  sharesOutstanding: number;
  variableCogsPercentage: number;
  variableSgaPercentage: number;
  // CAPM Inputs
  beta: number;
  riskFreeRate: number;
  marketRiskPremium: number;
  costOfEquity: number;
  costOfDebt: number;
  weightOfDebt: number;
  dividendPayoutRatio: number;
  annualPrincipalRepayment: number;
}

export interface Projections {
  incomeStatement: Statement & {
    ebitda: StatementRow;
    interestExpense: StatementRow;
  };
  balanceSheet: Statement;
  cashFlowStatement: Statement;
  retainedEarningsSchedule: Statement;
}

export interface Ratios {
  [key: string]: (number | undefined)[];
}

export interface CvpAnalysis {
    contributionMargin: number[];
    contributionMarginRatio: number[];
    breakEvenSales: number[];
    marginOfSafety: number[];
    degreeOfOperatingLeverage: number[];
    variableCosts: number[];
    fixedCosts: number[];
    [key: string]: number[];
}

export interface WorkingCapitalAnalysis {
    netWorkingCapital: StatementRow;
    daysSalesOutstandingDSO: StatementRow;
    daysInventoryOutstandingDIO: StatementRow;
    daysPayablesOutstandingDPO: StatementRow;
    cashConversionCycleCCC: StatementRow;
}

export interface IndustryBenchmarks {
  grossProfitMargin: number;
  netProfitMargin: number;
  returnOnEquityROE: number;
  debtToEquity: number;
  priceToEarningsPE: number; // Retained as benchmark, though calc might be N/A without price
  evToEbitda: number;
  [key: string]: number;
}

export interface DupontAnalysis {
    netProfitMargin: number[];
    assetTurnover: number[];
    equityMultiplier: number[];
    roe: number[];
}

export interface Asset {
    id: string;
    name: string;
    weight: number;
    expectedReturn: number;
    stdDev: number;
}

export interface PortfolioState {
    numAssets: 2 | 3;
    assets: Asset[];
    correlations: { [key: string]: number };
}

export interface PvmProduct {
    id: string;
    name: string;
    budgetPrice: number;
    budgetVolume: number;
    actualPrice: number;
    actualVolume: number;
}

export interface PvmState {
    products: PvmProduct[];
}

export interface DecisionOption {
    id: string;
    name: string;
    cost: number;
    probSuccess: number; // 0 to 1
    payoffSuccess: number;
    payoffFailure: number;
}

export interface DecisionTreeState {
    options: DecisionOption[];
}

export interface AfnAnalysis {
    requiredIncreaseInAssets: number[];
    increaseInSpontaneousLiabilities: number[];
    increaseInRetainedEarnings: number[];
    afn: number[];
    sustainableGrowthRate: number[];
    internalGrowthRate: number[];
    roe: number[];
    roa: number[];
}

export interface Financials {
  historicalData: HistoricalData;
  assumptions: Assumptions;
  projections: Projections;
  ratios: Ratios;
  industryBenchmarks?: IndustryBenchmarks;
  portfolioState?: PortfolioState;
  pvmState?: PvmState;
}

export interface ActualsStatement {
  [metric: string]: number;
}

export interface ActualsData {
  [year: string]: ActualsStatement;
}

export interface ScenarioModifiers {
    revenueGrowth: number;
    cogsPercentage: number;
    sgaPercentage: number;
    taxRate: number;
    wacc: number;
    terminalGrowthRate: number;
}

export interface Scenarios {
    upside: Partial<ScenarioModifiers>;
    downside: Partial<ScenarioModifiers>;
}

export interface ScenarioOutput {
    scenario: 'Base Case' | 'Upside Case' | 'Downside Case';
    netIncome: number; // Changed from sharePrice to netIncome
}

export interface SensitivityPoint {
    assumption: string;
    impact: number;
    lowValue: number;
    highValue: number;
}

export interface SensitivityAnalysis {
    outputMetric: string;
    baseValue: number;
    results: SensitivityPoint[];
}

export interface AuditLogEntry {
  timestamp: string; // ISO string
  category: string;
  metric: string;
  oldValue: number;
  newValue: number;
}
