
export const calculateMean = (data: number[]): number => {
  if (data.length === 0) return 0;
  return data.reduce((a, b) => a + b, 0) / data.length;
};

export const calculateMedian = (data: number[]): number => {
    if (data.length === 0) return 0;
    const sorted = [...data].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export const calculateMode = (data: number[]): number[] => {
    if (data.length === 0) return [];
    const frequency: Record<string, number> = {};
    // We round to 2 decimals to find meaningful modes in continuous financial data
    data.forEach(val => {
        const key = val.toFixed(2);
        frequency[key] = (frequency[key] || 0) + 1;
    });
    
    let maxFreq = 0;
    let modes: number[] = [];
    
    for (const key in frequency) {
        if (frequency[key] > maxFreq) {
            maxFreq = frequency[key];
            modes = [parseFloat(key)];
        } else if (frequency[key] === maxFreq) {
            modes.push(parseFloat(key));
        }
    }
    
    // If all values are unique (freq=1), we consider it "No Mode" for this context
    if (maxFreq === 1 && data.length > 1) return []; 
    return modes;
};

export const calculateVariance = (data: number[], isSample: boolean = true): number => {
    if (data.length < 2) return 0;
    const mean = calculateMean(data);
    const sumSquaredDiff = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0);
    return sumSquaredDiff / (data.length - (isSample ? 1 : 0));
};

export const calculateStdDev = (data: number[], isSample: boolean = true): number => {
    return Math.sqrt(calculateVariance(data, isSample));
};

export const calculateCovariance = (dataX: number[], dataY: number[], isSample: boolean = true): number => {
    if (dataX.length !== dataY.length || dataX.length < 2) return 0;
    const meanX = calculateMean(dataX);
    const meanY = calculateMean(dataY);
    let sum = 0;
    for (let i = 0; i < dataX.length; i++) {
        sum += (dataX[i] - meanX) * (dataY[i] - meanY);
    }
    return sum / (dataX.length - (isSample ? 1 : 0));
};

export const calculateCorrelation = (dataX: number[], dataY: number[]): number => {
    const cov = calculateCovariance(dataX, dataY, true);
    const stdX = calculateStdDev(dataX, true);
    const stdY = calculateStdDev(dataY, true);
    if (stdX === 0 || stdY === 0) return 0;
    return cov / (stdX * stdY);
};

export const calculateRegression = (dataX: number[], dataY: number[]) => {
    // Simple Linear Regression: y = mx + c (or y = beta*x + alpha)
    // Slope (Beta) = Cov(x,y) / Var(x)
    const cov = calculateCovariance(dataX, dataY, true);
    const varX = calculateVariance(dataX, true);
    
    const slope = varX !== 0 ? cov / varX : 0;
    const meanX = calculateMean(dataX);
    const meanY = calculateMean(dataY);
    const intercept = meanY - (slope * meanX);
    
    const correlation = calculateCorrelation(dataX, dataY);
    const rSquared = Math.pow(correlation, 2);

    return { slope, intercept, rSquared, correlation, covariance: cov };
};
