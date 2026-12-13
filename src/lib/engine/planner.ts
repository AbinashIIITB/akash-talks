// Topic planner: asks Gemini for distinct article ideas per cluster, drops near-duplicates of existing
// articles and queued topics, and adds the rest to the queue.
import { getPublishedCollection } from '@/lib/cms/records';
import type { ArticleRecord } from '@/lib/cms/record-shapes';
import { generateJson } from './gemini';
import { CLUSTERS, PLAN_SCHEMA, planPrompt } from './prompts';
import { addTopics, allTopicTexts } from './topics-store';

const BATCH = 40;
const DUPLICATE_OVERLAP = 0.6;

const words = (s: string) => new Set(s.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => [...w].length > 2 && !STOP.has(w)));
const STOP = new Set(['the', 'and', 'for', 'with', 'how', 'what', 'your', 'you', 'are', 'can', 'iem', 'uem', '2027', 'kolkata', 'guide']);

function overlap(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / Math.min(a.size, b.size);
}

export async function planCluster(
  cluster: string,
  count: number,
  options: { status?: 'queued' | 'held'; notes?: string } = {},
): Promise<{ added: number; proposed: number }> {
  const c = CLUSTERS[cluster];
  if (!c) throw new Error(`Unknown cluster "${cluster}".`);
  const articles = await getPublishedCollection<ArticleRecord>('articles');
  const known = [...articles.map((a) => a.title), ...(await allTopicTexts())];
  const knownSets = known.map(words);
  let added = 0;
  let proposed = 0;

  for (let remaining = Math.min(count, 200); remaining > 0; remaining -= BATCH) {
    const ask = Math.min(BATCH, remaining);
    const { topics } = await generateJson<{ topics: { topic: string; keyword?: string; angle?: string }[] }>(
      planPrompt(c.label, ask, c.keywords, known),
      PLAN_SCHEMA,
      { temperature: 0.9 },
    );
    proposed += topics.length;
    const fresh = topics.filter((t) => {
      const w = words(t.topic);
      if (knownSets.some((k) => overlap(w, k) >= DUPLICATE_OVERLAP)) return false;
      knownSets.push(w);
      known.push(t.topic);
      return true;
    });
    added += await addTopics(fresh.map((t) => ({
      ...t, cluster, priority: 50, status: options.status, notes: options.notes,
    })));
  }
  return { added, proposed };
}
