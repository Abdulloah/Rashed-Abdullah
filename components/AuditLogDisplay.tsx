
import React from 'react';
import { AuditLogEntry } from '../types';
import { ClipboardDocumentListIcon } from './icons/Icons';

const formatValue = (value: number, metric: string) => {
  if (isNaN(value) || value === undefined) return 'N/A';

  const isNegative = value < 0;
  const absValue = Math.abs(value);
  let formattedValue: string;

  const metricLower = metric.toLowerCase();
  const isPercentage = metricLower.includes('rate') || metricLower.includes('%') || metricLower.includes('percentage');
  const isMultiple = metricLower.includes('multiple');

  if (isPercentage) {
    formattedValue = `${(absValue * 100).toFixed(2)}%`;
  } else if (isMultiple) {
    formattedValue = `${absValue.toFixed(1)}x`;
  } else if (Math.abs(value) > 1000) {
    formattedValue = Math.round(absValue).toLocaleString();
  } else {
    formattedValue = absValue.toFixed(2);
  }

  return isNegative ? `(${formattedValue})` : formattedValue;
};

const formatTimestamp = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });
};

interface AuditLogDisplayProps {
  auditLog: AuditLogEntry[];
}

const AuditLogDisplay: React.FC<AuditLogDisplayProps> = ({ auditLog }) => {
  if (auditLog.length === 0) {
    return (
      <div className="bg-slate-800/50 p-8 rounded-2xl shadow-lg border border-slate-700 flex flex-col items-center text-center">
        <ClipboardDocumentListIcon className="h-16 w-16 text-slate-500 mb-4" />
        <h2 className="text-2xl font-semibold text-white mb-3">No Changes Logged</h2>
        <p className="text-slate-400 max-w-2xl">
          The audit log is currently empty. Any changes you make to historical data or model assumptions will be recorded here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
      <h2 className="text-2xl font-semibold text-white mb-4">Model Audit Log</h2>
      <div className="overflow-x-auto rounded-lg border border-slate-700 max-h-[70vh]">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs text-slate-400 uppercase bg-slate-700/50 sticky top-0">
            <tr>
              <th scope="col" className="px-4 py-3">Timestamp</th>
              <th scope="col" className="px-4 py-3">Category</th>
              <th scope="col" className="px-4 py-3">Metric</th>
              <th scope="col" className="px-4 py-3 text-right">Old Value</th>
              <th scope="col" className="px-4 py-3 text-right">New Value</th>
            </tr>
          </thead>
          <tbody>
            {auditLog.map((entry, index) => (
              <tr key={index} className="border-b border-slate-700 hover:bg-slate-700/30">
                <td className="px-4 py-2 whitespace-nowrap">{formatTimestamp(entry.timestamp)}</td>
                <td className="px-4 py-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${entry.category.includes('Assumption') ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                        {entry.category}
                    </span>
                </td>
                <td className="px-4 py-2 font-medium text-slate-200">{entry.metric}</td>
                <td className="px-4 py-2 text-right font-mono text-red-400">{formatValue(entry.oldValue, entry.metric)}</td>
                <td className="px-4 py-2 text-right font-mono text-green-400">{formatValue(entry.newValue, entry.metric)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogDisplay;
