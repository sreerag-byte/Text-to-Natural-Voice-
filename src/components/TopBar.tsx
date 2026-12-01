import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

export type ActiveNavView = 'studio' | 'voices' | 'history' | 'guide';

interface TopBarProps {
  activeView: ActiveNavView;
  onSelectView: (view: ActiveNavView) => void;
  onImportFile: (file: File) => void;
}

const NAV_ITEMS: { id: ActiveNavView; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'voices', label: 'Voices' },
  { id: 'history', label: 'History' },
  { id: 'guide', label: 'Guide' },
];

export function TopBar({ activeView, onSelectView, onImportFile }: TopBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
    }
    e.target.value = '';
  };

  return (
    <header className="bg-white border-b border-slate-200 px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3 sm:gap-8">
      {/* Zone 1: Single text wordmark */}
      <button
        type="button"
        onClick={() => onSelectView('studio')}
        className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
      >
        Cadence
      </button>

      {/* Zone 2: 4 concise single-line navigation links */}
      <nav aria-label="Primary navigation" className="flex items-center gap-3 sm:gap-7">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative py-4 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isActive
                  ? 'text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="shrink-0 flex items-center">
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.srt,text/plain,text/markdown"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Import Script"
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Import Script</span>
          <span className="sm:hidden">Import</span>
        </button>
      </div>
    </header>
  );
}
