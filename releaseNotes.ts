
export interface Change {
  tag: 'New' | 'Improved' | 'Fixed';
  description: string;
}

export interface Release {
  version: string;
  date: string; // YYYY-MM-DD format
  changes: Change[];
}

export const releaseNotes: Release[] = [
  {
    version: '1.2.0',
    date: '2024-08-15',
    changes: [
      { tag: 'New', description: 'Added a "What\'s New" changelog to keep users updated on new features and fixes.' },
      { tag: 'Improved', description: 'Enhanced the user interface for saving sessions and starting new ones.' },
      { tag: 'Fixed', description: 'Resolved a minor bug in the Excel export logic.' },
    ],
  },
  {
    version: '1.1.0',
    date: '2024-08-01',
    changes: [
      { tag: 'New', description: 'Introduced Scenario and Sensitivity Analysis tabs for advanced forecasting.' },
      { tag: 'Improved', description: 'Upgraded the chart components with more detailed tooltips and legends.' },
      { tag: 'Improved', description: 'Optimized calculation engine for faster model processing.' },
    ],
  },
  {
    version: '1.0.0',
    date: '2024-07-20',
    changes: [
      { tag: 'New', description: 'Initial release of the Gemini Financial Analyst tool.' },
      { tag: 'New', description: 'Core DCF modeling capabilities.' },
      { tag: 'New', description: 'AI-powered analysis using the Gemini API.' },
      { tag: 'New', description: 'Excel data import and export functionality.' },
    ],
  },
];

export const LATEST_VERSION = releaseNotes[0].version;
