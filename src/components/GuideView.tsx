import React from 'react';

interface GuideViewProps {
  onReturnToStudio: () => void;
}

export function GuideView({ onReturnToStudio }: GuideViewProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Voice Direction &amp; Scripting Guide
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Practical techniques for shaping natural cadence, human pauses, and multi-speaker timing.
          </p>
        </div>
        <button
          type="button"
          onClick={onReturnToStudio}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          Back to Studio
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            01. Expressive Vocal Cues
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Insert inline cues directly inside your script to give lines human micro-timing instead of robotic pauses.
          </p>
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-blue-700 font-medium">&lt;breath&gt;</dt>
              <dd className="text-slate-600 text-xs text-right">Natural inhale before a new thought</dd>
            </div>
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-blue-700 font-medium">&lt;laugh&gt;</dt>
              <dd className="text-slate-600 text-xs text-right">Brief genuine chuckle mid-sentence</dd>
            </div>
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-blue-700 font-medium">&lt;gasp&gt;</dt>
              <dd className="text-slate-600 text-xs text-right">Subtle intake of surprise</dd>
            </div>
            <div className="py-2 flex items-baseline justify-between gap-4">
              <dt className="font-mono text-xs text-blue-700 font-medium">|mhm| / |yeah|</dt>
              <dd className="text-slate-600 text-xs text-right">Conversational backchannel in dialogue</dd>
            </div>
          </dl>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            02. Prompting Custom Delivery
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Describe the setting, microphone distance, and emotional intent in plain English inside Voice Direction Prompt.
          </p>
          <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">Close-mic intimacy:</strong> &quot;Quiet late-night radio host, close to the mic, unhurried and warm.&quot;
            </li>
            <li>
              <strong className="text-slate-900">Crisp product explainer:</strong> &quot;Bright, confident founder explaining a new tool clearly to designers.&quot;
            </li>
            <li>
              <strong className="text-slate-900">Documentary weight:</strong> &quot;Measured, resonant narrator with deliberate pauses between sentences.&quot;
            </li>
          </ul>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            03. Long-Form &amp; Subtitles
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Use Import Script in the top bar to load <code className="font-mono text-xs">.txt</code>, <code className="font-mono text-xs">.md</code>, or <code className="font-mono text-xs">.srt</code> subtitle files. Scripts longer than 1,200 characters automatically split at sentence boundaries and stitch seamlessly into one lossless 24kHz WAV file.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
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
