import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Download,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ExportFormat, HistoryTake } from '../types/voice';
import { formatDurationClock } from '../utils/textChunker';
import {
  base64ToArrayBuffer,
  encodeWavFromFloat32,
  extractRawPcm,
} from '../utils/wavUtils';

interface WaveformPlayerProps {
  take: HistoryTake | null;
  exportFormat: ExportFormat;
  playbackSpeed: number;
  pitchSemitones: number;
  autoPlaySignal: number;
}

/**
 * Applies pitch trim (in semitones) and optional rate adjustment via Web Audio OfflineAudioContext
 * so Pitch Trim genuinely affects playback and exported audio files.
 */
async function renderPitchShiftedWav(
  wavBuffer: ArrayBuffer,
  pitchSemitones: number,
): Promise<ArrayBuffer> {
  if (pitchSemitones === 0 || typeof window === 'undefined') {
    return wavBuffer;
  }
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const OfflineCtx = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  if (!AudioCtx || !OfflineCtx) {
    return wavBuffer;
  }

  try {
    const tempCtx = new AudioCtx();
    const decoded = await tempCtx.decodeAudioData(wavBuffer.slice(0));
    await tempCtx.close().catch(() => {});

    const pitchRatio = Math.pow(2, pitchSemitones / 12);
    const outLength = Math.max(1, Math.round(decoded.length / pitchRatio));
    const offline = new OfflineCtx(1, outLength, decoded.sampleRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.playbackRate.value = pitchRatio;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    return encodeWavFromFloat32(rendered.getChannelData(0), rendered.sampleRate);
  } catch {
    return wavBuffer;
  }
}

export function WaveformPlayer({
  take,
  exportFormat,
  playbackSpeed,
  pitchSemitones,
  autoPlaySignal,
}: WaveformPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [localSpeed, setLocalSpeed] = useState<number>(playbackSpeed);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const processedWavRef = useRef<ArrayBuffer | null>(null);

  useEffect(() => {
    setLocalSpeed(playbackSpeed);
  }, [playbackSpeed]);

  // Load current take (and apply pitch trim if non-zero)
  useEffect(() => {
    let cancelled = false;

    const cleanupUrl = () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };

    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    setIsPlaying(false);
    setCurrentTime(0);

    if (!take || !take.audioBase64) {
      cleanupUrl();
      processedWavRef.current = null;
      audio.removeAttribute('src');
      setDuration(0);
      return;
    }

    const loadBuffer = async () => {
      try {
        const rawBuf = base64ToArrayBuffer(take.audioBase64);
        const finalBuf = await renderPitchShiftedWav(rawBuf, pitchSemitones);
        if (cancelled) return;

        processedWavRef.current = finalBuf;
        cleanupUrl();
        const blob = new Blob([finalBuf], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;
        audio.src = url;
        audio.playbackRate = localSpeed;
        audio.muted = isMuted;
        setDuration(take.durationSec / Math.pow(2, pitchSemitones / 12));
      } catch {
        if (!cancelled) setDuration(take?.durationSec ?? 0);
      }
    };

    void loadBuffer();

    return () => {
      cancelled = true;
      cleanupUrl();
    };
  }, [take?.id, take?.audioBase64, pitchSemitones]);

  // Sync speed & mute without reloading audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = localSpeed;
      audioRef.current.muted = isMuted;
    }
  }, [localSpeed, isMuted]);

  // Auto-play when a new take is generated or auditioned
  useEffect(() => {
    if (autoPlaySignal > 0 && take && audioRef.current) {
      const timer = setTimeout(() => {
        if (!audioRef.current) return;
        audioRef.current.currentTime = 0;
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [autoPlaySignal, take?.id]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !take) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const seekTo = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio || !take) return;
    const targetMax = duration || take.durationSec || 1;
    const clamped = Math.max(0, Math.min(targetMax, nextTime));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const handleDownload = async () => {
    if (!take) return;
    const wavBuf =
      processedWavRef.current ??
      (await renderPitchShiftedWav(base64ToArrayBuffer(take.audioBase64), pitchSemitones));
    const payload = exportFormat === 'pcm' ? extractRawPcm(wavBuf) : wavBuf;
    const mime = exportFormat === 'pcm' ? 'application/octet-stream' : 'audio/wav';
    const ext = exportFormat === 'pcm' ? 'pcm' : 'wav';
    const safeTitle =
      take.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'cadence-voice';

    const blob = new Blob([payload], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeTitle}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const totalDuration = duration || take?.durationSec || 0;
  const progressRatio = totalDuration > 0 ? Math.min(1, currentTime / totalDuration) : 0;
  const peaks = take?.peaks ?? Array.from({ length: 72 }, () => 0.12);

  return (
    <section
      aria-label="Audio playback studio"
      data-testid="waveform-player"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col gap-3"
    >
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setDuration(audioRef.current.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      {/* Metadata strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          {take ? (
            <>
              <span className="font-semibold text-slate-900 truncate max-w-[220px] sm:max-w-sm">
                {take.title}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{take.voiceSummary}</span>
              {take.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-500">Demo Chime Preview</span>
                </>
              )}
              {pitchSemitones !== 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {pitchSemitones > 0 ? `+${pitchSemitones}` : pitchSemitones} st
                  </span>
                </>
              )}
            </>
          ) : (
            <span className="text-slate-500">
              Generate speech or select a take from History to inspect and download audio.
            </span>
          )}
        </div>

        <div className="font-mono tabular-nums text-xs text-slate-600 shrink-0">
          {formatDurationClock(currentTime)} / {formatDurationClock(totalDuration)}
        </div>
      </div>

      {/* Controls + Interactive Waveform */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => seekTo(currentTime - 5)}
            disabled={!take}
            aria-label="Rewind 5 seconds"
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            disabled={!take}
            aria-label={isPlaying ? 'Pause playback' : 'Play audio'}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => seekTo(currentTime + 5)}
            disabled={!take}
            aria-label="Forward 5 seconds"
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-colors"
          >
            <RotateCw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Waveform Scrubber */}
        <div className="flex-1 relative h-12 flex items-center select-none">
          <div
            className="w-full h-10 flex items-center gap-[2px] cursor-pointer"
            onClick={(e) => {
              if (!take || totalDuration <= 0) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              seekTo(ratio * totalDuration);
            }}
          >
            {peaks.map((peak, idx) => {
              const barRatio = idx / peaks.length;
              const isPlayed = take && barRatio <= progressRatio;
              return (
                <div
                  key={idx}
                  className={`flex-1 rounded-full transition-colors duration-100 ${
                    !take
                      ? 'bg-slate-200'
                      : isPlayed
                        ? 'bg-blue-600'
                        : 'bg-slate-300 hover:bg-slate-400'
                  }`}
                  style={{ height: `${Math.max(16, Math.round(peak * 100))}%` }}
                />
              );
            })}
          </div>
          <input
            type="range"
            min={0}
            max={totalDuration || 1}
            step={0.05}
            value={currentTime}
            disabled={!take}
            onChange={(e) => seekTo(parseFloat(e.target.value))}
            aria-label="Audio timeline scrubber"
            className="sr-only"
          />
        </div>

        {/* Speed, Mute, Download */}
        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const steps = [0.75, 1.0, 1.25, 1.5];
              const idx = steps.findIndex((s) => Math.abs(s - localSpeed) < 0.05);
              setLocalSpeed(steps[(idx + 1) % steps.length]);
            }}
            disabled={!take}
            aria-label="Cycle playback speed"
            className="px-2.5 py-1.5 text-xs font-mono tabular-nums font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            {localSpeed.toFixed(2)}x
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            disabled={!take}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={!take}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download {exportFormat.toUpperCase()}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
