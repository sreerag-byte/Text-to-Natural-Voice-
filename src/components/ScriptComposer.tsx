import React, { useRef, useState } from 'react';
import {
  Sparkles,
  Trash2,
  Plus,
  Loader2,
  AlertCircle,
  Users,
  Mic,
  FileText,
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
  const [activeLineId, setActiveLineId] = useState<string | null>(
    dialogueLines[0]?.id ?? null,
  );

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
      {/* Top Toolbar: Mode Switcher + Samples + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Voice studio mode"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'single'}
            onClick={() => onChangeMode('single')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'single'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mic className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Single Narrator</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'dialogue'}
            onClick={() => onChangeMode('dialogue')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'dialogue'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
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
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onPolishScript}
                disabled={isPolishing || !singleText.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {isPolishing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                )}
                <span>{isPolishing ? 'Polishing...' : 'Polish for Speech'}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSingleText('')}
                disabled={!singleText}
                aria-label="Clear script editor"
                className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                Clear
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleOpenRawScript}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Paste Raw Script</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Script Card */}
      <div className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
        {/* Cue Insertion Strip */}
        <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">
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
                className="px-2 py-1 text-xs font-mono text-slate-700 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 transition-colors whitespace-nowrap"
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
              rows={9}
              value={singleText}
              onChange={(e) => {
                onChangeSingleText(e.target.value);
                if (errorMessage) onDismissError();
              }}
              placeholder="Write or paste your script here. Use <breath> for natural pauses, <laugh> for warmth, or import a .txt, .md, or .srt file..."
              className="w-full text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none resize-y min-h-[210px]"
            />
          </div>
        ) : rawScriptOpen ? (
          <div className="p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label htmlFor="raw-dialogue-input" className="text-xs font-medium text-slate-700">
                Paste screenplay lines (e.g., &quot;{speakerA.name}: Hello&quot;)
              </label>
              <button
                type="button"
                onClick={() => setRawScriptOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
            <textarea
              id="raw-dialogue-input"
              rows={8}
              value={rawScriptDraft}
              onChange={(e) => setRawScriptDraft(e.target.value)}
              className="w-full p-3 text-sm leading-relaxed border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleApplyRawScript}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Parse Into Dialogue Lines
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-5 flex flex-col gap-3 max-h-[380px] overflow-y-auto">
            {dialogueLines.map((line, index) => {
              const isA = line.speakerSlot === 'A';
              const activeSpeaker = isA ? speakerA : speakerB;
              return (
                <div
                  key={line.id}
                  className="flex items-start gap-2.5 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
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
                    className={`mt-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 w-24 text-left truncate ${
                      isA
                        ? 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
                        : 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {activeSpeaker.name || (isA ? 'Speaker A' : 'Speaker B')}
                  </button>

                  <textarea
                    rows={2}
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
                    className="flex-1 min-w-0 px-3 py-1.5 text-sm leading-relaxed text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-blue-600 resize-none"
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
                    className="mt-1.5 p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleAddLine}
              className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Dialogue Turn</span>
            </button>
          </div>
        )}

        {/* Stats & Primary Generate Footer */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
            <span>{stats.characters.toLocaleString()} chars</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>{stats.words.toLocaleString()} words</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              {stats.chunkCount} {stats.chunkCount === 1 ? 'chunk' : 'chunks'}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Est. {formatDurationClock(stats.estimatedSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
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

      {/* Inline Validation / Upstream Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-xs font-medium text-red-700 hover:text-red-900 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
