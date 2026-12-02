import React from 'react';
import type { StudioMode } from '../types/voice';
import { PromptCopyPanel } from './PromptCopyPanel';

interface GuideViewProps {
  onReturnToStudio: () => void;
  studioMode?: StudioMode;
  speakerAName?: string;
  speakerBName?: string;
  draftText?: string;
}

export function GuideView({
  onReturnToStudio,
  studioMode = 'single',
  speakerAName = 'Alex',
  speakerBName = 'Sam',
  draftText = '',
}: GuideViewProps) {
  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-indigo-200/60">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-indigo-950">
            Voice Direction &amp; Scripting Guide
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Practical techniques and a ready-to-copy AI prompt for shaping natural cadence, human pauses, and multi-speaker timing.
          </p>
        </div>
        <button
          type="button"
          onClick={onReturnToStudio}
          className="clay-btn-primary px-5 py-2.5 text-xs font-semibold rounded-[16px] self-start sm:self-auto whitespace-nowrap"
        >
          Back to Studio
        </button>
      </div>

      <PromptCopyPanel
        initialMode={studioMode}
        speakerAName={speakerAName}
        speakerBName={speakerBName}
        draftText={draftText}
        variant="card"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="clay-surface blob-card-a -rotate-[0.7deg] hover:-translate-y-1 hover:rotate-0 transition-all duration-200 p-6 flex flex-col gap-3">
          <h2 className="font-display text-base font-bold text-indigo-950">
            01. Expressive Vocal Cues
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Insert inline cues directly inside your script to give lines human micro-timing instead of robotic pauses.
          </p>
          <dl className="divide-y divide-indigo-100/70 text-sm">
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-indigo-700 font-semibold">&lt;breath&gt;</dt>
              <dd className="text-slate-600 text-xs text-right">Natural inhale before a new thought</dd>
            </div>
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-indigo-700 font-semibold">&lt;laugh&gt;</dt>
              <dd className="text-slate-600 text-xs text-right">Brief genuine chuckle mid-sentence</dd>
            </div>
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-indigo-700 font-semibold">&lt;gasp&gt;</dt>
              <dd className="text-slate-600 text-xs text-right">Subtle intake of surprise</dd>
            </div>
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-indigo-700 font-semibold">|mhm| / |yeah|</dt>
              <dd className="text-slate-600 text-xs text-right">Conversational backchannel in dialogue</dd>
            </div>
          </dl>
        </section>

        <section className="clay-surface blob-card-b rotate-[0.7deg] hover:-translate-y-1 hover:rotate-0 transition-all duration-200 p-6 flex flex-col gap-3">
          <h2 className="font-display text-base font-bold text-indigo-950">
            02. Prompting Custom Delivery
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Describe the setting, microphone distance, and emotional intent in plain English inside Voice Direction Prompt.
          </p>
          <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <li>
              <strong className="text-indigo-950">Close-mic intimacy:</strong> &quot;Quiet late-night radio host, close to the mic, unhurried and warm.&quot;
            </li>
            <li>
              <strong className="text-indigo-950">Crisp product explainer:</strong> &quot;Bright, confident founder explaining a new tool clearly to designers.&quot;
            </li>
            <li>
              <strong className="text-indigo-950">Documentary weight:</strong> &quot;Measured, resonant narrator with deliberate pauses between sentences.&quot;
            </li>
          </ul>
        </section>

        <section className="clay-surface blob-card-b rotate-[0.5deg] hover:-translate-y-1 hover:rotate-0 transition-all duration-200 p-6 flex flex-col gap-3">
          <h2 className="font-display text-base font-bold text-indigo-950">
            03. Long-Form &amp; Subtitles
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Use Import Script in the top bar to load <code className="font-mono text-xs text-indigo-700">.txt</code>, <code className="font-mono text-xs text-indigo-700">.md</code>, or <code className="font-mono text-xs text-indigo-700">.srt</code> subtitle files. Scripts longer than 1,200 characters automatically split at sentence boundaries and stitch seamlessly into one lossless 24kHz WAV file.
          </p>
        </section>

        <section className="clay-surface blob-card-a -rotate-[0.5deg] hover:-translate-y-1 hover:rotate-0 transition-all duration-200 p-6 flex flex-col gap-3">
          <h2 className="font-display text-base font-bold text-indigo-950">
            04. Speech Polishing
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Before generating narration from technical docs or articles, click Polish for Speech to expand currency, dates, percentages, and abbreviations into natural spoken words while preserving your vocal cues.
          </p>
        </section>
      </div>
    </div>
  );
}
