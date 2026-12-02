import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTranscriptAiPrompt } from './promptTemplates';

test('buildTranscriptAiPrompt generates single narrator prompt with vocal cues and placeholder', () => {
  const prompt = buildTranscriptAiPrompt({ mode: 'single' });
  assert.match(prompt, /<breath>/);
  assert.match(prompt, /<laugh>/);
  assert.match(prompt, /<gasp>/);
  assert.match(prompt, /\[PASTE YOUR DRAFT TRANSCRIPT OR NOTES HERE\]/);
  assert.doesNotMatch(prompt, /\|mhm\|/);
});

test('buildTranscriptAiPrompt generates dialogue prompt with custom speaker names and backchannels', () => {
  const prompt = buildTranscriptAiPrompt({
    mode: 'dialogue',
    speakerAName: 'Maya',
    speakerBName: 'Liam',
  });
  assert.match(prompt, /Maya:/);
  assert.match(prompt, /Liam:/);
  assert.match(prompt, /\|mhm\|/);
  assert.match(prompt, /\|yeah\|/);
});

test('buildTranscriptAiPrompt embeds draft text only when includeDraft is true and non-empty', () => {
  const withDraft = buildTranscriptAiPrompt({
    mode: 'single',
    draftText: 'Revenue grew 14% in Q3.',
    includeDraft: true,
  });
  assert.match(withDraft, /Revenue grew 14% in Q3\./);
  assert.doesNotMatch(withDraft, /\[PASTE YOUR DRAFT/);

  const emptyDraft = buildTranscriptAiPrompt({
    mode: 'single',
    draftText: '   ',
    includeDraft: true,
  });
  assert.match(emptyDraft, /\[PASTE YOUR DRAFT TRANSCRIPT OR NOTES HERE\]/);
});
