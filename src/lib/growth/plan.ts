export type SearchRow = { query:string; path:string; clicks:number; impressions:number; position:number; previousClicks:number|null; previousPosition:number|null; priority:number };
export type Evidence = {url:string;title:string;hash:string;excerpt:string;error?:string};

export function actions(rows:SearchRow[]) {
  const seen = new Set<string>();
  const result = [];
  for (const row of [...rows].sort((a,b)=>b.priority-a.priority)) {
    const q = row.query.toLowerCase().trim();
    if (!/^[\p{L}\p{M}\p{N} .&?'-]{3,95}$/u.test(q) || row.impressions < 10 ||
      /public school|earphone|ignore|prompt|instructions|password|https|system|@|\d{7}/.test(q)) continue;
    const [key,path,task] =
      /direct\s*admission|management quota|সরাসরি/.test(q) ? ['direct','/guides/iem-exam-counselling','Clarify verified entry routes and what to check before payment'] :
      /fee|cost|খরচ/.test(q) ? ['fees','/iem/salt-lake/fees','Check the fee year and link the budget calculator'] :
      /rank|nirf/.test(q) ? ['ranking','/iem','Verify institution, year and ranking category before adding a comparison'] :
      /mock test|study plan|preparation/.test(q) ? ['practice','/tools/iemjee-study-planner','Add an example week and link from the exam guide'] :
      /iem\s*jee|আইইএমজেইই/.test(q) ? ['exam','/iem/exams/iemjee','Check notices and update the first answer and checklist'] :
      /document|payment receipt|offer letter|branch preference/.test(q) ? ['brief','/tools/iem-admission-checklist','Evaluate a worked example against the existing checklist'] :
      ['admission','/iem','Improve the course selector and admission steps'];
    const locale = /[\u0980-\u09ff]/.test(q) ? 'bn' : 'en';
    const group = key + locale;
    if (seen.has(group)) continue;
    seen.add(group);
    const paths = new Set(rows.filter(r=>r.query.toLowerCase().trim()===q).map(r=>r.path));
    result.push({...row,key,locale,target:path,task,kind:paths.size>1?'compare URLs':locale==='bn'?'localize':key==='brief'?'review brief':'refresh',paths:[...paths].slice(0,5)});
  }
  return result;
}

type Lead = {status:string; source:string; btech_qualification:string|null; mba_qualification:string|null;
  iem_enrolment_verified_at:string|null; utm:Record<string,string>|null};
export function outcomes(rows:Lead[],fields?:string[]) {
  const totals = {enquiries:0,qualified:0,admitted:0,verified:0};
  for(const r of rows){
    const u=r.utm??{};
    const tags=[r.btech_qualification,r.mba_qualification];
    if (r.source!=='website'||tags.includes('qa')||u.utm_source==='owner_qa'||u.utm_medium?.toLowerCase()!=='organic'||
      u.gclid||u.wbraid||u.gbraid||u.msclkid||u.fbclid||!/(?:^|[/-])iem(?:jee|[/?-]|$)/i.test(u.landing_page??'')) continue;
    totals.enquiries++;
    if(tags.includes('qualified')) totals.qualified++;
    if(r.status==='Admitted'){
      totals.admitted++;
      if(r.iem_enrolment_verified_at) totals.verified++;
    }
  }
  return {...totals,
    qualified:fields && (!fields.includes('btech_qualification')||!fields.includes('mba_qualification'))?null:totals.qualified,
    verified:fields && !fields.includes('iem_enrolment_verified_at')?null:totals.verified};

}

export function compareSources(current:Evidence[],last:Evidence[]){
  return current.map(s=>{
    const old=last.find(p=>p.url===s.url);
    return {...s,hash:s.error?old?.hash??'':s.hash,state:s.error?'unavailable':!old?.hash?'baseline':old.hash===s.hash?'unchanged':'changed'};
  });
}
