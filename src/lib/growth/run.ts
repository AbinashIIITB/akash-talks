import {supabaseAdmin as db} from '@/lib/supabase';
import {randomUUID} from 'node:crypto';
import {collectSearch} from './search';
import {collectSources} from './sources';
import {actions,compareSources,outcomes} from './plan';
import {allTopicTexts,addTopics,openTopicCount,pendingAutoBriefCount} from '@/lib/engine/topics-store';
import {AUTO_REFILL_BRIEFS} from '@/lib/engine/refill-briefs';

export const growthEnabled=()=>process.env.CONTENT_GROWTH==='true';

export async function locked<T>(name:string,work:()=>Promise<T>){
  const token=randomUUID();
  const {data,error}=await db.rpc('claim_growth_lock',{lock_name:name,owner_id:token});
  if(error) throw new Error('Growth migration missing or inaccessible');
  if(!data) return null;
  try{return await work()}finally{await db.from('growth_locks').delete().eq('name',name).eq('token',token)}
}
export async function history(limit=8){
  const {data,error}=await db.from('growth_snapshots').select('day,report,updated_at').order('day',{ascending:false}).limit(limit);
  if(error) throw new Error('Growth history unavailable');
  return data??[];
}

export async function cohort(start:string,end:string,fields=['btech_qualification','mba_qualification','iem_enrolment_verified_at']):Promise<ReturnType<typeof outcomes>|null>{
  const rows=[];
  for(let i=0;i<20000;i+=500){
    const {data,error,count}=await db.from('leads').select(['status','source','utm',...fields].join(','),{count:'exact'})
      .eq('source','website').eq('utm->>utm_medium','organic').gte('created_at',start+'T00:00:00+05:30')
      .lte('created_at',end+'T23:59:59.999999+05:30').order('id').range(i,i+499);
    if(error?.code==='42703'||error?.code==='PGRST204'){
      const available=fields.filter(f=>!error.message.includes(f));
      if(available.length<fields.length)return cohort(start,end,available);
    }
    if(error||count===null||!data) return null;
    rows.push(...data);
    if(rows.length===count)return outcomes(rows as unknown as Parameters<typeof outcomes>[0],fields);
    if(data.length<500)return null;
  }
  return null;
}

type GrowthReport = {
 complete:boolean; tasks:ReturnType<typeof actions>; sources:ReturnType<typeof compareSources>;
 window:{start:string;end:string;previousStart:string;previousEnd:string}|null;
 current:ReturnType<typeof outcomes>|null; previous:ReturnType<typeof outcomes>|null;
};
export async function daily(now=new Date()){
  const day=new Date(now.getTime()+19800000).toISOString().slice(0,10);
  const [last]=await history(1);
  if(last?.day===day && (last.report.complete || now.getTime()-Date.parse(last.updated_at)<3*3600000))return last.report as GrowthReport;
  const [search,sources]=await Promise.all([collectSearch(now).catch(()=>null),collectSources().catch(()=>[])]);
  const checks=compareSources(sources,last?.report.sources??[]);
  const [current,previous]=search?await Promise.all([cohort(search.start,search.end),cohort(search.previousStart,search.previousEnd)]):[null,null];
  const tasks=actions(search?.rows??[]);
  const report={complete:!!(search&&current&&previous&&checks.length&&checks.every(s=>!s.error)),
    window:search?{start:search.start,end:search.end,previousStart:search.previousStart,previousEnd:search.previousEnd}:null,
    tasks,sources:checks,current,previous};
  const {error}=await db.from('growth_snapshots').upsert({day,report,updated_at:now.toISOString()});
  if(error)throw new Error('Growth report could not be saved');
  return report;
}

// Search text is untrusted. Pick an editorial brief by intent without interpolating the query into a model prompt.
export async function prepareQueue(report:Awaited<ReturnType<typeof daily>>){
  if(!report.window || !report.sources.length || report.sources.some(s=>s.error) ||
    process.env.CONTENT_AUTO_REFILL!=='true'||await openTopicCount()||await pendingAutoBriefCount())return 0;
  const known=new Set((await allTopicTexts()).map(t=>t.toLowerCase()));
  const order=new Set<number>();
  for(const task of report.tasks){
    if(task.kind==='compare URLs'||task.locale==='bn')continue;
    const q=task.query.toLowerCase();
    if(task.key==='direct')order.add(1);
    if(task.key==='practice'||task.key==='exam')order.add(5);
    if(task.key==='fees')order.add(3);
    if(task.key==='brief'||task.key==='admission')order.add(q.includes('payment')?3:q.includes('offer')?4:q.includes('branch')?2:0);
  }
  const next=[...order].map(i=>AUTO_REFILL_BRIEFS[i]).find(b=>!known.has(b.topic.toLowerCase()));
  return next?addTopics([next]):0;
}
