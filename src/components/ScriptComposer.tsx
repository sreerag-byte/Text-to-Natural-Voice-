import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Trash2,
  Plus,
  Loader2,
  AlertCircle,
  Users,
  Mic,
  FileText,
  ClipboardCopy,
} from 'lucide-react';
import type { DialogueLine, SpeakerConfig, StudioMode } from '../types/voice';
import {
  DIALOGUE_CUES,
  SINGLE_SAMPLES,
  VOCAL_CUES,
} from '../data/voices';
import {
  estimateSpeechStats,
  formatDurationClock,
  parseDialogueScript,
  serializeDialogueLines,
} from '../utils/textChunker';
import { VoiceBlobAvatar } from './VoiceBlobAvatar';
import { PromptCopyPanel } from './PromptCopyPanel';

interface ScriptComposerProps {
  mode: StudioMode;
  onChangeMode: (mode: StudioMode) => void;
  singleText: string;
  onChangeSingleText: (val: string) => void;
  onLoadSingleSample: (sampleId: string) => void;
  dialogueLines: DialogueLine[];
  onChangeDialogueLines: (lines: DialogueLine[]) => void;
  speakerA: SpeakerConfig;
  speakerB: SpeakerConfig;
  speed: number;
  isGenerating: boolean;
  generationProgress: string | null;
  isPolishing: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onPolishScript: () => void;
  onGenerate: () => void;
}

