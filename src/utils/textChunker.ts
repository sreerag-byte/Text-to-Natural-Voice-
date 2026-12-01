import type { DialogueLine } from '../types/voice';

const DEFAULT_MAX_CHARS = 1200;

/**
 * Splits long text into natural sentence-boundary chunks without breaking
 * expressive vocal tags like <breath>, <laugh>, or |mhm|.
 */
export function splitTextIntoChunks(rawText: string, maxChars = DEFAULT_MAX_CHARS): string[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  if (normalized.length <= maxChars) return [normalized];

  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const para of paragraphs) {
    if (para.length <= maxChars) {
      if (current && current.length + para.length + 2 > maxChars) {
        pushCurrent();
      }
      current = current ? `${current}\n\n${para}` : para;
      continue;
    }

    // Split paragraph into sentences keeping punctuation attached
    const sentences = para.match(/[^.!?。！？\n]+(?:[.!?。！？]+["'”’)\]]*|\n|$)/g) ?? [para];
    for (const rawSentence of sentences) {
      const sentence = rawSentence.trim();
      if (!sentence) continue;

      if (sentence.length > maxChars) {
        pushCurrent();
        // Hard-wrap oversized single sentence on whitespace boundaries, avoiding splitting inside <...> or |...|
        let remaining = sentence;
        while (remaining.length > maxChars) {
          let splitAt = remaining.lastIndexOf(' ', maxChars);
          if (splitAt <= 0) {
            splitAt = maxChars;
          } else {
            // Ensure we do not cut inside <tag> or |backchannel|
            const slice = remaining.slice(0, splitAt);
            const openAngle = slice.lastIndexOf('<');
            const closeAngle = slice.lastIndexOf('>');
            if (openAngle > closeAngle && openAngle > 0) {
              splitAt = openAngle;
            }
            const pipeCount = (slice.match(/\|/g) ?? []).length;
            if (pipeCount % 2 === 1) {
              const lastPipe = slice.lastIndexOf('|');
              if (lastPipe > 0) splitAt = lastPipe;
            }
          }
          const part = remaining.slice(0, splitAt).trim();
          if (part) chunks.push(part);
          remaining = remaining.slice(splitAt).trim();
        }
        if (remaining) current = remaining;
      } else {
        if (current && current.length + sentence.length + 1 > maxChars) {
          pushCurrent();
        }
        current = current ? `${current} ${sentence}` : sentence;
      }
    }
  }

  pushCurrent();
  return chunks;
}

export function estimateSpeechStats(
  text: string,
  speed = 1.0,
  maxChars = DEFAULT_MAX_CHARS,
): {
  characters: number;
  words: number;
  estimatedSeconds: number;
  chunkCount: number;
} {
  const cleaned = text.trim();
  if (!cleaned) {
    return { characters: 0, words: 0, estimatedSeconds: 0, chunkCount: 0 };
  }

  // Strip expressive cues when counting spoken words
  const spokenOnly = cleaned
    .replace(/<[^>]+>/g, ' ')
    .replace(/\|[^|]+\|/g, ' ')
    .trim();

  const words = spokenOnly ? spokenOnly.split(/\s+/).filter(Boolean).length : 0;
  const safeSpeed = Math.max(0.5, Math.min(2.0, speed));
  // Average conversational speech ~150 words per minute (2.5 wps)
  const estimatedSeconds = words > 0 ? Math.max(1, Math.round(words / (2.5 * safeSpeed))) : 1;
  const chunkCount = splitTextIntoChunks(cleaned, maxChars).length;

  return {
    characters: cleaned.length,
    words,
    estimatedSeconds,
    chunkCount,
  };
}

/**
 * Parses a raw screenplay script ("Alex: Hello\nSam: Hi") into structured DialogueLine items.
 */
export function parseDialogueScript(
  raw: string,
  speakerAName = 'Alex',
  speakerBName = 'Sam',
): DialogueLine[] {
  const lines = raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const result: DialogueLine[] = [];
  const detectedSpeakers: string[] = [];

  lines.forEach((line, idx) => {
    const colonIdx = line.indexOf(':');
    let speakerSlot: 'A' | 'B' = idx % 2 === 0 ? 'A' : 'B';
    let text = line;

    if (colonIdx > 0 && colonIdx <= 28) {
      const prefix = line.slice(0, colonIdx).trim();
      const rest = line.slice(colonIdx + 1).trim();
      if (prefix && rest) {
        text = rest;
        const lower = prefix.toLowerCase();
        if (lower === speakerAName.toLowerCase() || lower === 'speaker a' || lower === 'speaker 1') {
          speakerSlot = 'A';
        } else if (lower === speakerBName.toLowerCase() || lower === 'speaker b' || lower === 'speaker 2') {
          speakerSlot = 'B';
        } else {
          if (!detectedSpeakers.includes(lower)) {
            detectedSpeakers.push(lower);
          }
          speakerSlot = detectedSpeakers.indexOf(lower) % 2 === 0 ? 'A' : 'B';
        }
      }
    }

    result.push({
      id: `parsed-${idx + 1}`,
      speakerSlot,
      text,
    });
  });

  return result;
}

export function serializeDialogueLines(
  lines: DialogueLine[],
  speakerAName: string,
  speakerBName: string,
): string {
  return lines
    .filter((l) => l.text.trim().length > 0)
    .map((l) => `${l.speakerSlot === 'A' ? speakerAName : speakerBName}: ${l.text.trim()}`)
    .join('\n');
}

/**
 * Converts .srt subtitle file content into clean spoken paragraphs by stripping
 * numeric cue indices and SRT timestamp ranges.
 */
export function parseSrtToPlainText(srtContent: string): string {
  const blocks = srtContent.replace(/\r\n/g, '\n').split(/\n{2,}/);
  const sentences: string[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const textLines = lines.filter((line, idx) => {
      if (idx === 0 && /^\d+$/.test(line)) return false;
      if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(line)) return false;
      return true;
    });

    if (textLines.length > 0) {
      // Strip basic HTML subtitle tags like <i> or <b>
      const cleaned = textLines.join(' ').replace(/<\/?[^>]+(>|$)/g, '').trim();
      if (cleaned) sentences.push(cleaned);
    }
  }

  return sentences.join(' ');
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
