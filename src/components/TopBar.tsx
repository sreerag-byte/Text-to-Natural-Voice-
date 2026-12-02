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
    <div className="relative z-20 px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-4">
      <header className="max-w-7xl mx-auto clay-surface blob-pill px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="font-display text-[15px] sm:text-xl font-bold tracking-tight text-indigo-950 whitespace-nowrap shrink-0 hover:scale-[1.03] active:scale-[0.98] transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
        >
          Cadence
        </button>

        {/* Zone 2: 4 concise single-line navigation links with soft-3D active blob indicator */}
        <nav aria-label="Primary navigation" className="flex items-center gap-0.5 sm:gap-3 shrink-0">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative px-1.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 rounded-[14px_12px_16px_13px] sm:rounded-[16px_14px_18px_15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'text-indigo-950 bg-gradient-to-b from-indigo-100 to-purple-100/90 border border-white shadow-[0_3px_0_#c7d2fe,inset_0_2px_4px_rgba(255,255,255,0.95)]'
                    : 'text-slate-600 hover:text-indigo-900 hover:bg-white/60 border border-transparent'
                }`}
              >
                {item.label}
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
            className="clay-btn-soft inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold rounded-[14px_12px_16px_12px] sm:rounded-[16px_14px_18px_14px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Upload className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-600" aria-hidden="true" />
            <span className="hidden sm:inline">Import Script</span>
            <span className="sm:hidden">Import</span>
          </button>
        </div>
      </header>
    </div>
  );
}
