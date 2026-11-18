// One engine run: claim topics → write with Gemini → quality gate → publish (or save as a held draft).
// Articles are created as CMS records, so they go live without a deploy; the sitemap picks them up and
// IndexNow is pinged (Bing, which also feeds ChatGPT search / Copilot).
import { getContent } from '@/lib/cms/content';
import { getPublishedCollection } from '@/lib/cms/records';
import { createRecord } from '@/lib/cms/records-store';
import { getCollectionDef } from '@/collections';
import { SITE_URL } from '@/lib/seo';
import { contentEngineDefaults, type ContentEngineSettings } from '@/content/cms/content-engine.defaults';
import type { ArticleRecord } from '@/lib/cms/record-shapes';
import { GeminiError, generateJson, isGeminiConfigured } from './gemini';
import { ARTICLE_SCHEMA, CLUSTERS, articlePrompt, factsText } from './prompts';
import { articleText, checkArticle, shingleSet, slugify, type DraftArticle } from './quality';
import { MAX_ATTEMPTS, claimNext, claimTopic, finishTopic, publishedToday, type TopicRow } from './topics-store';
import { submitIndexNow } from './indexnow';

export interface RunOutcome {
  ran: number;
  published: { path: string; title: string }[];
  held: { path: string; reasons: string[] }[];
  failed: { topic: string; error: string }[];
  skippedReason?: string;
}

const SOURCES_BY_CLUSTER: Record<string, string[]> = {
  iemjee: ['exam', 'jee'],
  iemcet: ['exam', 'cet'],
  'iem-admission': ['iem', 'exam'],
  campuses: ['iem', 'btech'],
  fees: ['iem', 'kolkata'],
  courses: ['btech', 'iem'],
  comparisons: ['iem', 'nirf'],
  uem: ['kolkata', 'jaipur'],
  placements: ['nirf', 'iem'],
  timeline: ['exam', 'wbjee'],
};

export async function loadSettings(): Promise<ContentEngineSettings> {
  const s = await getContent<ContentEngineSettings>('content-engine').catch(() => contentEngineDefaults);
  return { ...contentEngineDefaults, ...s, facts: s.facts?.length ? s.facts : contentEngineDefaults.facts };
}

const today = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

function tokens(s: string): Set<string> {
  return new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2));
}

