// Google Gemini (free tier via an AI Studio key: https://aistudio.google.com/apikey).
// GEMINI_API_KEY is required; GEMINI_MODEL defaults to a fast model available on the free tier.

const DEFAULT_MODEL = 'gemini-3.5-flash';
const FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];
const TIMEOUT_MS = 90_000;

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = 'GeminiError';
  }
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

/** Gemini response-schema subset (OpenAPI-style types). */
export type Schema =
  | { type: 'STRING'; description?: string }
  | { type: 'INTEGER'; description?: string }
  | { type: 'ARRAY'; items: Schema; description?: string }
  | { type: 'OBJECT'; properties: Record<string, Schema>; required?: string[]; description?: string };

/** Asks for JSON matching `schema` and returns it parsed with automatic model failover. */
export async function generateJson<T>(prompt: string, schema: Schema, opts: { temperature?: number } = {}): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError('GEMINI_API_KEY is not set.', false);
  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const models = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];

  let lastError: unknown;

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: opts.temperature ?? 0.7,
            responseMimeType: 'application/json',
            responseSchema: schema,
            maxOutputTokens: 8192,
          },
        }),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      lastError = new GeminiError(`Could not reach Gemini (${model}): ${err instanceof Error ? err.message : String(err)}`, true);
      continue; // try next candidate model
    } finally {
      clearTimeout(timer);
    }

    const body = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
      candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
    };

    if (!res.ok) {
      const msg = body.error?.message || `HTTP ${res.status}`;
      const retryable = res.status === 429 || res.status >= 500;
      lastError = new GeminiError(`Gemini (${model}): ${msg}`, retryable);
      if (retryable) continue; // try next model on high demand or rate limit
      throw lastError;
    }

    const text = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    if (!text) {
      lastError = new GeminiError(`Gemini (${model}) returned no text (${body.candidates?.[0]?.finishReason ?? 'unknown reason'}).`, true);
      continue;
    }

    try {
      return JSON.parse(text) as T;
    } catch {
      lastError = new GeminiError(`Gemini (${model}) returned invalid JSON.`, true);
      continue;
    }
  }

  throw lastError;
}
