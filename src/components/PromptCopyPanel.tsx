import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Mic, Users, X } from 'lucide-react';
import type { StudioMode } from '../types/voice';
import { buildTranscriptAiPrompt } from '../utils/promptTemplates';

interface PromptCopyPanelProps {
  initialMode?: StudioMode;
  speakerAName?: string;
  speakerBName?: string;
  draftText?: string;
  variant?: 'card' | 'modal';
  onClose?: () => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to DOM selection copy below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function PromptCopyPanel({
  initialMode = 'single',
  speakerAName = 'Alex',
  speakerBName = 'Sam',
  draftText = '',
  variant = 'card',
  onClose,
}: PromptCopyPanelProps) {
  const [promptMode, setPromptMode] = useState<StudioMode>(initialMode);
  const [includeDraft, setIncludeDraft] = useState<boolean>(
    variant === 'modal' && Boolean(draftText.trim()),
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setPromptMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const hasDraft = Boolean(draftText.trim());

  const promptText = useMemo(
    () =>
      buildTranscriptAiPrompt({
        mode: promptMode,
        speakerAName,
        speakerBName,
        draftText,
        includeDraft: hasDraft && includeDraft,
      }),
    [promptMode, speakerAName, speakerBName, draftText, hasDraft, includeDraft],
  );

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(promptText);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <section
      aria-label="AI transcript formatting prompt"
      className={`clay-surface blob-card-a flex flex-col gap-4 ${
        variant === 'modal'
          ? 'p-5 sm:p-6 max-h-[88vh] overflow-hidden'
          : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-lg sm:text-xl font-bold text-indigo-950">
            Copyable AI Script Prompt
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Copy this prompt into any AI assistant alongside your draft to format phrasing, spoken numbers, and vocal cues for Cadence.
          </p>
        </div>
        {variant === 'modal' && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI script prompt dialog"
            className="clay-btn-soft p-2 rounded-[14px] text-slate-600 hover:text-indigo-950 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Mode Switcher + Draft Toggle + Copy CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Prompt transcript format"
            className="inline-flex items-center gap-1 p-1 clay-inset rounded-[18px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={promptMode === 'single'}
              onClick={() => setPromptMode('single')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[13px] transition-all whitespace-nowrap ${
                promptMode === 'single'
                  ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
              <span>Single Narrator</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={promptMode === 'dialogue'}
              onClick={() => setPromptMode('dialogue')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[13px] transition-all whitespace-nowrap ${
                promptMode === 'dialogue'
                  ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
              <span>Dialogue (2 Speakers)</span>
            </button>
          </div>

          {hasDraft && (
            <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-indigo-950 clay-btn-soft rounded-[14px] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeDraft}
                onChange={(e) => setIncludeDraft(e.target.checked)}
                className="w-3.5 h-3.5 accent-indigo-600 rounded"
              />
              <span>Include current script</span>
            </label>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="clay-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[16px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copied Prompt!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy AI Prompt</span>
            </>
          )}
        </button>
      </div>

      {/* Prompt Preview Box */}
      <div className="clay-inset rounded-[22px] p-4 overflow-y-auto max-h-[300px] sm:max-h-[340px]">
        <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-indigo-950 select-all">
          {promptText}
        </pre>
      </div>
    </section>
  );
}
