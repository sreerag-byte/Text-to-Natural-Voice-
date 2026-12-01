import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeVoice(name: unknown): 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr' {
  if (typeof name === 'string' && ALLOWED_VOICES.has(name)) {
    return name as 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  }
  return 'Kore';
}

function extractUpstreamError(err: unknown): { status: number; message: string } {
  const fallback = { status: 500, message: 'Voice generation failed due to an unexpected server error.' };
  if (!err || typeof err !== 'object') return fallback;

  const anyErr = err as { status?: number; code?: number; message?: string };
  const rawMessage = typeof anyErr.message === 'string' ? anyErr.message : fallback.message;
  const status = typeof anyErr.status === 'number'
    ? anyErr.status
    : typeof anyErr.code === 'number' && anyErr.code >= 400 && anyErr.code < 600
      ? anyErr.code
      : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached on the Gemini API. Wait briefly and retry.',
    };
  }
  return { status, message: rawMessage };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const { status } = extractUpstreamError(err);
      if (attempt < maxAttempts && (status >= 500 || status === 429)) {
        await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, configured: hasKey });
  });

  app.post('/api/tts/generate', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body ?? {};
    const mode = body.mode === 'dialogue' ? 'dialogue' : 'single';
    const engine = body.engine === 'studio' ? 'studio' : 'lite';

    try {
      if (mode === 'single') {
        const text = typeof body.text === 'string' ? body.text.trim() : '';
        if (!text) {
          res.status(400).json({ error: 'Please enter text to generate speech.' });
          return;
        }
        if (text.length > 3000) {
          res.status(400).json({ error: 'Single request chunk exceeds 3,000 characters.' });
          return;
        }

        const voiceName = normalizeVoice(body.voiceName);
        const style = typeof body.style === 'string' ? body.style.trim().slice(0, 240) : '';
        const hasExpressiveTags = /<(breath|laugh|gasp)>|\|[^|]+\|/i.test(text);
        const model =
          engine === 'studio' || hasExpressiveTags
            ? 'gemini-3.8-flash-tts'
            : 'gemini-3.8-flash-lite-tts';

        const part: { text: string; speechMetadata?: { style: string } } = { text };
        if (style) {
          part.speechMetadata = { style };
        }

        const response = await withRetry(() =>
          ai.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [part],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
        );

        const audioBase64 =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (!audioBase64) {
          res.status(502).json({
            error: 'No audio was returned by the voice model. Try adjusting your script or style prompt.',
          });
          return;
        }

        res.json({
          audioBase64,
          mimeType: 'audio/wav',
          model,
        });
        return;
      }

      // Dual-speaker dialogue mode (gemini-3.8-flash-tts)
      const speakerA = body.speakerA ?? {};
      const speakerB = body.speakerB ?? {};
      const speakerAName =
        typeof speakerA.name === 'string' && speakerA.name.trim()
          ? speakerA.name.trim().slice(0, 32)
          : 'Alex';
      const speakerBName =
        typeof speakerB.name === 'string' && speakerB.name.trim()
          ? speakerB.name.trim().slice(0, 32)
          : 'Sam';
      const speakerAVoice = normalizeVoice(speakerA.voiceName);
      const speakerBVoice = normalizeVoice(speakerB.voiceName);
      const speakerAStyle =
        typeof speakerA.style === 'string' && speakerA.style.trim()
          ? speakerA.style.trim().slice(0, 200)
          : 'Warm, articulate podcast host';
      const speakerBStyle =
        typeof speakerB.style === 'string' && speakerB.style.trim()
          ? speakerB.style.trim().slice(0, 200)
          : 'Curious, natural co-host';

      const rawLines = Array.isArray(body.lines) ? body.lines : [];
      const validLines = rawLines
        .filter(
          (line: unknown): line is { speakerSlot: 'A' | 'B'; text: string } =>
            Boolean(
              line &&
                typeof line === 'object' &&
                ((line as { speakerSlot?: string }).speakerSlot === 'A' ||
                  (line as { speakerSlot?: string }).speakerSlot === 'B') &&
                typeof (line as { text?: string }).text === 'string' &&
                (line as { text: string }).text.trim().length > 0,
            ),
        )
        .slice(0, 40);

      if (validLines.length === 0) {
        res.status(400).json({ error: 'Please add at least one non-empty dialogue line.' });
        return;
      }

      const parts = validLines.map((line: { speakerSlot: 'A' | 'B'; text: string }) => {
        const speaker = line.speakerSlot === 'A' ? speakerAName : speakerBName;
        const style = line.speakerSlot === 'A' ? speakerAStyle : speakerBStyle;
        return {
          text: `${speaker}: ${line.text.trim()}`,
          speechMetadata: {
            speaker,
            style,
          },
        };
      });

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.8-flash-tts',
          contents: [
            {
              role: 'user',
              parts,
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  {
                    speaker: speakerAName,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: speakerAVoice },
                    },
                  },
                  {
                    speaker: speakerBName,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: speakerBVoice },
                    },
                  },
                ],
              },
            },
          },
        }),
      );

      const audioBase64 =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!audioBase64) {
        res.status(502).json({
          error: 'No dialogue audio was returned by the voice model.',
        });
        return;
      }

      res.json({
        audioBase64,
        mimeType: 'audio/wav',
        model: 'gemini-3.8-flash-tts',
      });
    } catch (err) {
      const { status, message } = extractUpstreamError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/tts/polish', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const addBreaths = Boolean(req.body?.addBreaths);

    if (!text) {
      res.status(400).json({ error: 'Enter text before polishing for speech.' });
      return;
    }
    if (text.length > 8000) {
      res.status(400).json({ error: 'Text exceeds 8,000 characters for speech polishing.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: text,
        config: {
          systemInstruction:
            'You are a voice-over script editor. Rewrite the user text so it sounds natural when read aloud by a human voice actor: ' +
            'expand awkward symbols, currency, percentages, and abbreviations into natural spoken words, smooth out clunky punctuation for natural rhythm, ' +
            'preserve any existing <breath>, <laugh>, <gasp>, |mhm|, or |yeah| cues, and keep the exact meaning and facts intact. ' +
            (addBreaths
              ? 'Insert occasional <breath> cues at natural major transitions (sparingly, at most 1-2 per paragraph). '
              : '') +
            'Return ONLY the polished script text with no commentary or quotes.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const polishedText = (response.text ?? '').trim();
      if (!polishedText) {
        res.status(502).json({ error: 'Could not polish script. Try again.' });
        return;
      }

      res.json({ polishedText });
    } catch (err) {
      const { status, message } = extractUpstreamError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cadence Voice Studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
