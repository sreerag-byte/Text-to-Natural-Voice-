import React from 'react';
import { Volume2, SlidersHorizontal, Loader2, ChevronRight } from 'lucide-react';
import type {
  EngineTier,
  ExportFormat,
  PrebuiltVoiceName,
  SpeakerConfig,
  StudioMode,
  VoiceProfile,
} from '../types/voice';
import { STYLE_PRESETS, VOICE_PROFILES } from '../data/voices';
import { VoiceBlobAvatar } from './VoiceBlobAvatar';

interface VoiceConfigRailProps {
  mode: StudioMode;
  selectedVoice: VoiceProfile;
  onSelectVoice: (voice: VoiceProfile) => void;
  onOpenVoiceCatalog: () => void;
  onAuditionVoice: (voice: VoiceProfile) => void;
  auditioningVoiceId: string | null;
  selectedPresetId: string;
  onSelectPreset: (presetId: string) => void;
  customStyle: string;
  onChangeCustomStyle: (val: string) => void;
  engine: EngineTier;
  onChangeEngine: (engine: EngineTier) => void;
  speed: number;
  onChangeSpeed: (speed: number) => void;
  pitchSemitones: number;
  onChangePitch: (pitch: number) => void;
  exportFormat: ExportFormat;
  onChangeExportFormat: (fmt: ExportFormat) => void;
  speakerA: SpeakerConfig;
  speakerB: SpeakerConfig;
  onChangeSpeakerA: (next: SpeakerConfig) => void;
  onChangeSpeakerB: (next: SpeakerConfig) => void;
}

const PREBUILT_OPTIONS: { value: PrebuiltVoiceName; label: string }[] = [
  { value: 'Kore', label: 'Kore · Warm Alto' },
  { value: 'Puck', label: 'Puck · Bright Tenor' },
  { value: 'Charon', label: 'Charon · Deep Baritone' },
  { value: 'Fenrir', label: 'Fenrir · Textured Bass' },
  { value: 'Zephyr', label: 'Zephyr · Crisp Soprano' },
];

