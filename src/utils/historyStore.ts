import type { HistoryTake } from '../types/voice';
import { createDemoHarmonicWavBase64, extractWaveformPeaks, base64ToArrayBuffer } from './wavUtils';

const STORAGE_KEY = 'cadence_studio_history_v1';
const SEEDED_FLAG = 'cadence_studio_seeded_v1';
const MAX_LOCAL_TAKES = 18;

export function createSeedTakes(): HistoryTake[] {
  const demoAudio = createDemoHarmonicWavBase64(2.4, 24000);
  const peaks = extractWaveformPeaks(base64ToArrayBuffer(demoAudio), 72);

  return [
    {
      id: 'demo-take-1',
      title: 'Editorial Essay — Kore',
      mode: 'single',
      engine: 'studio',
      voiceSummary: 'Kore · Warm Alto',
      styleSummary: 'Documentary narrator',
      scriptPreview:
        'Good audio does not feel synthesized; it feels present. When pacing, emphasis, and breath align with meaning...',
      fullText:
        'Good audio does not feel synthesized; it feels present. <breath> When pacing, emphasis, and breath align with meaning, listeners stop noticing the technology and simply lean into the story.',
      createdAt: Date.now() - 1000 * 60 * 14,
      durationSec: 2.4,
      speed: 1.0,
      pitchSemitones: 0,
      peaks,
      isDemo: true,
      audioBase64: demoAudio,
    },
  ];
}

export function loadHistoryTakes(): HistoryTake[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HistoryTake[];
      if (Array.isArray(parsed)) return parsed;
    }
    const alreadySeeded = localStorage.getItem(SEEDED_FLAG);
    if (!alreadySeeded) {
      const seeds = createSeedTakes();
      saveHistoryTakes(seeds);
      localStorage.setItem(SEEDED_FLAG, '1');
      return seeds;
    }
    return [];
  } catch {
    return createSeedTakes();
  }
}

export function saveHistoryTakes(takes: HistoryTake[]): void {
  try {
    // Keep newest MAX_LOCAL_TAKES to avoid exceeding localStorage quota on long WAV clips
    let bounded = takes.slice(0, MAX_LOCAL_TAKES);
    while (bounded.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bounded));
        return;
      } catch {
        // Evict oldest clip if storage quota is tight
        bounded = bounded.slice(0, -1);
      }
    }
    localStorage.setItem(STORAGE_KEY, '[]');
  } catch {
    // Ignore storage unavailability in strict private contexts
  }
}
