import type { StudioMode } from '../types/voice';

export interface TranscriptPromptOptions {
  mode: StudioMode;
  speakerAName?: string;
  speakerBName?: string;
  draftText?: string;
  includeDraft?: boolean;
}

export function buildTranscriptAiPrompt({
  mode,
  speakerAName = 'Alex',
  speakerBName = 'Sam',
  draftText = '',
  includeDraft = false,
}: TranscriptPromptOptions): string {
  const cleanA = speakerAName.trim() || 'Alex';
  const cleanB = speakerBName.trim() || 'Sam';
  const trimmedDraft = draftText.trim();

  const sharedRules = [
    '1. WRITE FOR THE EAR, NOT THE EYE: Use natural spoken phrasing, conversational rhythm, and varied sentence lengths. Prefer contractions (e.g., "don\'t", "we\'re", "it\'s") unless formal emphasis is needed.',
    '2. EXPAND SYMBOLS & NUMBERS: Convert currencies, percentages, dates, URLs, and abbreviations into natural spoken words (e.g., "$4.5M" -> "four point five million dollars", "24/7" -> "twenty-four seven", "e.g." -> "for example").',
    '3. SCULPT PACING WITH PUNCTUATION: Use commas for brief lifts, em-dashes (—) or ellipses (...) sparingly for reflective beats, and clean periods so sentences land naturally.',
    '4. USE SUPPORTED VOCAL CUES SPARINGLY:',
    '   - <breath> : subtle natural inhale before a new thought or emotional shift (1–2 per paragraph max)',
    '   - <laugh>  : brief, warm, genuine chuckle mid-sentence',
    '   - <gasp>   : subtle surprised intake of breath',
    '5. CLEAN OUTPUT ONLY: Never include markdown (**bold**, bullet lists, headings), emojis, timestamps, or stage directions in brackets like [sighs] or (chuckles)—those will be read aloud literally.',
  ];

  const header =
    mode === 'dialogue'
      ? `You are a voice-over script director optimizing a two-speaker transcript for natural AI speech synthesis in Cadence.

Rewrite the script below so it sounds like two real people sharing a studio microphone—not reading turns off a page.

FORMATTING & NATURALNESS RULES:
${sharedRules.join('\n')}
6. DIALOGUE STRUCTURE & BACKCHANNELING:
   - Format every spoken turn on its own line using exact speaker prefixes:
     ${cleanA}: ...
     ${cleanB}: ...
   - Keep individual turns lively and concise (1–3 sentences per turn) so the exchange feels responsive.
   - Use Cadence listener backchannels sparingly at the start or middle of reactions to create natural studio overlap:
     - |mhm|  : quiet, attentive agreement
     - |yeah| : warm conversational confirmation
7. RETURN FORMAT:
   - First, suggest a 1-line Voice Direction note for ${cleanA} and ${cleanB} (mood, pacing, mic warmth).
   - Then output ONLY the clean "${cleanA}:" and "${cleanB}:" dialogue script ready to paste into Cadence.`
      : `You are a voice-over script director optimizing a narration transcript for natural AI speech synthesis in Cadence.

Rewrite the text below so it sounds effortless, present, and genuinely human when read aloud.

FORMATTING & NATURALNESS RULES:
${sharedRules.join('\n')}
6. RETURN FORMAT:
   - First, suggest a short 1-line Voice Direction Prompt (e.g., tone, pacing, microphone intimacy).
   - Then output ONLY the clean, ready-to-read script body with inline <breath>, <laugh>, or <gasp> cues where genuinely natural.`;

  if (includeDraft && trimmedDraft) {
    return `${header}\n\n---\nDRAFT TRANSCRIPT TO IMPROVE:\n${trimmedDraft}`;
  }

  return `${header}\n\n---\nDRAFT TRANSCRIPT TO IMPROVE:\n[PASTE YOUR DRAFT TRANSCRIPT OR NOTES HERE]`;
}