export function VoiceConfigRail({
  mode,
  selectedVoice,
  onSelectVoice,
  onOpenVoiceCatalog,
  onAuditionVoice,
  auditioningVoiceId,
  selectedPresetId,
  onSelectPreset,
  customStyle,
  onChangeCustomStyle,
  engine,
  onChangeSpeed,
  speed,
  pitchSemitones,
  onChangePitch,
  exportFormat,
  onChangeExportFormat,
  onChangeEngine,
  speakerA,
  speakerB,
  onChangeSpeakerA,
  onChangeSpeakerB,
}: VoiceConfigRailProps) {
  const isAuditioning = auditioningVoiceId === selectedVoice.id;

  return (
    <aside
      aria-label="Voice and acoustic settings"
      className="order-2 lg:order-1 w-full lg:w-[340px] xl:w-[360px] shrink-0 clay-surface blob-card-a p-5 sm:p-6 flex flex-col gap-5 self-start animate-soft-enter"
    >
      {mode === 'single' ? (
        <>
          {/* Voice Selection */}
          <section className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-indigo-950">
                Voice Persona
              </h2>
              <button
                type="button"
                onClick={onOpenVoiceCatalog}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Browse Catalog</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Dynamic angled soft-3D voice mascot card */}
            <div className="clay-inset rounded-[24px_18px_26px_20px] p-3.5 flex items-center justify-between gap-3 -rotate-[0.7deg] hover:rotate-0 transition-transform duration-200">
              <div className="flex items-center gap-3 min-w-0">
                <VoiceBlobAvatar voiceName={selectedVoice.voiceName} size="md" animated />
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-indigo-950 truncate">
                    {selectedVoice.displayName}
                  </div>
                  <div className="text-xs text-slate-600 truncate mt-0.5">
                    {selectedVoice.register} · {selectedVoice.voiceName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAuditionVoice(selectedVoice)}
                disabled={isAuditioning}
                aria-label={`Audition ${selectedVoice.displayName} voice`}
                className="clay-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[14px_12px_16px_12px] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isAuditioning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                )}
                <span>{isAuditioning ? 'Loading' : 'Audition'}</span>
              </button>
            </div>

            <div>
              <label htmlFor="quick-voice-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quick Switch Voice
              </label>
              <select
                id="quick-voice-select"
                value={selectedVoice.id}
                onChange={(e) => {
                  const found = VOICE_PROFILES.find((v) => v.id === e.target.value);
                  if (found) {
                    onSelectVoice(found);
                  }
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white/90 border-2 border-indigo-100 rounded-[16px_14px_18px_14px] text-indigo-950 shadow-xs focus:outline-none focus:border-indigo-400"
              >
                {VOICE_PROFILES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.displayName} — {v.register}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <div className="h-px bg-gradient-to-r from-transparent via-indigo-200/70 to-transparent" />

          {/* Delivery Style */}
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-sm font-semibold text-indigo-950">
              Delivery Direction
            </h2>
            <div>
              <label htmlFor="style-preset-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Style Preset
              </label>
              <select
                id="style-preset-select"
                value={selectedPresetId}
                onChange={(e) => onSelectPreset(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white/90 border-2 border-indigo-100 rounded-[16px_14px_18px_14px] text-indigo-950 shadow-xs focus:outline-none focus:border-indigo-400"
              >
                {STYLE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
                <option value="custom">Custom Direction</option>
              </select>
            </div>

            <div>
              <label htmlFor="custom-style-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Voice Direction Prompt
              </label>
              <textarea
                id="custom-style-input"
                rows={2}
                value={customStyle}
                onChange={(e) => onChangeCustomStyle(e.target.value)}
                placeholder="e.g. Warm British storyteller in a quiet studio, gentle smile..."
                className="w-full px-3.5 py-2.5 text-xs leading-relaxed clay-inset rounded-[18px_14px_20px_16px] text-indigo-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 resize-none"
              />
            </div>
          </section>
        </>
      ) : (
        /* Dual-Speaker Dialogue Configuration */
        <section className="flex flex-col gap-4">
          <h2 className="font-display text-sm font-semibold text-indigo-950">
            Dialogue Cast (2 Speakers)
          </h2>

          {/* Speaker A */}
          <div className="clay-inset rounded-[24px_18px_26px_20px] p-3.5 flex flex-col gap-2.5 -rotate-[0.6deg] hover:rotate-0 transition-transform duration-200">
            <div className="flex items-center gap-2">
              <VoiceBlobAvatar voiceName={speakerA.voiceName} size="sm" animated />
              <div className="font-display text-xs font-bold text-indigo-950">Speaker A</div>
            </div>
            <div className="grid grid-cols-[1fr_1.45fr] gap-2">
              <div>
                <label htmlFor="speaker-a-name" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Name
                </label>
                <input
                  id="speaker-a-name"
                  type="text"
                  value={speakerA.name}
                  onChange={(e) => onChangeSpeakerA({ ...speakerA, name: e.target.value })}
                  maxLength={24}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-indigo-100 rounded-xl text-indigo-950 focus:outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label htmlFor="speaker-a-voice" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Voice
                </label>
                <select
                  id="speaker-a-voice"
                  value={speakerA.voiceName}
                  onChange={(e) =>
                    onChangeSpeakerA({
                      ...speakerA,
                      voiceName: e.target.value as PrebuiltVoiceName,
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-indigo-100 rounded-xl text-indigo-950 focus:outline-none focus:border-indigo-400"
                >
                  {PREBUILT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="speaker-a-style" className="block text-[11px] font-semibold text-slate-600 mb-1">
                Direction
              </label>
              <input
                id="speaker-a-style"
                type="text"
                value={speakerA.style}
                onChange={(e) => onChangeSpeakerA({ ...speakerA, style: e.target.value })}
                placeholder="Enthusiastic, bright podcast host"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-indigo-100 rounded-xl text-indigo-950 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Speaker B */}
          <div className="clay-inset rounded-[20px_26px_18px_24px] p-3.5 flex flex-col gap-2.5 rotate-[0.6deg] hover:rotate-0 transition-transform duration-200">
            <div className="flex items-center gap-2">
              <VoiceBlobAvatar voiceName={speakerB.voiceName} size="sm" animated />
              <div className="font-display text-xs font-bold text-indigo-950">Speaker B</div>
            </div>
            <div className="grid grid-cols-[1fr_1.45fr] gap-2">
              <div>
                <label htmlFor="speaker-b-name" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Name
                </label>
                <input
                  id="speaker-b-name"
                  type="text"
                  value={speakerB.name}
                  onChange={(e) => onChangeSpeakerB({ ...speakerB, name: e.target.value })}
                  maxLength={24}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-indigo-100 rounded-xl text-indigo-950 focus:outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label htmlFor="speaker-b-voice" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Voice
                </label>
                <select
                  id="speaker-b-voice"
                  value={speakerB.voiceName}
                  onChange={(e) =>
                    onChangeSpeakerB({
                      ...speakerB,
                      voiceName: e.target.value as PrebuiltVoiceName,
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-indigo-100 rounded-xl text-indigo-950 focus:outline-none focus:border-indigo-400"
                >
                  {PREBUILT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="speaker-b-style" className="block text-[11px] font-semibold text-slate-600 mb-1">
                Direction
              </label>
              <input
                id="speaker-b-style"
                type="text"
                value={speakerB.style}
                onChange={(e) => onChangeSpeakerB({ ...speakerB, style: e.target.value })}
                placeholder="Curious, articulate co-host"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-indigo-100 rounded-xl text-indigo-950 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>
        </section>
      )}

      <div className="h-px bg-gradient-to-r from-transparent via-indigo-200/70 to-transparent" />

      {/* Acoustic & Engine Controls */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-1.5 text-indigo-950">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold">
            Acoustics &amp; Export
          </h2>
        </div>

        {mode === 'single' && (
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Voice Engine
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1.5 clay-inset rounded-[18px]">
              <button
                type="button"
                onClick={() => onChangeEngine('lite')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-[13px] transition-all whitespace-nowrap ${
                  engine === 'lite'
                    ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                    : 'text-slate-600 hover:text-indigo-950'
                }`}
              >
                Standard Fast
              </button>
              <button
                type="button"
                onClick={() => onChangeEngine('studio')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-[13px] transition-all whitespace-nowrap ${
                  engine === 'studio'
                    ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                    : 'text-slate-600 hover:text-indigo-950'
                }`}
              >
                Expressive Studio
              </button>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <label htmlFor="speed-slider" className="font-semibold text-slate-700">
              Speaking Speed
            </label>
            <span className="font-mono tabular-nums text-indigo-950 font-semibold">
              {speed.toFixed(2)}x
            </span>
          </div>
          <input
            id="speed-slider"
            type="range"
            min={0.75}
            max={1.5}
            step={0.05}
            value={speed}
            onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
            className="w-full clay-range cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums mt-1.5">
            <span>0.75x</span>
            <span>1.00x</span>
            <span>1.50x</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <label htmlFor="pitch-slider" className="font-semibold text-slate-700">
              Pitch Trim
            </label>
            <span className="font-mono tabular-nums text-indigo-950 font-semibold">
              {pitchSemitones > 0 ? `+${pitchSemitones}` : pitchSemitones} st
            </span>
          </div>
          <input
            id="pitch-slider"
            type="range"
            min={-4}
            max={4}
            step={1}
            value={pitchSemitones}
            onChange={(e) => onChangePitch(parseInt(e.target.value, 10))}
            className="w-full clay-range cursor-pointer"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">
            Download Format
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1.5 clay-inset rounded-[18px]">
            <button
              type="button"
              onClick={() => onChangeExportFormat('wav')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-[13px] transition-all whitespace-nowrap ${
                exportFormat === 'wav'
                  ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              WAV · 24kHz
            </button>
            <button
              type="button"
              onClick={() => onChangeExportFormat('pcm')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-[13px] transition-all whitespace-nowrap ${
                exportFormat === 'pcm'
                  ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              Raw PCM · 16-bit
            </button>
          </div>
        </div>
      </section>
    </aside>
  );
}
