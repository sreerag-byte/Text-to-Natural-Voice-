import React, { useMemo, useState } from 'react';
import { Play, Download, Trash2, ArrowUpRight, Search } from 'lucide-react';
import type { ExportFormat, HistoryTake, StudioMode } from '../types/voice';
import { formatDurationClock } from '../utils/textChunker';
import { base64ToArrayBuffer, extractRawPcm } from '../utils/wavUtils';

interface HistoryViewProps {
  takes: HistoryTake[];
  activeTakeId: string | null;
  exportFormat: ExportFormat;
  onPlayTake: (take: HistoryTake) => void;
  onLoadIntoStudio: (take: HistoryTake) => void;
  onDeleteTake: (id: string) => void;
  onGoToStudio: () => void;
}

export function HistoryView({
  takes,
  activeTakeId,
  exportFormat,
  onPlayTake,
  onLoadIntoStudio,
  onDeleteTake,
  onGoToStudio,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | StudioMode>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return takes.filter((t) => {
      if (modeFilter !== 'all' && t.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.voiceSummary.toLowerCase().includes(q) ||
        t.fullText.toLowerCase().includes(q)
      );
    });
  }, [takes, query, modeFilter]);

  const handleDownload = (take: HistoryTake) => {
    const wavBuf = base64ToArrayBuffer(take.audioBase64);
    const payload = exportFormat === 'pcm' ? extractRawPcm(wavBuf) : wavBuf;
    const ext = exportFormat === 'pcm' ? 'pcm' : 'wav';
    const blob = new Blob([payload], {
      type: exportFormat === 'pcm' ? 'application/octet-stream' : 'audio/wav',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${take.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'take'}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Session Audio Library
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Generated takes are saved locally in your browser so you can replay, re-edit, or export anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter history..."
              aria-label="Filter history takes"
              className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 w-52"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['all', 'single', 'dialogue'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize whitespace-nowrap ${
                  modeFilter === m
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m === 'all' ? 'All Takes' : m === 'single' ? 'Single' : 'Dialogue'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <p className="text-sm text-slate-600">
            {takes.length === 0
              ? 'No saved audio takes yet. Generate your first clip in the studio.'
              : 'No takes matched your current filter.'}
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            Open Studio
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {filtered.map((take) => {
            const isCurrent = take.id === activeTakeId;
            return (
              <div
                key={take.id}
                className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isCurrent ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'
                }`}
              >
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="text-sm font-semibold text-slate-900">
                      {take.title}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{take.voiceSummary}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDurationClock(take.durationSec)}
                    </span>
                    {take.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Demo Preview</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-1">
                    {take.scriptPreview}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlayTake(take)}
                    aria-label={`Play '${take.title}'`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadIntoStudio(take)}
                    aria-label={`Load '${take.title}' into studio`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Load Script</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(take)}
                    aria-label={`Download '${take.title}'`}
                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTake(take.id)}
                    aria-label={`Delete '${take.title}'`}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
