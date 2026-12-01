import test from 'node:test';
import assert from 'node:assert/strict';
import {
  splitTextIntoChunks,
  estimateSpeechStats,
  parseDialogueScript,
  serializeDialogueLines,
  parseSrtToPlainText,
  formatDurationClock,
} from './textChunker';

test('splitTextIntoChunks returns empty array on whitespace', () => {
  assert.deepEqual(splitTextIntoChunks('   \n\n  '), []);
});

test('splitTextIntoChunks keeps short text in single chunk', () => {
  const input = 'Hello world. This is a natural voice test.';
  assert.deepEqual(splitTextIntoChunks(input, 200), [input]);
});

test('splitTextIntoChunks splits long paragraphs cleanly at sentence boundaries', () => {
  const s1 = 'First sentence is deliberately clear and measured.';
  const s2 = 'Second sentence follows closely behind with natural pacing.';
  const s3 = 'Third sentence wraps up the thought cleanly.';
  const chunks = splitTextIntoChunks(`${s1} ${s2} ${s3}`, 65);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0], s1);
  assert.equal(chunks[1], s2);
  assert.equal(chunks[2], s3);
});

test('splitTextIntoChunks never splits inside vocal cue tags', () => {
  const input = 'Start talking right here <breath> and continue with |mhm| right after.';
  const chunks = splitTextIntoChunks(input, 32);
  for (const chunk of chunks) {
    const open = (chunk.match(/</g) ?? []).length;
    const close = (chunk.match(/>/g) ?? []).length;
    assert.equal(open, close);
    const pipes = (chunk.match(/\|/g) ?? []).length;
    assert.equal(pipes % 2, 0);
  }
});

test('estimateSpeechStats strips cue tags from word counts and scales by speed', () => {
  const text = 'One two three <breath> four five |mhm| six.';
  const normal = estimateSpeechStats(text, 1.0);
  const fast = estimateSpeechStats(text, 2.0);
  assert.equal(normal.words, 6);
  assert.equal(normal.chunkCount, 1);
  assert.ok(fast.estimatedSeconds <= normal.estimatedSeconds);
});

test('parseDialogueScript and serializeDialogueLines round-trip cleanly', () => {
  const raw = 'Alex: Welcome back!\nSam: |yeah| Glad to be here.';
  const lines = parseDialogueScript(raw, 'Alex', 'Sam');
  assert.equal(lines.length, 2);
  assert.equal(lines[0].speakerSlot, 'A');
  assert.equal(lines[0].text, 'Welcome back!');
  assert.equal(lines[1].speakerSlot, 'B');
  assert.equal(lines[1].text, '|yeah| Glad to be here.');

  const serialized = serializeDialogueLines(lines, 'Alex', 'Sam');
  assert.equal(serialized, raw);
});

test('parseSrtToPlainText strips numeric indices and SRT timestamps', () => {
  const srt = `1
00:00:01,000 --> 00:00:03,200
Hello everyone.

2
00:00:03,500 --> 00:00:06,000
<i>Welcome</i> to the studio.`;
  assert.equal(parseSrtToPlainText(srt), 'Hello everyone. Welcome to the studio.');
});

test('formatDurationClock formats mm:ss with zero padding', () => {
  assert.equal(formatDurationClock(0), '00:00');
  assert.equal(formatDurationClock(65), '01:05');
});
