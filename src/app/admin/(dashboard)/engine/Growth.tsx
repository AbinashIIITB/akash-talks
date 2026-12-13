'use client';
import {useState,useEffect} from 'react';
import type {actions,compareSources,outcomes} from '@/lib/growth/plan';
type Stats=ReturnType<typeof outcomes>|null;
type Snapshot={day:string;updated_at:string;report:{
 window:{start:string;end:string}|null;current:Stats;previous:Stats;
 tasks:ReturnType<typeof actions>;sources:ReturnType<typeof compareSources>
}};
export default function Growth(){
 const [items,setItems]=useState<Snapshot[]>([]);
 const [message,setMessage]=useState('Loading organic search results…');
 const [index,select]=useState(0);
 useEffect(()=>{fetch('/api/admin/growth',{cache:'no-store'}).then(r=>r.json()).then(d=>{
   setItems(d.items??[]);setMessage(d.error??(d.enabled?'Waiting for first scheduled review.':'Growth collection is disabled.'));
 }).catch(()=>setMessage('Could not load growth reports.'))},[]);
 const r=items[index]?.report;
 if(!r)return <p className="text-sm">{message}</p>;
 return <section className="space-y-4 rounded-xl border bg-white p-5 text-sm">
 <h2 className="text-lg font-bold">IEM organic search · India</h2>
 <label>Snapshot <select className="rounded border p-2" value={index} onChange={e=>select(Number(e.target.value))}>{items.map((x,i)=><option value={i} key={x.day}>{x.day}</option>)}</select></label>
 <p>{r.window?r.window.start+' to '+r.window.end+' compared with the previous 28 days':'Search Console unavailable. Check read access and credentials.'}</p>
 <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{([['enquiries','Organic enquiries'],['qualified','Staff qualified'],['admitted','CRM admitted'],['verified','Verified IEM enrolments']] as const).map(([k,label])=>
 <div key={k} className="rounded-lg bg-slate-50 p-3">{label}<strong className="block text-2xl">{r.current?.[k]??'—'}</strong>Previous {r.previous?.[k]??'—'}</div>)}</div>
 <p>Website CRM records tagged organic on IEM landing pages. Geography is not verified in CRM. A dash means unavailable.</p>
 <h3 className="font-semibold">Editorial priorities</h3>
 {r.tasks.length===0&&<p>No recommendations available for this window.</p>}
 {r.tasks.map(t=><div className="border-t pt-2" key={t.key+t.locale}>
 <strong>{t.query}</strong> · {t.clicks} clicks / {t.impressions} impressions · Position {t.position.toFixed(1)} (previous {t.previousPosition?.toFixed(1)??'—'})
 <p>{t.kind} · {t.task} · <a className="underline" href={t.target}>{t.target}</a></p>
 <p className="break-all text-xs">Ranking URLs {t.paths.join(', ')}</p></div>)}
 <h3 className="font-semibold">Official source checks</h3>
 {!r.sources.length&&<p>Source status unavailable.</p>}
 {r.sources.map(s=><details key={s.url}><summary>{s.title} · {s.state}</summary>
 <a className="underline" href={s.url}>Check original</a><p>{s.error||s.excerpt}</p></details>)}
 </section>
}
