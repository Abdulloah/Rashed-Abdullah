
import React, { useEffect } from 'react';
import { Release } from '../releaseNotes';

interface ChangelogProps {
  releases: Release[];
  onClose: () => void;
}

const getTagClass = (tag: string) => {
    switch (tag.toLowerCase()) {
        case 'new': return 'bg-sky-500/20 text-sky-300';
        case 'improved': return 'bg-emerald-500/20 text-emerald-300';
        case 'fixed': return 'bg-amber-500/20 text-amber-300';
        default: return 'bg-slate-600 text-slate-300';
    }
};

const Changelog: React.FC<ChangelogProps> = ({ releases, onClose }) => {

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  return (
    <div 
        className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="changelog-title"
    >
      <div 
        className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-6 border-b border-slate-700 sticky top-0 bg-slate-800/80 backdrop-blur-sm z-10">
          <h2 id="changelog-title" className="text-2xl font-bold text-white">What's New</h2>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white transition-colors"
            aria-label="Close changelog"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <main className="overflow-y-auto p-6 space-y-8">
          {releases.map(release => (
            <section key={release.version} aria-labelledby={`version-${release.version}`}>
              <div className="flex items-baseline space-x-3 mb-3">
                <h3 id={`version-${release.version}`} className="text-xl font-semibold text-sky-400">Version {release.version}</h3>
                <time dateTime={release.date} className="text-sm text-slate-400">{new Date(release.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
              </div>
              <ul className="space-y-3">
                {release.changes.map((change, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <span className={`flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full ${getTagClass(change.tag)}`}>
                        {change.tag}
                    </span>
                    <p className="text-slate-300">{change.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
};

export default Changelog;
