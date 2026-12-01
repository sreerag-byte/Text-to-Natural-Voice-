import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseWavHeader,
  concatenateWavBuffers,
  extractWaveformPeaks,
  encodeWavFromFloat32,
  createSilentWavBuffer,
  extractRawPcm,
} from './wavUtils';

test('createSilentWavBuffer produces valid 24kHz 16-bit mono RIFF WAV', () => {
  const buf = createSilentWavBuffer(0.5, 24000);
  const meta = parseWavHeader(buf);
  assert.equal(meta.sampleRate, 24000);
  assert.equal(meta.numChannels, 1);
  assert.equal(meta.bitsPerSample, 16);
  assert.equal(meta.dataOffset, 44);
  assert.equal(meta.dataLength, 24000); // 0.5s * 24000 * 2 bytes
  assert.equal(meta.durationSec, 0.5);
});

test('concatenateWavBuffers merges payloads and updates RIFF header sizes', () => {
  const clipA = encodeWavFromFloat32(new Float32Array([0.5, -0.5, 0.25]), 24000);
  const clipB = encodeWavFromFloat32(new Float32Array([0.1, -0.2]), 24000);
  const merged = concatenateWavBuffers([clipA, clipB]);
  const meta = parseWavHeader(merged);
  assert.equal(meta.dataLength, 10); // (3 + 2) samples * 2 bytes
  assert.equal(merged.byteLength, 54);
});

test('extractWaveformPeaks returns requested bar count bounded between 0 and 1', () => {
  const samples = new Float32Array(2400);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.sin(i * 0.1) * 0.8;
  }
  const wav = encodeWavFromFloat32(samples, 24000);
  const peaks = extractWaveformPeaks(wav, 32);
  assert.equal(peaks.length, 32);
  for (const peak of peaks) {
    assert.ok(peak >= 0.06 && peak <= 1);
  }
});

test('extractRawPcm strips 44-byte RIFF header cleanly', () => {
  const wav = createSilentWavBuffer(0.25, 24000);
  const pcm = extractRawPcm(wav);
  assert.equal(pcm.byteLength, wav.byteLength - 44);
});
