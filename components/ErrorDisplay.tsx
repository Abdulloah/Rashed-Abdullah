import React from 'react';
import { ExclamationTriangleIcon, XCircleIcon } from './icons/Icons';

interface ErrorDisplayProps {
  error: { title: string; message: string; suggestion?: string } | null;
  onClose: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onClose }) => {
  if (!error) return null;

  return (
    <div className="bg-red-900/30 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6 flex space-x-4 items-start shadow-lg" role="alert">
      <ExclamationTriangleIcon className="h-6 w-6 text-red-400 flex-shrink-0 mt-0.5" />
      <div className="flex-grow">
        <h4 className="font-bold text-red-300">{error.title}</h4>
        <p className="text-sm">{error.message}</p>
        {error.suggestion && (
          <p className="text-sm mt-2 pt-2 border-t border-red-800/50 text-red-300/80">
            <span className="font-semibold">Suggestion:</span> {error.suggestion}
          </p>
        )}
      </div>
      <button onClick={onClose} className="text-red-400 hover:text-red-200 transition-colors" aria-label="Dismiss error">
        <XCircleIcon className="h-6 w-6" />
      </button>
    </div>
  );
};

export default ErrorDisplay;
