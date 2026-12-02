import React, { useEffect, useRef, useState } from 'react';
import { TopBar, type ActiveNavView } from './components/TopBar';
import { VoiceConfigRail } from './components/VoiceConfigRail';
import { ScriptComposer } from './components/ScriptComposer';
import { WaveformPlayer } from './components/WaveformPlayer';
import { VoiceCatalogView } from './components/VoiceCatalogView';
import { HistoryView } from './components/HistoryView';
import { GuideView } from './components/GuideView';
import { RecentTakesPanel } from './components/RecentTakesPanel';
import { BlobBackdrop } from './components/BlobBackdrop';
import {
  DEFAULT_DIALOGUE_LINES,
  SINGLE_SAMPLES,
  STYLE_PRESETS,
  VOICE_PROFILES,
} from './data/voices';
import type {
  DialogueLine,
  EngineTier,
  ExportFormat,
  HistoryTake,
  SpeakerConfig,
  StudioMode,
  VoiceProfile,
} from './types/voice';
import { loadHistoryTakes, saveHistoryTakes } from './utils/historyStore';
import { parseSrtToPlainText, splitTextIntoChunks } from './utils/textChunker';
import {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  concatenateWavBuffers,
  extractWaveformPeaks,
  parseWavHeader,
} from './utils/wavUtils';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveNavView>('studio');
  const [mode, setMode] = useState<StudioMode>('single');

  const [selectedVoice, setSelectedVoice] = useState<VoiceProfile>(VOICE_PROFILES[0]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(STYLE_PRESETS[2].id);
  const [customStyle, setCustomStyle] = useState<string>(STYLE_PRESETS[2].prompt);
  const [engine, setEngine] = useState<EngineTier>('studio');
  const [speed, setSpeed] = useState<number>(1.0);
  const [pitchSemitones, setPitchSemitones] = useState<number>(0);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('wav');

  const [singleText, setSingleText] = useState<string>(SINGLE_SAMPLES[0].text);
  const [dialogueLines, setDialogueLines] = useState<DialogueLine[]>(DEFAULT_DIALOGUE_LINES);
  const [speakerA, setSpeakerA] = useState<SpeakerConfig>({
    name: 'Alex',
    voiceId: 'puck-host',
    voiceName: 'Puck',
    style: 'Enthusiastic, bright podcast host',
  });
  const [speakerB, setSpeakerB] = useState<SpeakerConfig>({
    name: 'Sam',
    voiceId: 'kore-narrator',
    voiceName: 'Kore',
    style: 'Curious, articulate co-host',
  });

  const [historyTakes, setHistoryTakes] = useState<HistoryTake[]>(() => loadHistoryTakes());
  const [activeTakeId, setActiveTakeId] = useState<string | null>(() => {
    const initial = loadHistoryTakes();
    return initial[0]?.id ?? null;
  });
  const [autoPlaySignal, setAutoPlaySignal] = useState<number>(0);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState<string | null>(null);
  const [isPolishing, setIsPolishing] = useState(false);
  const [auditioningVoiceId, setAuditioningVoiceId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const auditionCacheRef = useRef<Map<string, HistoryTake>>(new Map());

  useEffect(() => {
    saveHistoryTakes(historyTakes);
  }, [historyTakes]);

  const activeTake =
    historyTakes.find((t) => t.id === activeTakeId) ??
    Array.from(auditionCacheRef.current.values()).find((t) => t.id === activeTakeId) ??
    null;

  const handleSelectVoice = (voice: VoiceProfile) => {
    setSelectedVoice(voice);
    setSelectedPresetId('custom');
    setCustomStyle(voice.defaultStyle);
    setActiveView('studio');
  };

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = STYLE_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setCustomStyle(preset.prompt);
    }
  };

  const handleLoadSingleSample = (sampleId: string) => {
    const sample = SINGLE_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    setSingleText(sample.text);
    setErrorMessage(null);
    const preset = STYLE_PRESETS.find((p) => p.id === sample.styleId);
    if (preset) {
      setSelectedPresetId(preset.id);
      setCustomStyle(preset.prompt);
    }
  };

  const handleImportFile = async (file: File) => {
    try {
      const content = await file.text();
      const lower = file.name.toLowerCase();
      const extracted = lower.endsWith('.srt') ? parseSrtToPlainText(content) : content.trim();
      if (!extracted) {
        setErrorMessage(`The file "${file.name}" appears to be empty.`);
        return;
      }
      setMode('single');
      setSingleText(extracted);
      setActiveView('studio');
      setErrorMessage(null);
    } catch {
      setErrorMessage('Could not read the selected file.');
    }
  };

  const handlePolishScript = async () => {
    if (!singleText.trim() || isPolishing) return;
    setIsPolishing(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/tts/polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: singleText, addBreaths: true }),
      });
      const data = (await res.json()) as { polishedText?: string; error?: string };
      if (!res.ok || !data.polishedText) {
        throw new Error(data.error || 'Could not polish script.');
      }
      setSingleText(data.polishedText);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Speech polishing failed.');
    } finally {
      setIsPolishing(false);
    }
  };

  const handleAuditionVoice = async (voice: VoiceProfile) => {
    const cached = auditionCacheRef.current.get(voice.id);
    if (cached) {
      setActiveTakeId(cached.id);
      setAutoPlaySignal((s) => s + 1);
      return;
    }

    setAuditioningVoiceId(voice.id);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'single',
          engine: 'studio',
          text: voice.sampleLine,
          voiceName: voice.voiceName,
          style: voice.defaultStyle,
        }),
      });
      const data = (await res.json()) as { audioBase64?: string; error?: string };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Voice audition failed.');
      }

      const wavBuffer = base64ToArrayBuffer(data.audioBase64);
      const meta = parseWavHeader(wavBuffer);
      const peaks = extractWaveformPeaks(wavBuffer, 72);

      const auditionTake: HistoryTake = {
        id: `audition-${voice.id}`,
        title: `Audition — ${voice.displayName}`,
        mode: 'single',
        engine: 'studio',
        voiceSummary: `${voice.displayName} · ${voice.register}`,
        styleSummary: voice.defaultStyle,
        scriptPreview: voice.sampleLine,
        fullText: voice.sampleLine,
        createdAt: Date.now(),
        durationSec: meta.durationSec,
        speed: 1.0,
        pitchSemitones: 0,
        peaks,
        audioBase64: data.audioBase64,
      };

      auditionCacheRef.current.set(voice.id, auditionTake);
      setActiveTakeId(auditionTake.id);
      setAutoPlaySignal((s) => s + 1);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Audition failed.');
    } finally {
      setAuditioningVoiceId(null);
    }
  };

  const handleGenerate = async () => {
    if (isGenerating) return;
    setErrorMessage(null);

    if (mode === 'single') {
      const trimmed = singleText.trim();
      if (!trimmed) {
        setErrorMessage('Enter or paste a script before generating speech.');
        return;
      }

      const chunks = splitTextIntoChunks(trimmed, 1200);
      setIsGenerating(true);

      try {
        const wavBuffers: ArrayBuffer[] = [];

        for (let i = 0; i < chunks.length; i++) {
          setGenerationProgress(
            chunks.length > 1
              ? `Synthesizing chunk ${i + 1} of ${chunks.length}...`
              : 'Synthesizing natural voice...',
          );

          const res = await fetch('/api/tts/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mode: 'single',
              engine,
              text: chunks[i],
              voiceName: selectedVoice.voiceName,
              style: customStyle.trim() || selectedVoice.defaultStyle,
            }),
          });

          const data = (await res.json()) as { audioBase64?: string; error?: string };
          if (!res.ok || !data.audioBase64) {
            throw new Error(data.error || 'Voice generation failed.');
          }
          wavBuffers.push(base64ToArrayBuffer(data.audioBase64));
        }

        const merged = concatenateWavBuffers(wavBuffers);
        const meta = parseWavHeader(merged);
        const peaks = extractWaveformPeaks(merged, 72);
        const mergedBase64 = arrayBufferToBase64(merged);

        const snippet = trimmed
          .replace(/<[^>]+>/g, '')
          .replace(/\s+/g, ' ')
          .slice(0, 42)
          .trim();

        const newTake: HistoryTake = {
          id: `take-${Date.now()}`,
          title: `${snippet || 'Voice Take'}${trimmed.length > 42 ? '...' : ''}`,
          mode: 'single',
          engine,
          voiceSummary: `${selectedVoice.displayName} · ${selectedVoice.register}`,
          styleSummary: customStyle.trim() || selectedVoice.defaultStyle,
          scriptPreview: trimmed.slice(0, 140),
          fullText: trimmed,
          createdAt: Date.now(),
          durationSec: meta.durationSec,
          speed,
          pitchSemitones,
          peaks,
          audioBase64: mergedBase64,
        };

        setHistoryTakes((prev) => [newTake, ...prev]);
        setActiveTakeId(newTake.id);
        setAutoPlaySignal((s) => s + 1);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Speech generation failed.');
      } finally {
        setIsGenerating(false);
        setGenerationProgress(null);
      }
      return;
    }

    const validLines = dialogueLines.filter((l) => l.text.trim().length > 0);
    if (validLines.length === 0) {
      setErrorMessage('Add at least one non-empty dialogue line before generating.');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress('Synthesizing dual-speaker dialogue...');

    try {
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'dialogue',
          engine: 'studio',
          speakerA,
          speakerB,
          lines: validLines,
        }),
      });
      const data = (await res.json()) as { audioBase64?: string; error?: string };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Dialogue generation failed.');
      }

      const wavBuffer = base64ToArrayBuffer(data.audioBase64);
      const meta = parseWavHeader(wavBuffer);
      const peaks = extractWaveformPeaks(wavBuffer, 72);
      const preview = validLines.map((l) => l.text.trim()).join(' ').slice(0, 140);

      const newTake: HistoryTake = {
        id: `take-${Date.now()}`,
        title: `${speakerA.name} & ${speakerB.name} Dialogue`,
        mode: 'dialogue',
        engine: 'studio',
        voiceSummary: `${speakerA.voiceName} + ${speakerB.voiceName}`,
        styleSummary: 'Dual-speaker studio dialogue',
        scriptPreview: preview,
        fullText: validLines
          .map((l) => `${l.speakerSlot === 'A' ? speakerA.name : speakerB.name}: ${l.text}`)
          .join('\n'),
        dialogueLines: validLines,
        speakerA,
        speakerB,
        createdAt: Date.now(),
        durationSec: meta.durationSec,
        speed,
        pitchSemitones,
        peaks,
        audioBase64: data.audioBase64,
      };

      setHistoryTakes((prev) => [newTake, ...prev]);
      setActiveTakeId(newTake.id);
      setAutoPlaySignal((s) => s + 1);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Dialogue generation failed.');
    } finally {
      setIsGenerating(false);
      setGenerationProgress(null);
    }
  };

  const handlePlayTake = (take: HistoryTake) => {
    setActiveTakeId(take.id);
    setAutoPlaySignal((s) => s + 1);
  };

  const handleLoadTakeIntoStudio = (take: HistoryTake) => {
    if (take.mode === 'dialogue' && take.dialogueLines) {
      setMode('dialogue');
      setDialogueLines(take.dialogueLines);
      if (take.speakerA) setSpeakerA(take.speakerA);
      if (take.speakerB) setSpeakerB(take.speakerB);
    } else {
      setMode('single');
      setSingleText(take.fullText);
      setCustomStyle(take.styleSummary);
    }
    setActiveTakeId(take.id);
    setActiveView('studio');
    setErrorMessage(null);
  };

  const handleDeleteTake = (id: string) => {
    setHistoryTakes((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeTakeId === id) {
        setActiveTakeId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F6F4FF] text-indigo-950 overflow-x-hidden">
      <BlobBackdrop />

      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onImportFile={handleImportFile}
      />

      <main className="relative z-10 flex-1 flex flex-col">
        {activeView === 'studio' && (
          <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 flex-1 flex flex-col lg:flex-row gap-6 lg:gap-7">
            <VoiceConfigRail
              mode={mode}
              selectedVoice={selectedVoice}
              onSelectVoice={handleSelectVoice}
              onOpenVoiceCatalog={() => setActiveView('voices')}
              onAuditionVoice={handleAuditionVoice}
              auditioningVoiceId={auditioningVoiceId}
              selectedPresetId={selectedPresetId}
              onSelectPreset={handleSelectPreset}
              customStyle={customStyle}
              onChangeCustomStyle={(val) => {
                setCustomStyle(val);
                setSelectedPresetId('custom');
              }}
              engine={engine}
              onChangeEngine={setEngine}
              speed={speed}
              onChangeSpeed={setSpeed}
              pitchSemitones={pitchSemitones}
              onChangePitch={setPitchSemitones}
              exportFormat={exportFormat}
              onChangeExportFormat={setExportFormat}
              speakerA={speakerA}
              speakerB={speakerB}
              onChangeSpeakerA={setSpeakerA}
              onChangeSpeakerB={setSpeakerB}
            />

            <div className="order-1 lg:order-2 flex-1 min-w-0 flex flex-col gap-5">
              <div className="flex flex-col gap-1 px-1">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-indigo-950">
                  Natural Voice Studio
                </h1>
                <p className="text-sm text-slate-600 max-w-2xl">
                  Write scripts with natural breath and emotion cues, direct dual-speaker conversations, and export lossless 24kHz audio.
                </p>
              </div>

              <ScriptComposer
                mode={mode}
                onChangeMode={(nextMode) => {
                  setMode(nextMode);
                  setErrorMessage(null);
                }}
                singleText={singleText}
                onChangeSingleText={setSingleText}
                onLoadSingleSample={handleLoadSingleSample}
                dialogueLines={dialogueLines}
                onChangeDialogueLines={setDialogueLines}
                speakerA={speakerA}
                speakerB={speakerB}
                speed={speed}
                isGenerating={isGenerating}
                generationProgress={generationProgress}
                isPolishing={isPolishing}
                errorMessage={errorMessage}
                onDismissError={() => setErrorMessage(null)}
                onPolishScript={handlePolishScript}
                onGenerate={handleGenerate}
              />

              <WaveformPlayer
                take={activeTake}
                exportFormat={exportFormat}
                playbackSpeed={speed}
                pitchSemitones={pitchSemitones}
                autoPlaySignal={autoPlaySignal}
              />

              <RecentTakesPanel
                takes={historyTakes}
                activeTakeId={activeTakeId}
                onPlayTake={handlePlayTake}
                onLoadTake={handleLoadTakeIntoStudio}
                onDeleteTake={handleDeleteTake}
                onViewAll={() => setActiveView('history')}
              />
            </div>
          </div>
        )}

        {activeView === 'voices' && (
          <div className="flex-1 flex flex-col gap-2">
            <VoiceCatalogView
              selectedVoiceId={selectedVoice.id}
              onSelectVoice={handleSelectVoice}
              onAuditionVoice={handleAuditionVoice}
              auditioningVoiceId={auditioningVoiceId}
            />
            {activeTake && (
              <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                <WaveformPlayer
                  take={activeTake}
                  exportFormat={exportFormat}
                  playbackSpeed={speed}
                  pitchSemitones={pitchSemitones}
                  autoPlaySignal={autoPlaySignal}
                />
              </div>
            )}
          </div>
        )}

        {activeView === 'history' && (
          <div className="flex-1 flex flex-col gap-2">
            <HistoryView
              takes={historyTakes}
              activeTakeId={activeTakeId}
              exportFormat={exportFormat}
              onPlayTake={handlePlayTake}
              onLoadIntoStudio={handleLoadTakeIntoStudio}
              onDeleteTake={handleDeleteTake}
              onGoToStudio={() => setActiveView('studio')}
            />
            {activeTake && (
              <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                <WaveformPlayer
                  take={activeTake}
                  exportFormat={exportFormat}
                  playbackSpeed={speed}
                  pitchSemitones={pitchSemitones}
                  autoPlaySignal={autoPlaySignal}
                />
              </div>
            )}
          </div>
        )}

        {activeView === 'guide' && (
          <GuideView
            onReturnToStudio={() => setActiveView('studio')}
            studioMode={mode}
            speakerAName={speakerA.name}
            speakerBName={speakerB.name}
            draftText={
              mode === 'single'
                ? singleText
                : dialogueLines
                    .map((l) => `${l.speakerSlot === 'A' ? speakerA.name : speakerB.name}: ${l.text}`)
                    .join('\n')
            }
          />
        )}
      </main>
    </div>
  );
}
