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
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-indigo-950">
            Session Audio Library
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Generated takes are saved locally in your browser so you can replay, re-edit, or export anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter history..."
              aria-label="Filter history takes"
              className="pl-9 pr-3.5 py-2 text-sm clay-inset rounded-[16px] text-indigo-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 w-52"
            />
          </div>

          <div className="flex items-center gap-1 p-1.5 clay-inset rounded-[18px]">
            {(['all', 'single', 'dialogue'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[13px] transition-all capitalize whitespace-nowrap ${
                  modeFilter === m
                    ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                    : 'text-slate-600 hover:text-indigo-950'
                }`}
              >
                {m === 'all' ? 'All Takes' : m === 'single' ? 'Single' : 'Dialogue'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="clay-surface blob-card-a p-10 text-center flex flex-col items-center gap-3">
          <p className="text-sm text-slate-600">
            {takes.length === 0
              ? 'No saved audio takes yet. Generate your first clip in the studio.'
              : 'No takes matched your current filter.'}
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="clay-btn-primary px-5 py-2 text-xs font-semibold rounded-[16px]"
          >
            Open Studio
          </button>
        </div>
      ) : (
        <div className="clay-surface blob-card-b divide-y divide-indigo-100/70 overflow-hidden">
          {filtered.map((take) => {
            const isCurrent = take.id === activeTakeId;
            return (
              <div
                key={take.id}
                className={`p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isCurrent ? 'bg-indigo-50/55' : 'hover:bg-white/60'
                }`}
              >
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-display text-sm font-semibold text-indigo-950">
                      {take.title}
                    </span>
                    <span aria-hidden="true" className="text-indigo-300">·</span>
                    <span>{take.voiceSummary}</span>
                    <span aria-hidden="true" className="text-indigo-300">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDurationClock(take.durationSec)}
                    </span>
                    {take.isDemo && (
                      <>
                        <span aria-hidden="true" className="text-indigo-300">·</span>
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
                    className="clay-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[13px] whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    <span>Play</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadIntoStudio(take)}
                    aria-label={`Load '${take.title}' into studio`}
                    className="clay-btn-soft inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-[13px] whitespace-nowrap"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    <span>Load Script</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(take)}
                    aria-label={`Download '${take.title}'`}
                    className="p-2 text-slate-600 hover:text-indigo-950 hover:bg-indigo-50 rounded-xl transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTake(take.id)}
                    aria-label={`Delete '${take.title}'`}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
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
