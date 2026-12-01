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
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xs font-semibold tracking-wide text-slate-500">
          Recent Takes ({takes.length})
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
        >
          View Library
        </button>
      </div>

      {recent.length === 0 ? (
        <p className="text-xs text-slate-500 py-4 text-center">
          Generated audio clips appear here and persist across reloads.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {recent.map((take) => {
            const isActive = take.id === activeTakeId;
            return (
              <li
                key={take.id}
                className={`py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 ${
                  isActive ? 'text-slate-900' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPlayTake(take)}
                      className="text-xs font-semibold text-slate-900 hover:text-blue-600 truncate text-left"
                    >
                      {take.title}
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1.5">
                    <span>{take.voiceSummary}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDurationClock(take.durationSec)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlayTake(take)}
                    aria-label={`Play '${take.title}'`}
                    className={`p-1.5 rounded-md transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadTake(take)}
                    aria-label={`Load '${take.title}' into editor`}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTake(take.id)}
                    aria-label={`Delete '${take.title}'`}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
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
