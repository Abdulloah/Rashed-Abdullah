
import React, { useState } from 'react';

interface TooltipProps {
  text: string;
  children: React.ReactNode;
}

const Tooltip: React.FC<TooltipProps> = ({ text, children }) => {
  const [show, setShow] = useState(false);

  return (
    <span 
      className="relative inline-flex items-center"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div 
          className="absolute bottom-full mb-2 w-64 p-3 bg-slate-900 text-slate-200 text-xs rounded-lg shadow-lg z-10 border border-slate-700"
          style={{ transform: 'translateX(-50%)', left: '50%' }}
        >
          {text}
        </div>
      )}
    </span>
  );
};

export default Tooltip;
