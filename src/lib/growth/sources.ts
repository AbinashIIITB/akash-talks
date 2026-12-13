import { createHash } from 'node:crypto';

/** Official institutional pages checked against the repository's source register. */
const OFFICIAL_SOURCES = [
  { url: 'https://iem.edu.in/admissions/', title: 'Institute of Engineering & Management admissions' },
  { url: 'https://uem.edu.in/uem-kolkata/admissions/', title: 'UEM Kolkata admissions' },
  { url: 'https://exam.iem.edu.in/', title: 'IEM entrance exam portal' },
] as const;

const TIMEOUT_MS = 8_000;
const MAX_BYTES = 1_000_000;
const MAX_EXCERPT = 1_200;

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)));
}

function visibleText(html: string): string {
  return decodeEntities(html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|svg|noscript|template|head)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|br|main|header|footer)\s*>/gi, '\n')
    .replace(/<[^>]*>/g, ' '))
    .replace(/[\t\f\v ]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

async function readBounded(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error('Response exceeded size limit');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder().decode(bytes);
}

export type SourceSnapshot = { url: string; title: string; hash: string; excerpt: string; error?: string };

export async function collectSources(): Promise<SourceSnapshot[]> {
  return Promise.all(OFFICIAL_SOURCES.map(async ({ url, title }) => {
    const result: SourceSnapshot = { url, title, hash: '', excerpt: '' };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: { Accept: 'text/html,application/xhtml+xml' },
      });
      if (response.status >= 300 && response.status < 400) throw new Error('Redirect rejected');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const type = response.headers.get('content-type') ?? '';
      if (!/^text\/html\b|^application\/xhtml\+xml\b/i.test(type)) throw new Error('Unexpected content type');
      const text = visibleText(await readBounded(response));
      if (!text) throw new Error('No visible text found');
      result.hash = createHash('sha256').update(text).digest('hex');
      result.excerpt = text.slice(0, MAX_EXCERPT);
    } catch (error) {
      result.error = error instanceof Error ? error.message : 'Source fetch failed';
    } finally {
      clearTimeout(timer);
    }
    return result;
  }));
}
