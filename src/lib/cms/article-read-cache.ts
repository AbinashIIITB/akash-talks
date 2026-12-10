import { gzipSync, gunzipSync } from 'node:zlib';

const MAX_SNAPSHOT_BYTES = 4 * 1024 * 1024;

export function articleReadCacheConfig() {
  const { ARTICLE_CACHE_KV_REST_API_URL, ARTICLE_CACHE_KV_REST_API_TOKEN } = process.env;
  if (ARTICLE_CACHE_KV_REST_API_URL && ARTICLE_CACHE_KV_REST_API_TOKEN) {
    return { url: ARTICLE_CACHE_KV_REST_API_URL, token: ARTICLE_CACHE_KV_REST_API_TOKEN };
  }
  const { CMS_REDIS_REST_URL, CMS_REDIS_REST_TOKEN } = process.env;
  return CMS_REDIS_REST_URL && CMS_REDIS_REST_TOKEN
    ? { url: CMS_REDIS_REST_URL, token: CMS_REDIS_REST_TOKEN }
    : null;
}

/** Optional shared cache for public article rows. Supabase remains authoritative. */
export async function withArticleReadCache<T>(
  { url, token }: NonNullable<ReturnType<typeof articleReadCacheConfig>>,
  revision: string,
  load: () => Promise<T[]>,
): Promise<T[]> {
  const redis = async (command: (string | number)[]) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      cache: 'no-store',
      signal: AbortSignal.timeout(1200),
    });
    if (!response.ok) throw new Error('Article cache request failed');
    const body: { result?: unknown } = await response.json();
    return body.result;
  };

  const key = `akash:published-articles:v1:${revision}`;
  try {
    const value = await redis(['GET', key]);
    if (typeof value === 'string') {
      const rows: unknown = JSON.parse(gunzipSync(Buffer.from(value, 'base64'), {
        maxOutputLength: MAX_SNAPSHOT_BYTES,
      }).toString('utf8'));
      if (Array.isArray(rows)) return rows as T[];
    }
  } catch {
    return load();
  }

  const rows = await load();
  try {
    const snapshot = Buffer.from(JSON.stringify(rows));
    if (snapshot.length <= MAX_SNAPSHOT_BYTES) {
      await redis(['SET', key, gzipSync(snapshot).toString('base64'), 'EX', 86400]);
    }
  } catch {
    // Cache failures must not interrupt publishing or public reads.
  }
  return rows;
}
