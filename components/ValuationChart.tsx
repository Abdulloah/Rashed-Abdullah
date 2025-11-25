
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Line, ComposedChart } from 'recharts';
import Tooltip from './Tooltip';
import { metricDefinitions } from '../utils/tooltipDefinitions';

interface ProjectionsChartProps {
  netIncomeData: number[];
  revenueData: number[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const revenue = payload[0].value;
    const netIncome = payload[1].value;

    const formatCurrency = (value: number) => {
        const isNegative = value < 0;
        const absValue = Math.abs(value);
        const formatted = absValue.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
        return isNegative ? `(${formatted})` : formatted;
    }

    return (
      <div className="bg-slate-800 border border-slate-600 p-3 rounded-lg shadow-lg">
        <p className="label font-bold text-slate-200">{`Year ${label}`}</p>
        <p className={revenue < 0 ? 'text-red-400' : 'text-sky-400'}>{`Revenue: ${formatCurrency(revenue)}`}</p>
        <p className={netIncome < 0 ? 'text-red-400' : 'text-emerald-400'}>{`Net Income: ${formatCurrency(netIncome)}`}</p>
      </div>
    );
  }
  return null;
};

const renderLegend = (props: any) => {
  const { payload } = props;
  const keyMap: { [key: string]: string } = {
    'Revenue': 'revenue',
    'Net Income': 'netIncome'
  };

  return (
    <ul className="flex justify-center items-center space-x-4 mt-4">
      {
        payload.map((entry: any, index: number) => {
          const definitionKey = keyMap[entry.value];
          return (
            <li key={`item-${index}`} className="flex items-center text-sm text-slate-300">
              <svg className="w-3 h-3 mr-2" viewBox="0 0 32 32" fill={entry.color}><path d="M0,4h32v24h-32z"/></svg>
              <Tooltip text={definitionKey ? metricDefinitions[definitionKey] : 'No definition available.'}>
                <span className="cursor-help border-b border-dashed border-slate-500">{entry.value}</span>
              </Tooltip>
            </li>
          );
        })
      }
    </ul>
  );
};

const ProjectionsChart: React.FC<ProjectionsChartProps> = ({ netIncomeData, revenueData }) => {
  const chartData = netIncomeData.map((ni, index) => ({
    name: `Y+${index + 1}`,
    revenue: revenueData[index],
    netIncome: ni,
  }));

  return (
    <div className="h-96 w-full bg-slate-800/50 p-4 rounded-lg border border-slate-700 flex flex-col">
        <h3 className="text-lg font-semibold text-sky-300 mb-4 text-center">Revenue & Net Income Projections</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
          <XAxis dataKey="name" stroke="#94a3b8" />
          <YAxis 
            tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value)} 
            stroke="#94a3b8"
            />
          <RechartsTooltip content={<CustomTooltip />} />
          <Legend content={renderLegend} verticalAlign="top" />
          <Bar dataKey="revenue" fill="#22d3ee" name="Revenue" />
          <Line type="monotone" dataKey="netIncome" stroke="#34d399" strokeWidth={2} name="Net Income" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProjectionsChart;
