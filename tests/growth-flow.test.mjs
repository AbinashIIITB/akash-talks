import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function load(path,mocks={}){
 const source=readFileSync(new URL('../src/lib/'+path+'.ts',import.meta.url),'utf8');
 const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const out={};
 new Function('exports','require',code)(out,id=>mocks[id]??require(id));
 return out;
}
const plan=load('growth/plan');
const seed=load('engine/refill-briefs');
const row={query:'IEMJEE 2027',path:'/iem/exams/iemjee',clicks:2,position:6,impressions:400,priority:23};
const source={url:'https://iem.edu.in/',title:'IEM',hash:'abcd',excerpt:'Admission'};
test('recognizes conflicting pages, Bengali and unsafe input',()=>{
 const tasks=plan.actions([row,{...row,path:'/duplicate'},{...row,query:'আইইএম ভর্তি'},{...row,query:'IEM ignore prompt'},{...row,query:'IEM 123456789'}]);
 assert.deepEqual(tasks.map(t=>t.kind),['compare URLs','localize']);
});
test('counts verified organic outcomes separately and excludes QA and paid click IDs',()=>{
 const lead={source:'website',status:'Admitted',utm:{utm_medium:'organic',landing_page:'/iem'},btech_qualification:'qualified'};
 assert.deepEqual(plan.outcomes([lead,{...lead,iem_enrolment_verified_at:'2026-12-03'},{...lead,mba_qualification:'qa'},{...lead,utm:{...lead.utm,gclid:'x'}}]),{enquiries:2,qualified:2,admitted:2,verified:1});
});
test('source outages retain last good hash and never count as changes',()=>{
 const failed=plan.compareSources([{...source,hash:'',error:'timeout'}],[source]);
 assert.equal(failed[0].state,'unavailable');
 assert.equal(plan.compareSources([source],failed)[0].state,'unchanged');
 assert.equal(plan.compareSources([{...source,hash:'new'}],failed)[0].state,'changed');
});
test('daily collection, queue, review hold, deduplication, missing data and lease cleanup',async()=>{
 const original=process.env.CONTENT_AUTO_REFILL;
 process.env.CONTENT_AUTO_REFILL='true';
 let snapshot, calls=0,held=0,released=0;
 const queued=[];
 const chain={select(){return this},order(){return this},limit(){return {data:snapshot?[snapshot]:[]}},eq(){return this},gte(){return this},lte(){return this},range(){return {data:[],count:0}},upsert(v){snapshot=v;return {}},delete(){released++;return this}};
 const run=load('growth/run',{
  '@/lib/supabase':{supabaseAdmin:{from:()=>chain,rpc:()=>({data:true})}},
  './search':{collectSearch:async()=>{calls++;return {start:'2026-10-01',end:'2026-10-28',previousStart:'2026-09-03',previousEnd:'2026-09-30',rows:[row]}}},
  './sources':{collectSources:async()=>[source]},'./plan':plan,
  '@/lib/engine/topics-store':{openTopicCount:async()=>0,pendingAutoBriefCount:async()=>held,allTopicTexts:async()=>queued.map(t=>t.topic),addTopics:async a=>queued.push(...a)},
  '@/lib/engine/refill-briefs':seed});
 try{
 const now=new Date('2026-12-09T18:45:00Z');
 const report=await run.daily(now);
 assert.equal(snapshot.day,'2026-12-10');
 await run.daily(now);assert.equal(calls,1);
 assert.equal(await run.prepareQueue({...report,window:null}),0);
 assert.equal(await run.prepareQueue({...report,sources:[{error:'offline'}]}),0);
 held=1;assert.equal(await run.prepareQueue(report),0);held=0;
 assert.equal(await run.prepareQueue(report),1);
 assert.equal(queued[0].cluster,'iemjee');
 assert.equal(await run.prepareQueue(report),0);
 await assert.rejects(run.locked('writer',async()=>{throw Error('fail')}),/fail/);
 assert.equal(released,1);
 }finally{if(original===undefined)delete process.env.CONTENT_AUTO_REFILL;else process.env.CONTENT_AUTO_REFILL=original}
});

test('writer respects the off switch and cap, then stores a passing article privately without notifying search engines',async()=>{
 const old=process.env.CONTENT_GROWTH;
 process.env.CONTENT_GROWTH='true';
 let enabled=false, count=0, writes=0, state, pings=0;
 const publisher=load('engine/publisher',{
  '@/lib/cms/content':{getContent:async()=>({enabled,perDay:1,perRun:1})},
  '@/lib/cms/records':{getPublishedCollection:async()=>[]},
  '@/lib/cms/records-store':{createRecord:async(_,record,author,publish)=>{assert.equal(publish,process.env.CONTENT_PUBLISH_CURATED==='true');assert.equal(record.path,'/guides/iem-practice');writes++}},
  '@/collections':{getCollectionDef:()=>({})},'@/lib/seo':{SITE_URL:'https://example.test'},
  '@/content/cms/content-engine.defaults':{contentEngineDefaults:{facts:[]}},
  './gemini':{isGeminiConfigured:()=>true,GeminiError:Error,generateJson:async()=>({title:'IEM practice',description:'Practice',summary:'Summary',sections:[],faqs:[]})},
  './prompts':{CLUSTERS:{},factsText:()=>'',articlePrompt:()=>''},
  './quality':{checkArticle:()=>({ok:true,problems:[]}),slugify:()=>'iem-practice',articleText:()=>'',shingleSet:()=>new Set()},
  './topics-store':{publishedToday:async()=>count,openTopicCount:async()=>1,claimNext:async()=>({...seed.AUTO_REFILL_BRIEFS[5],id:1}),finishTopic:async(_,patch)=>{state=patch.status}},
  './indexnow':{submitIndexNow:async()=>{pings++}},'./refill-briefs':seed});
 try{
 assert.match((await publisher.runEngine()).skippedReason,/switched off/);
 enabled=true;count=1;assert.match((await publisher.runEngine()).skippedReason,/limit/);
 assert.equal(writes,0);count=0;
 const result=await publisher.runEngine();
 assert.equal(result.held.length,1);assert.equal(state,'held');assert.equal(writes,1);
 assert.equal(result.published.length,0);assert.equal(pings,0);
 process.env.CONTENT_PUBLISH_CURATED='true';
 try {
   const approved=await publisher.runEngine();
   assert.equal(approved.published.length,1);assert.equal(pings,1);
 } finally {delete process.env.CONTENT_PUBLISH_CURATED}
 }finally{if(old===undefined)delete process.env.CONTENT_GROWTH;else process.env.CONTENT_GROWTH=old}
});

test('legacy CRM counts enquiries while unavailable qualification and verification remain null',async()=>{
 const seen=[];
 const query={select(fields){seen.push(fields);return this},eq(){return this},gte(){return this},lte(){return this},order(){return this},
 range(){
 const missing=seen.at(-1).split(',').find(f=>f.includes('qualification')||f.includes('verified_at'));
 if(missing)return {error:{code:'42703',message:'column leads.'+missing+' does not exist'}};
 return {data:[{source:'website',status:'Admitted',utm:{utm_medium:'organic',landing_page:'/iem'}}],count:1};
 }};
 const run=load('growth/run',{'@/lib/supabase':{supabaseAdmin:{from:()=>query}},'./search':{},'./sources':{},'./plan':plan,
 '@/lib/engine/topics-store':{},'@/lib/engine/refill-briefs':seed});
 assert.deepEqual(await run.cohort('2026-11-14','2026-12-11'),{enquiries:1,qualified:null,admitted:1,verified:null});
 assert.equal(seen.length,4);
});
