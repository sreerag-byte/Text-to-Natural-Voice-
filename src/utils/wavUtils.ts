/**
 * Pure TypeScript WAV header parser, concatenator, peak extractor, and PCM utilities.
 * Designed for Gemini TTS 24kHz 16-bit mono RIFF WAV output.
 */

export interface WavMetadata {
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
  dataOffset: number;
  dataLength: number;
  durationSec: number;
}

export function parseWavHeader(buffer: ArrayBuffer): WavMetadata {
  if (buffer.byteLength < 44) {
    throw new Error('Invalid WAV buffer: smaller than 44-byte RIFF header.');
  }

  const view = new DataView(buffer);
  const riff = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3),
  );
  const wave = String.fromCharCode(
    view.getUint8(8),
    view.getUint8(9),
    view.getUint8(10),
    view.getUint8(11),
  );

  if (riff !== 'RIFF' || wave !== 'WAVE') {
    throw new Error('Invalid WAV buffer: missing RIFF/WAVE signature.');
  }

  let offset = 12;
  let numChannels = 1;
  let sampleRate = 24000;
  let bitsPerSample = 16;
  let dataOffset = 44;
  let dataLength = Math.max(0, buffer.byteLength - 44);

  while (offset + 8 <= buffer.byteLength) {
    const chunkId = String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3),
    );
    const chunkSize = view.getUint32(offset + 4, true);

    if (chunkId === 'fmt ') {
      numChannels = view.getUint16(offset + 10, true);
      sampleRate = view.getUint32(offset + 12, true);
      bitsPerSample = view.getUint16(offset + 22, true);
    } else if (chunkId === 'data') {
      dataOffset = offset + 8;
      dataLength = Math.min(chunkSize, buffer.byteLength - dataOffset);
      break;
    }

    offset += 8 + chunkSize + (chunkSize % 2);
  }

  const bytesPerSecond = sampleRate * numChannels * (bitsPerSample / 8);
  const durationSec = bytesPerSecond > 0 ? dataLength / bytesPerSecond : 0;

  return {
    sampleRate,
    numChannels,
    bitsPerSample,
    dataOffset,
    dataLength,
    durationSec,
  };
}

/**
 * Concatenates multiple unary WAV buffers cleanly by preserving the first
 * buffer's RIFF header and appending raw PCM payloads from subsequent buffers.
 */
export function concatenateWavBuffers(buffers: ArrayBuffer[]): ArrayBuffer {
  if (buffers.length === 0) {
    return createSilentWavBuffer(0.1);
  }
  if (buffers.length === 1) {
    return buffers[0].slice(0);
  }

  const parsed = buffers.map((b) => parseWavHeader(b));
  const firstMeta = parsed[0];

  const totalPcmBytes = parsed.reduce((acc, m) => acc + m.dataLength, 0);
  const out = new Uint8Array(44 + totalPcmBytes);
  const outView = new DataView(out.buffer);

  // Write canonical 44-byte RIFF/WAVE header matching the first clip's format
  writeAscii(out, 0, 'RIFF');
  outView.setUint32(4, 36 + totalPcmBytes, true);
  writeAscii(out, 8, 'WAVE');
  writeAscii(out, 12, 'fmt ');
  outView.setUint32(16, 16, true); // PCM fmt chunk size
  outView.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  outView.setUint16(22, firstMeta.numChannels, true);
  outView.setUint32(24, firstMeta.sampleRate, true);
  const byteRate =
    firstMeta.sampleRate * firstMeta.numChannels * (firstMeta.bitsPerSample / 8);
  const blockAlign = firstMeta.numChannels * (firstMeta.bitsPerSample / 8);
  outView.setUint32(28, byteRate, true);
  outView.setUint16(32, blockAlign, true);
  outView.setUint16(34, firstMeta.bitsPerSample, true);
  writeAscii(out, 36, 'data');
  outView.setUint32(40, totalPcmBytes, true);

  let writeOffset = 44;
  buffers.forEach((buf, idx) => {
    const meta = parsed[idx];
    const pcmSlice = new Uint8Array(buf, meta.dataOffset, meta.dataLength);
    out.set(pcmSlice, writeOffset);
    writeOffset += meta.dataLength;
  });

  return out.buffer;
}

export function extractWaveformPeaks(buffer: ArrayBuffer, barCount = 72): number[] {
  try {
    const meta = parseWavHeader(buffer);
    const sampleCount = Math.floor(meta.dataLength / 2);
    if (sampleCount <= 0 || barCount <= 0) {
      return Array.from({ length: Math.max(1, barCount) }, () => 0.12);
    }

    const view = new DataView(buffer, meta.dataOffset, meta.dataLength);
    const samplesPerBar = Math.max(1, Math.floor(sampleCount / barCount));
    const peaks: number[] = [];

    for (let i = 0; i < barCount; i++) {
      const start = i * samplesPerBar;
      const end = i === barCount - 1 ? sampleCount : Math.min(sampleCount, start + samplesPerBar);
      let maxAbs = 0;
      const step = Math.max(1, Math.floor((end - start) / 64));
      for (let s = start; s < end; s += step) {
        const val = Math.abs(view.getInt16(s * 2, true)) / 32768;
        if (val > maxAbs) maxAbs = val;
      }
      peaks.push(Math.max(0.06, Math.min(1, Number(maxAbs.toFixed(3)))));
    }
    return peaks;
  } catch {
    return Array.from({ length: Math.max(1, barCount) }, () => 0.15);
  }
}

export function extractRawPcm(buffer: ArrayBuffer): ArrayBuffer {
  const meta = parseWavHeader(buffer);
  return buffer.slice(meta.dataOffset, meta.dataOffset + meta.dataLength);
}

export function encodeWavFromFloat32(samples: Float32Array, sampleRate = 24000): ArrayBuffer {
  const dataLength = samples.length * 2;
  const out = new ArrayBuffer(44 + dataLength);
  const view = new DataView(out);
  const bytes = new Uint8Array(out);

  writeAscii(bytes, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeAscii(bytes, 8, 'WAVE');
  writeAscii(bytes, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(bytes, 36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return out;
}

export function createSilentWavBuffer(durationSec: number, sampleRate = 24000): ArrayBuffer {
  const numSamples = Math.max(1, Math.round(durationSec * sampleRate));
  const samples = new Float32Array(numSamples);
  return encodeWavFromFloat32(samples, sampleRate);
}

/**
 * Generates a gentle, pleasant warm studio chime WAV buffer for deterministic demo takes.
 */
export function createDemoHarmonicWavBase64(durationSec = 2.4, sampleRate = 24000): string {
  const numSamples = Math.round(durationSec * sampleRate);
  const samples = new Float32Array(numSamples);
  const freqs = [261.63, 329.63, 392.0, 523.25]; // C major 7th warm pad

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.min(1, t / 0.12) * Math.exp(-t * 1.35);
    let sum = 0;
    for (let f = 0; f < freqs.length; f++) {
      sum += Math.sin(2 * Math.PI * freqs[f] * t) * (0.22 / (f + 1));
    }
    samples[i] = sum * envelope;
  }

  const wav = encodeWavFromFloat32(samples, sampleRate);
  return arrayBufferToBase64(wav);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function writeAscii(target: Uint8Array, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    target[offset + i] = text.charCodeAt(i);
  }
}
