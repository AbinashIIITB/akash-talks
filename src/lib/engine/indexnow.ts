// IndexNow: tells Bing (and Yandex, Seznam, Naver) about new URLs right away. Bing's index also feeds
// ChatGPT search and Copilot. Google does not use IndexNow; it finds new pages through the sitemap.
import { SITE_URL } from '@/lib/seo';

const DEFAULT_KEY = 'a7c3e91b4d2f4086b5e1c0d9f8a27463'; // matches public/<key>.txt

export async function submitIndexNow(urls: string[]): Promise<{ status: number }> {
  const key = process.env.INDEXNOW_KEY || DEFAULT_KEY;
  const host = new URL(SITE_URL).host;
  const list = [...new Set(urls)].filter((u) => u.startsWith(SITE_URL)).slice(0, 10000);
  if (!list.length) return { status: 204 };
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({ host, key, keyLocation: `${SITE_URL}/${key}.txt`, urlList: list }),
  });
  return { status: res.status };
}