/** Existing articles most related to a topic (by shared words), for the prompt and "related" links. */
function relatedTo(topic: TopicRow, articles: ArticleRecord[], n: number): ArticleRecord[] {
  const want = tokens(`${topic.topic} ${topic.keyword ?? ''}`);
  return articles
    .map((a) => {
      const have = tokens(`${a.title} ${a.path}`);
      let score = 0;
      for (const w of want) if (have.has(w)) score++;
      return { a, score: score + (/^\/(iem|uem)\//.test(a.path) ? 0.5 : 0) };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, n)
    .map((x) => x.a);
}

function uniquePath(base: string, taken: Set<string>): string {
  let path = base;
  for (let i = 2; taken.has(path); i++) path = `${base}-${i}`;
  return path;
}

function toRecord(draft: DraftArticle, topic: TopicRow, path: string, settings: ContentEngineSettings, related: string[]): ArticleRecord {
  const cluster = CLUSTERS[topic.cluster ?? ''];
  const date = today();
  return {
    path,
    title: draft.title.trim(),
    description: draft.description.trim(),
    category: cluster?.category ?? 'Admissions',
    author: settings.author,
    published: date,
    updated: date,
    summary: draft.summary.trim(),
    sections: draft.sections.map((s) => ({
      heading: s.heading.trim(),
      paragraphs: s.paragraphs.map((p) => p.trim()).filter(Boolean),
      ...(s.bullets?.filter((b) => b.trim()).length ? { bullets: s.bullets.map((b) => b.trim()).filter(Boolean) } : {}),
    })),
    sources: SOURCES_BY_CLUSTER[topic.cluster ?? ''] ?? ['iem'],
    faqs: draft.faqs.map((f) => ({ question: f.question.trim(), answer: f.answer.trim() })),
    related,
  } as unknown as ArticleRecord;
}

/**
 * Writes up to `max` articles. `force` ignores the on/off switch and the daily cap (manual "Run now").
 * If `topicId` is provided, claims and writes that specific topic directly.
 */
export async function runEngine(opts: { max?: number; force?: boolean; topicId?: number } = {}): Promise<RunOutcome> {
  const out: RunOutcome = { ran: 0, published: [], held: [], failed: [] };
  if (!isGeminiConfigured()) return { ...out, skippedReason: 'GEMINI_API_KEY is not set.' };
  const settings = await loadSettings();
  if (!settings.enabled && !opts.force) return { ...out, skippedReason: 'The engine is switched off (Website content → Content engine).' };

  const room = opts.force ? Infinity : Math.max(0, settings.perDay - (await publishedToday()));
  const max = opts.topicId ? 1 : Math.min(opts.max ?? settings.perRun, room);
  if (max <= 0) return { ...out, skippedReason: `Daily limit of ${settings.perDay} reached.` };

  const def = getCollectionDef('articles')!;
  const articles = [...(await getPublishedCollection<ArticleRecord>('articles'))];
  const taken = new Set(articles.map((a) => a.path));
  const existing = articles.map((a) => shingleSet(articleText(a as unknown as DraftArticle)));
  const facts = factsText(settings);
  const published: string[] = [];

  for (let i = 0; i < max; i++) {
    const topic = opts.topicId ? await claimTopic(opts.topicId) : await claimNext();
    if (!topic) {
      if (i === 0) out.skippedReason = opts.topicId ? `Topic #${opts.topicId} not found or could not be claimed.` : 'The topic queue is empty.';
      break;
    }
    out.ran++;
    try {
      const rel = relatedTo(topic, articles, 25);
      const draft = await generateJson<DraftArticle>(
        articlePrompt(topic, settings, rel.map((a) => ({ path: a.path, title: a.title }))),
        ARTICLE_SCHEMA,
      );
      draft.sections = (draft.sections ?? []).filter((s) => s?.heading && s.paragraphs?.length);
      draft.faqs = (draft.faqs ?? []).filter((f) => f?.question && f.answer);

      const root = CLUSTERS[topic.cluster ?? '']?.root ?? '/guides';
      const path = uniquePath(`${root}/${slugify(draft.title || topic.topic)}`, taken);
      const record = toRecord(draft, topic, path, settings, rel.slice(0, 5).map((a) => a.path));
      const check = checkArticle(draft, { factsText: facts, bannedPhrases: settings.bannedPhrases, existing });

      if (check.ok) {
        await createRecord(def, record, 'content-engine', true);
        await finishTopic(topic.id, { status: 'published', article_path: path, notes: `${check.words} words, ${Math.round(check.similarity * 100)}% max overlap` });
        out.published.push({ path, title: record.title });
        published.push(`${SITE_URL}${path}`);
      } else {
        await createRecord(def, record, 'content-engine', false); // draft: visible in the admin, not on the site
        await finishTopic(topic.id, { status: 'held', article_path: path, notes: check.problems.join(' ') });
        out.held.push({ path, reasons: check.problems });
      }
      taken.add(path);
      articles.push(record);
      existing.push(shingleSet(articleText(draft)));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const retry = err instanceof GeminiError ? err.retryable : true;
      await finishTopic(topic.id, {
        status: retry && topic.attempts < MAX_ATTEMPTS ? 'queued' : 'failed',
        notes: message,
      }).catch(() => {});
      out.failed.push({ topic: topic.topic, error: message });
      if (err instanceof GeminiError && /quota|rate|429|exhausted/i.test(message)) break; // free-tier limit: stop this run
    }
  }

  if (published.length) await submitIndexNow(published).catch((e) => console.warn('[engine] IndexNow failed', e));
  return out;
}
