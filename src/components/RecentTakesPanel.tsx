import React from 'react';
import { Play, Trash2, ArrowUpRight } from 'lucide-react';
import type { HistoryTake } from '../types/voice';
import { formatDurationClock } from '../utils/textChunker';

interface RecentTakesPanelProps {
  takes: HistoryTake[];
  activeTakeId: string | null;
  onPlayTake: (take: HistoryTake) => void;
  onLoadTake: (take: HistoryTake) => void;
  onDeleteTake: (id: string) => void;
  onViewAll: () => void;
}

export function RecentTakesPanel({
  takes,
  activeTakeId,
  onPlayTake,
  onLoadTake,
  onDeleteTake,
  onViewAll,
}: RecentTakesPanelProps) {
  const recent = takes.slice(0, 5);

  return (
    <section
      aria-label="Recent generated takes"
      className="clay-surface blob-card-b p-4 sm:p-5 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-indigo-950">
          Recent Takes ({takes.length})
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap transition-colors"
        >
          View Library
        </button>
      </div>

      {recent.length === 0 ? (
        <p className="text-xs text-slate-500 py-4 text-center">
          Generated audio clips appear here and persist across reloads.
        </p>
      ) : (
        <ul className="divide-y divide-indigo-100/70">
          {recent.map((take) => {
            const isActive = take.id === activeTakeId;
            return (
              <li
                key={take.id}
                className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onPlayTake(take)}
                    className="font-display text-xs font-semibold text-indigo-950 hover:text-indigo-600 truncate text-left block max-w-full"
                  >
                    {take.title}
                  </button>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1.5">
                    <span>{take.voiceSummary}</span>
                    <span aria-hidden="true" className="text-indigo-300">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDurationClock(take.durationSec)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlayTake(take)}
                    aria-label={`Play '${take.title}'`}
                    className={`p-1.5 rounded-xl transition-all ${
                      isActive
                        ? 'clay-btn-primary'
                        : 'text-slate-600 hover:text-indigo-950 hover:bg-indigo-50'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadTake(take)}
                    aria-label={`Load '${take.title}' into editor`}
                    className="p-1.5 text-slate-500 hover:text-indigo-950 hover:bg-indigo-50 rounded-xl transition-colors"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTake(take.id)}
                    aria-label={`Delete '${take.title}'`}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
