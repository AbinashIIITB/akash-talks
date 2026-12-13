import { growthEnabled, locked } from '@/lib/growth/run';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { checkAdminAuth } from '@/lib/auth';
import { cmsErrorResponse } from '@/lib/cms/store';
import { getCollectionDef } from '@/collections';
import { getRecordView, saveRecord, setRecordStatus } from '@/lib/cms/records-store';
import { isGeminiConfigured } from '@/lib/engine/gemini';
import { CLUSTERS } from '@/lib/engine/prompts';
import { loadSettings, runEngine } from '@/lib/engine/publisher';
import { planCluster } from '@/lib/engine/planner';
import { submitIndexNow } from '@/lib/engine/indexnow';
import { SITE_URL } from '@/lib/seo';
import {
  addTopics,
  deleteTopic,
  editTopicDetails,
  engineError,
  finishTopic,
  getTopic,
  listTopics,
  publishedToday,
  statusCounts,
  updateTopic,
  type TopicStatus,
} from '@/lib/engine/topics-store';

export const dynamic = 'force-dynamic';
export const maxDuration = 180;

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

// GET ?status=&q=&page= -> { geminiConfigured, settings, counts, today, clusters, items, total }
export async function GET(req: Request) {
  if (!(await checkAdminAuth())) return unauthorized();
  const sp = new URL(req.url).searchParams;
  try {
    const settings = await loadSettings();
    const [counts, today, list] = await Promise.all([
      statusCounts(),
      publishedToday(),
      listTopics({ status: sp.get('status') || undefined, q: sp.get('q') || undefined, page: Number(sp.get('page') || 1) }),
    ]);
    return NextResponse.json({
      geminiConfigured: isGeminiConfigured(),
      cronConfigured: Boolean(process.env.CRON_SECRET),
      settings: { enabled: settings.enabled, perDay: settings.perDay, perRun: settings.perRun, facts: settings.facts.length },
      counts,
      today,
      clusters: Object.entries(CLUSTERS).map(([key, c]) => ({ key, label: c.label })),
      ...list,
    });
  } catch (err) {
    return cmsErrorResponse(engineError(err));
  }
}

// POST { action: 'run' }                       write + check + publish 1 article now (ignores on/off and daily cap)
// POST { action: 'plan', cluster, count }      ask the AI for new topic ideas in a cluster
// POST { action: 'add', topics: string, cluster? }  one topic per line ("topic | keyword" also works)
// POST { action: 'retry' | 'skip' | 'delete', id }
// POST { action: 'priority', id, priority }
export async function POST(req: Request) {
  if (!(await checkAdminAuth())) return unauthorized();
  const body = (await req.json().catch(() => ({}))) ?? {};
  try {
    switch (body.action) {
      case 'run': {
        const write=()=>runEngine({max:1,force:true,topicId:body.id?Number(body.id):undefined});
        const r=growthEnabled()?await locked('writer',write):await write();
        if(!r)return NextResponse.json({error:'Writer busy'},{status:409});
        return NextResponse.json({ ok: true, ...r });
      }
      case 'plan': {
        if (!isGeminiConfigured()) return NextResponse.json({ error: 'Add GEMINI_API_KEY first.' }, { status: 400 });
        const count = Math.max(5, Math.min(80, Number(body.count) || 40));
        return NextResponse.json({ ok: true, ...(await planCluster(String(body.cluster), count)) });
      }
      case 'add': {
        const lines = String(body.topics ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
        const cluster = typeof body.cluster === 'string' && body.cluster in CLUSTERS ? body.cluster : null;
        const added = await addTopics(
          lines.map((l) => {
            const [topic, keyword] = l.split('|').map((x) => x.trim());
            return { topic, keyword: keyword || null, cluster, priority: 70 };
          }),
        );
        return NextResponse.json({ ok: true, added, ignored: lines.length - added });
      }
      case 'update_topic': {
        await editTopicDetails(Number(body.id), {
          topic: body.topic,
          keyword: body.keyword,
          cluster: body.cluster,
          priority: body.priority,
        });
        return NextResponse.json({ ok: true });
      }
      case 'takedown': {
        const topic = await getTopic(Number(body.id));
        if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        if (topic.article_path) {
          const def = getCollectionDef('articles')!;
          await setRecordStatus(def, topic.article_path, 'hidden', 'admin');
          try {
            revalidatePath(topic.article_path);
            revalidatePath('/guides');
            revalidatePath('/blog');
            revalidatePath('/sitemap.xml');
          } catch {}
        }
        await finishTopic(topic.id, { status: 'held', notes: 'Taken down by admin (hidden from live site)' });
        return NextResponse.json({ ok: true });
      }
      case 'approve': {
        if(growthEnabled() && body.reviewed!==true)return NextResponse.json({error:'Editorial review required'},{status:409});
        const approve=async()=>{
        const topic = await getTopic(Number(body.id));
        if(!topic?.article_path||topic.status!=='held')return NextResponse.json({error:'A held draft is required'},{status:409});
        if(growthEnabled() && await publishedToday()>=(await loadSettings()).perDay)return NextResponse.json({error:'Daily cap reached'},{status:409});
        if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        if (topic.article_path) {
          const def = getCollectionDef('articles')!;
          const { view } = await getRecordView(def, topic.article_path);
          const toPublish = view?.mergedDraft || view?.merged || view?.row?.draft || view?.row?.data;
          if (toPublish) {
            await saveRecord(def, topic.article_path, toPublish, 'publish', 'admin');
          }
          await setRecordStatus(def, topic.article_path, 'published', 'admin');
          try {
            revalidatePath(topic.article_path);
            revalidatePath('/guides');
            revalidatePath('/blog');
            revalidatePath('/sitemap.xml');
          } catch {}
          await submitIndexNow([`${SITE_URL}${topic.article_path}`]).catch(() => {});
        }
        await finishTopic(topic.id, { status: 'published', notes: 'Approved and published by admin' });
        return NextResponse.json({ ok: true });
      };
        const result=growthEnabled()?await locked('writer',approve):await approve();
        return result??NextResponse.json({error:'Writer busy'},{status:409});
      }
      case 'retry':
      case 'skip':
        await updateTopic(Number(body.id), { status: (body.action === 'retry' ? 'queued' : 'skipped') as TopicStatus });
        return NextResponse.json({ ok: true });
      case 'priority':
        await updateTopic(Number(body.id), { priority: Number(body.priority) });
        return NextResponse.json({ ok: true });
      case 'delete':
        await deleteTopic(Number(body.id));
        return NextResponse.json({ ok: true });
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    }
  } catch (err) {
    if (err instanceof Error && !('status' in err)) return NextResponse.json({ error: err.message }, { status: 502 });
    return cmsErrorResponse(engineError(err));
  }
}