export function ScriptComposer({
  mode,
  onChangeMode,
  singleText,
  onChangeSingleText,
  onLoadSingleSample,
  dialogueLines,
  onChangeDialogueLines,
  speakerA,
  speakerB,
  speed,
  isGenerating,
  generationProgress,
  isPolishing,
  errorMessage,
  onDismissError,
  onPolishScript,
  onGenerate,
}: ScriptComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [rawScriptOpen, setRawScriptOpen] = useState(false);
  const [rawScriptDraft, setRawScriptDraft] = useState('');
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [activeLineId, setActiveLineId] = useState<string | null>(
    dialogueLines[0]?.id ?? null,
  );

  useEffect(() => {
    if (!promptModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPromptModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [promptModalOpen]);

  const combinedText =
    mode === 'single'
      ? singleText
      : serializeDialogueLines(dialogueLines, speakerA.name, speakerB.name);

  const stats = estimateSpeechStats(combinedText, speed);

  const insertCueSingle = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChangeSingleText(singleText ? `${singleText} ${token}` : token);
      return;
    }
    const start = el.selectionStart ?? singleText.length;
    const end = el.selectionEnd ?? singleText.length;
    const before = singleText.slice(0, start);
    const after = singleText.slice(end);
    const padLeft = before && !before.endsWith(' ') && !before.endsWith('\n') ? ' ' : '';
    const padRight = after && !after.startsWith(' ') && !after.startsWith('\n') ? ' ' : '';
    const next = `${before}${padLeft}${token}${padRight}${after}`;
    onChangeSingleText(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = before.length + padLeft.length + token.length + padRight.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const insertCueDialogue = (token: string) => {
    const targetId = activeLineId ?? dialogueLines[dialogueLines.length - 1]?.id;
    if (!targetId) return;
    onChangeDialogueLines(
      dialogueLines.map((line) =>
        line.id === targetId
          ? {
              ...line,
              text: line.text.trim() ? `${line.text.trim()} ${token}` : token,
            }
          : line,
      ),
    );
  };

  const handleAddLine = () => {
    const last = dialogueLines[dialogueLines.length - 1];
    const nextSlot: 'A' | 'B' = last?.speakerSlot === 'A' ? 'B' : 'A';
    const newId = `line-${Date.now()}`;
    onChangeDialogueLines([
      ...dialogueLines,
      { id: newId, speakerSlot: nextSlot, text: '' },
    ]);
    setActiveLineId(newId);
  };

  const handleOpenRawScript = () => {
    setRawScriptDraft(
      serializeDialogueLines(dialogueLines, speakerA.name, speakerB.name),
    );
    setRawScriptOpen(true);
  };

  const handleApplyRawScript = () => {
    const parsed = parseDialogueScript(
      rawScriptDraft,
      speakerA.name,
      speakerB.name,
    );
    if (parsed.length > 0) {
      onChangeDialogueLines(parsed);
      setActiveLineId(parsed[0].id);
    }
    setRawScriptOpen(false);
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col gap-4">
      {/* Top Toolbar: Tactile Mode Switcher + Samples + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Voice studio mode"
          className="inline-flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 clay-inset rounded-[20px] sm:-rotate-[0.4deg] max-w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'single'}
            onClick={() => onChangeMode('single')}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-[14px] transition-all whitespace-nowrap ${
              mode === 'single'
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
            aria-selected={mode === 'dialogue'}
            onClick={() => onChangeMode('dialogue')}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-[14px] transition-all whitespace-nowrap ${
              mode === 'dialogue'
                ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                : 'text-slate-600 hover:text-indigo-950'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>Dialogue (2 Speakers)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'single' ? (
            <>
              <div className="flex items-center gap-1">
                {SINGLE_SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onLoadSingleSample(s.id)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-indigo-950 hover:bg-white/80 rounded-xl transition-colors whitespace-nowrap"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onPolishScript}
                disabled={isPolishing || !singleText.trim()}
                className="clay-btn-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[15px_13px_17px_14px] disabled:opacity-50 whitespace-nowrap"
              >
                {isPolishing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                )}
                <span>{isPolishing ? 'Polishing...' : 'Polish for Speech'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPromptModalOpen(true)}
                className="clay-btn-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[15px_13px_17px_14px] whitespace-nowrap"
              >
                <ClipboardCopy className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>AI Prompt</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSingleText('')}
                disabled={!singleText}
                aria-label="Clear script editor"
                className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-indigo-950 hover:bg-white/80 rounded-xl disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                Clear
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleOpenRawScript}
                className="clay-btn-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[15px_13px_17px_14px] whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>Paste Raw Script</span>
              </button>
              <button
                type="button"
                onClick={() => setPromptModalOpen(true)}
                className="clay-btn-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[15px_13px_17px_14px] whitespace-nowrap"
              >
                <ClipboardCopy className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>AI Prompt</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Script Composer with Dynamic Angled Soft-3D Layer */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -inset-1.5 bg-gradient-to-br from-indigo-200/45 via-pink-200/35 to-amber-100/45 rounded-[34px_28px_36px_30px] rotate-[0.7deg] pointer-events-none"
        />

        <div
          className="relative clay-surface blob-card-b flex flex-col overflow-hidden"
        >
          {/* Cue Insertion Strip */}
          <div className="px-4 sm:px-5 py-3 border-b border-indigo-100/80 bg-gradient-to-r from-indigo-50/60 via-white/40 to-pink-50/50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-600 mr-1">
                Insert vocal cue:
              </span>
              {(mode === 'single' ? VOCAL_CUES : DIALOGUE_CUES).map((cue) => (
                <button
                  key={cue.token}
                  type="button"
                  title={cue.title}
                  onClick={() =>
                    mode === 'single'
                      ? insertCueSingle(cue.token)
                      : insertCueDialogue(cue.token)
                  }
                  className="clay-btn-soft px-2.5 py-1 text-xs font-mono font-medium text-indigo-900 rounded-[12px_10px_14px_11px] whitespace-nowrap"
                >
                  + {cue.label}
                </button>
              ))}
            </div>

            <span className="text-xs text-slate-500">
              Long texts auto-chunk at sentences
            </span>
          </div>

          {/* Editor Body */}
          {mode === 'single' ? (
            <div className="p-4 sm:p-5">
              <label htmlFor="single-script-editor" className="sr-only">
                Voice-over script text
              </label>
              <textarea
                id="single-script-editor"
                ref={textareaRef}
                rows={8}
                value={singleText}
                onChange={(e) => {
                  onChangeSingleText(e.target.value);
                  if (errorMessage) onDismissError();
                }}
                placeholder="Write or paste your script here. Use <breath> for natural pauses, <laugh> for warmth, or import a .txt, .md, or .srt file..."
                className="w-full text-[15px] leading-relaxed text-indigo-950 placeholder:text-slate-400 bg-transparent focus:outline-none resize-y min-h-[195px]"
              />
            </div>
          ) : rawScriptOpen ? (
            <div className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label htmlFor="raw-dialogue-input" className="text-xs font-semibold text-indigo-950">
                  Paste screenplay lines (e.g., &quot;{speakerA.name}: Hello&quot;)
                </label>
                <button
                  type="button"
                  onClick={() => setRawScriptOpen(false)}
                  className="text-xs font-medium text-slate-500 hover:text-indigo-950"
                >
                  Cancel
                </button>
              </div>
              <textarea
                id="raw-dialogue-input"
                rows={8}
                value={rawScriptDraft}
                onChange={(e) => setRawScriptDraft(e.target.value)}
                className="w-full p-3.5 text-sm leading-relaxed clay-inset rounded-[20px] focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleApplyRawScript}
                  className="clay-btn-primary px-4 py-2 text-xs font-semibold rounded-[16px]"
                >
                  Parse Into Dialogue Lines
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3.5 sm:p-5 flex flex-col gap-3.5 sm:gap-3 max-h-[460px] sm:max-h-[370px] overflow-y-auto">
              {dialogueLines.map((line, index) => {
                const isA = line.speakerSlot === 'A';
                const activeSpeaker = isA ? speakerA : speakerB;
                return (
                  <div
                    key={line.id}
                    className="flex flex-wrap sm:flex-nowrap items-center sm:items-start justify-between sm:justify-start gap-2 sm:gap-2.5 pb-3.5 sm:pb-3 border-b border-indigo-100/60 last:border-b-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDialogueLines(
                          dialogueLines.map((item) =>
                            item.id === line.id
                              ? { ...item, speakerSlot: isA ? 'B' : 'A' }
                              : item,
                          ),
                        )
                      }
                      aria-label={`Switch speaker for line ${index + 1}, currently ${activeSpeaker.name}`}
                      className={`order-1 sm:mt-1 inline-flex items-center gap-2 px-2.5 py-1.5 text-xs font-semibold rounded-[14px_12px_16px_12px] border transition-all whitespace-nowrap shrink-0 w-auto sm:w-28 ${
                        isA
                          ? 'bg-indigo-50 text-indigo-950 border-indigo-200 shadow-[0_3px_0_#c7d2fe]'
                          : 'bg-pink-50 text-indigo-950 border-pink-200 shadow-[0_3px_0_#fbcfe8]'
                      }`}
                    >
                      <VoiceBlobAvatar voiceName={activeSpeaker.voiceName} size="sm" />
                      <span className="truncate max-w-[140px] sm:max-w-none">
                        {activeSpeaker.name || (isA ? 'Speaker A' : 'Speaker B')}
                      </span>
                    </button>

                    <textarea
                      rows={3}
                      value={line.text}
                      aria-label={`Dialogue line ${index + 1} for ${activeSpeaker.name}`}
                      onFocus={() => setActiveLineId(line.id)}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChangeDialogueLines(
                          dialogueLines.map((item) =>
                            item.id === line.id ? { ...item, text: val } : item,
                          ),
                        );
                        if (errorMessage) onDismissError();
                      }}
                      placeholder={`What does ${activeSpeaker.name} say?`}
                      className="order-3 sm:order-2 w-full sm:w-auto sm:flex-1 min-w-0 px-3.5 py-2.5 text-sm leading-relaxed text-indigo-950 clay-inset rounded-[18px_14px_20px_16px] focus:outline-none focus:ring-2 focus:ring-indigo-400/40 resize-y min-h-[82px] sm:min-h-[76px]"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        if (dialogueLines.length <= 1) {
                          onChangeDialogueLines([
                            { id: line.id, speakerSlot: line.speakerSlot, text: '' },
                          ]);
                        } else {
                          onChangeDialogueLines(
                            dialogueLines.filter((item) => item.id !== line.id),
                          );
                        }
                      }}
                      aria-label={`Delete dialogue line ${index + 1}`}
                      className="order-2 sm:order-3 sm:mt-2 p-1.5 text-slate-400 hover:text-rose-600 rounded-xl transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddLine}
                className="self-start clay-btn-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 rounded-[14px]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Dialogue Turn</span>
              </button>
            </div>
          )}

          {/* Stats & Primary Generate Footer */}
          <div className="px-4 sm:px-5 py-4 border-t border-indigo-100/80 bg-indigo-50/35 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600 font-mono tabular-nums">
              <span>{stats.characters.toLocaleString()} chars</span>
              <span aria-hidden="true" className="text-indigo-300">·</span>
              <span>{stats.words.toLocaleString()} words</span>
              <span aria-hidden="true" className="text-indigo-300">·</span>
              <span>
                {stats.chunkCount} {stats.chunkCount === 1 ? 'chunk' : 'chunks'}
              </span>
              <span aria-hidden="true" className="text-indigo-300">·</span>
              <span>Est. {formatDurationClock(stats.estimatedSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={onGenerate}
              disabled={isGenerating}
              className="clay-btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-[18px_16px_20px_16px] disabled:opacity-70 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {isGenerating && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {isGenerating
                  ? generationProgress || 'Synthesizing...'
                  : mode === 'single'
                    ? 'Generate Speech'
                    : 'Generate Dialogue'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Validation / Upstream Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 px-4 py-3 bg-rose-50/95 border-2 border-white shadow-[0_10px_24px_-8px_rgba(225,29,72,0.2)] rounded-[20px] text-sm text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-xs font-semibold text-rose-700 hover:text-rose-950 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
      {/* Copyable AI Script Prompt Dialog */}
      {promptModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Copyable AI Script Prompt"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/30 soft-enter"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPromptModalOpen(false);
            }
          }}
        >
          <div className="w-full max-w-3xl">
            <PromptCopyPanel
              initialMode={mode}
              speakerAName={speakerA.name}
              speakerBName={speakerB.name}
              draftText={combinedText}
              variant="modal"
              onClose={() => setPromptModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
