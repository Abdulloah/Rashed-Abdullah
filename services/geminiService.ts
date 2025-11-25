
import { GoogleGenAI } from "@google/genai";
import { Financials } from "../types";

// Helper to format data for the prompt
const formatDataForPrompt = (data: Financials): string => {
  const replacer = (key: string, value: any) =>
    typeof value === 'number' ? parseFloat(value.toFixed(2)) : value;

  // Calculate Free Cash Flow (FCF) approximation for the prompt: CFO + CapEx (assuming CapEx is negative)
  const cfo = data.projections.cashFlowStatement.cashFromOperations;
  const capex = data.projections.cashFlowStatement.capitalExpenditures;
  const fcf = cfo.map((val, i) => val + (capex[i] || 0));

  const dataToFormat = { 
    derivedAssumptions: data.assumptions, 
    projectionsSummary: {
        revenue: data.projections.incomeStatement.revenue,
        ebitda: data.projections.incomeStatement.ebitda,
        netIncome: data.projections.incomeStatement.netIncome,
        cash: data.projections.balanceSheet.cash,
        totalDebt: data.projections.balanceSheet.longTermDebt,
        totalEquity: data.projections.balanceSheet.totalEquity,
        freeCashFlow: fcf
    },
    ratios: data.ratios, 
    industryBenchmarks: data.industryBenchmarks 
  };

  return JSON.stringify(dataToFormat, replacer, 2);
};

const getFinancialAnalysisPrompt = (dataString: string) => `
  You are a senior investment banker or private equity associate reviewing a 5-year financial model.
  The model assumptions (Growth, Margins, WACC) have been **automatically derived** from historical trends. 
  
  Your goal is to provide a strategic executive summary and **validate these auto-generated drivers**.

  Please structure your response into the following 5 distinct sections:

  1.  **Model Validation (Sanity Check):** Review the 'derivedAssumptions'. Is the projected Revenue Growth and Margin profile realistic given the historical context? Flag if the auto-projection seems too aggressive or conservative.
  2.  **Financial Outlook:** Summarize the 5-year trajectory. Comment on the quality of earnings (EBITDA vs. Cash Flow) and return ratios (ROE).
  3.  **Risk Assessment:** Identify key risks to the forecast. What happens if the derived growth rate is not met? (Reference leverage and liquidity).
  4.  **Valuation & Investment Thesis:** Based on the Free Cash Flow (FCF) profile and WACC, does the business look attractive? Mention implied value creation.
  5.  **Capital Structure:** Analyze the debt position. Look at Net Debt/EBITDA and Interest Coverage. Is the company over-leveraged or does it have debt capacity?

  Format using Markdown with clear bold headers and bullet points. Be concise, professional, and data-driven, citing specific numbers from the provided JSON.

  Financial Data:
  \`\`\`json
  ${dataString}
  \`\`\`
`;

export const getFinancialAnalysis = async (financials: Financials): Promise<string> => {
  try {
    // Initialize the client inside the function to ensure process.env.API_KEY is available
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const dataString = formatDataForPrompt(financials);
    const prompt = getFinancialAnalysisPrompt(dataString);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a seasoned Financial Analyst. You focus on validating model assumptions, cash flow, and leverage.",
        temperature: 0.7,
      }
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `Analysis Error: ${error.message}`;
    }
    return "An unexpected error occurred while communicating with the AI service.";
  }
};
