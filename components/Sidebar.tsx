
import React from 'react';
import {
  Squares2X2Icon,
  TableCellsIcon,
  Cog6ToothIcon,
  ArrowTrendingUpIcon,
  KeyIcon,
  ScaleIcon,
  RectangleStackIcon,
  ArrowPathIcon,
  ChartPieIcon,
  ArrowsRightLeftIcon,
  BeakerIcon,
  ClipboardDocumentCheckIcon,
  VariableIcon,
  TagIcon,
  PresentationChartLineIcon,
  PercentBadgeIcon,
  BanknotesIcon,
  AdjustmentsHorizontalIcon,
  ShareIcon,
  MathOperationsIcon,
  CreditCardIcon,
  ComputerDesktopIcon
} from './icons/Icons';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  view: string;
  activeView: string;
  setActiveView: (view: string) => void;
  disabled?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ icon: Icon, label, view, activeView, setActiveView, disabled }) => {
  const isActive = activeView === view;
  return (
    <button
      onClick={() => setActiveView(view)}
      disabled={disabled}
      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? 'bg-sky-500/20 text-sky-300'
          : disabled
          ? 'text-slate-600 cursor-not-allowed'
          : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
      }`}
    >
      <Icon className="h-5 w-5" />
      <span>{label}</span>
    </button>
  );
};

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  hasProjections: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, hasProjections }) => {
  const setupItems = [
    { icon: Squares2X2Icon, label: 'Dashboard', view: 'dashboard' },
    { icon: TableCellsIcon, label: 'Inputs', view: 'inputs' },
    // Assumptions are now auto-generated from historical data, no manual input view required.
    { icon: ClipboardDocumentCheckIcon, label: 'Auditing', view: 'auditing' },
    { icon: ChartPieIcon, label: 'Portfolio Analysis', view: 'portfolio' },
    { icon: TagIcon, label: 'Price-Vol-Mix', view: 'pvm' },
    { icon: ShareIcon, label: 'Decision Tree', view: 'decisionTree' },
  ];

  const analysisItems = [
    { icon: ArrowTrendingUpIcon, label: '3 Statement Model', view: 'projections', disabled: !hasProjections },
    { icon: CreditCardIcon, label: 'Debt Schedule', view: 'debtSchedule', disabled: !hasProjections },
    { icon: PresentationChartLineIcon, label: 'Time Series', view: 'timeSeries', disabled: !hasProjections },
    { icon: PercentBadgeIcon, label: 'Common Size', view: 'commonSize', disabled: !hasProjections },
    { icon: KeyIcon, label: 'Key Ratios', view: 'keyRatios', disabled: !hasProjections },
    { icon: ScaleIcon, label: 'Benchmarking', view: 'benchmarking', disabled: !hasProjections },
    { icon: RectangleStackIcon, label: 'DuPont Analysis', view: 'dupont', disabled: !hasProjections },
    { icon: BanknotesIcon, label: 'AFN / EFN', view: 'afn', disabled: !hasProjections },
    { icon: ArrowPathIcon, label: 'Working Capital', view: 'workingCapital', disabled: !hasProjections },
    { icon: VariableIcon, label: 'CVP Analysis', view: 'cvp', disabled: !hasProjections },
    { icon: ArrowsRightLeftIcon, label: 'Variance Analysis', view: 'variance', disabled: !hasProjections },
    { icon: BeakerIcon, label: 'Scenario Manager', view: 'scenarios', disabled: !hasProjections },
    { icon: AdjustmentsHorizontalIcon, label: 'Sensitivity Analysis', view: 'sensitivity', disabled: !hasProjections },
    { icon: MathOperationsIcon, label: 'Statistical Analysis', view: 'statistics', disabled: !hasProjections },
    { icon: ComputerDesktopIcon, label: 'Presentation Deck', view: 'presentation', disabled: !hasProjections },
  ];

  return (
    <aside className="lg:col-span-2 hidden lg:block print:hidden">
      <nav className="sticky top-8 space-y-6">
        <div>
          <h3 className="px-3 text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Setup
          </h3>
          <div className="mt-2 space-y-1">
            {setupItems.map(item => <NavItem key={item.view} {...item} activeView={activeView} setActiveView={setActiveView} />)}
          </div>
        </div>
        <div>
          <h3 className="px-3 text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Analysis
          </h3>
          <div className="mt-2 space-y-1">
            {analysisItems.map(item => <NavItem key={item.view} {...item} activeView={activeView} setActiveView={setActiveView} />)}
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
