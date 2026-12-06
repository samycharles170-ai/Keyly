import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function normalizeMathSans(input: string): string {
  let out = '';
  for (const ch of input) {
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    if (cp >= 0x1d5a0 && cp <= 0x1d5b9) {
      out += String.fromCharCode(65 + (cp - 0x1d5a0));
    } else if (cp >= 0x1d5ba && cp <= 0x1d5d3) {
      out += String.fromCharCode(97 + (cp - 0x1d5ba));
    } else if (cp >= 0x1d7e2 && cp <= 0x1d7eb) {
      out += String.fromCharCode(48 + (cp - 0x1d7e2));
    } else {
      out += ch;
    }
  }
  return out;
}

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.post('/api/translate', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const sourceLang =
      typeof req.body?.sourceLang === 'string' && req.body.sourceLang.trim()
        ? req.body.sourceLang.trim()
        : 'auto';
    const targetLang =
      typeof req.body?.targetLang === 'string' && req.body.targetLang.trim()
        ? req.body.targetLang.trim()
        : 'Français';

    if (!rawText) {
      res.status(400).json({ error: 'Texte à traduire manquant.' });
      return;
    }

    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Clé GEMINI_API_KEY non configurée dans les secrets du serveur.',
      });
      return;
    }

    const cleanText = normalizeMathSans(rawText);

    const promptText = `Translate the following message into ${targetLang}${
      sourceLang !== 'auto' ? ` from ${sourceLang}` : ''
    }. Preserve emojis, tone, and line breaks.\n\nMessage:\n${cleanText}`;

    const attemptTranslate = () =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction:
            'You are a fast mobile keyboard translator. Return only JSON matching the schema with translatedText and detectedSourceLanguage.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: {
                type: Type.STRING,
                description: 'The natural translation in the target language.',
              },
              detectedSourceLanguage: {
                type: Type.STRING,
                description: 'The detected source language name in French.',
              },
            },
            required: ['translatedText'],
          },
        },
      });

    try {
      let response;
      let lastErr: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          response = await attemptTranslate();
          break;
        } catch (err) {
          lastErr = err;
          const rawMsg = err instanceof Error ? err.message : '';
          const isTransient =
            rawMsg.includes('503') ||
            rawMsg.includes('429') ||
            rawMsg.includes('UNAVAILABLE');
          if (!isTransient || attempt === 1) {
            throw err;
          }
          await new Promise((r) => setTimeout(r, 450));
        }
      }

      if (!response) {
        throw lastErr ?? new Error('Réponse indisponible.');
      }

      const rawJson = (response.text ?? '{}')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(rawJson) as {
        translatedText?: string;
        detectedSourceLanguage?: string;
      };

      if (!parsed.translatedText) {
        res.status(502).json({ error: 'Réponse de traduction vide.' });
        return;
      }

      res.json({
        translatedText: parsed.translatedText,
        detectedSourceLanguage: parsed.detectedSourceLanguage ?? sourceLang,
      });
    } catch (err) {
      console.error('[/api/translate error]', err);
      const rawMessage =
        err instanceof Error ? err.message : 'Erreur lors de la traduction.';
      if (
        rawMessage.includes('503') ||
        rawMessage.includes('UNAVAILABLE')
      ) {
        res.status(503).json({
          error: 'Service temporairement saturé, réessayez dans une seconde.',
        });
        return;
      }
      res.status(500).json({ error: rawMessage });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Route API introuvable (404).' });
  });

  if (!IS_PROD) {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
export class ErrorOverlay {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build introuvable.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Keyly server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
