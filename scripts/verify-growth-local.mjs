import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from 'node:net';

assert.ok(existsSync('.next/BUILD_ID'),'Run npm run build first');
assert.ok(!['.env','.env.local','.env.production','.env.production.local'].some(existsSync),'Use an isolated checkout with no environment files');
const probe=createServer();
probe.listen(0,'127.0.0.1');
await once(probe,'listening');
const port=probe.address().port;
await new Promise(resolve=>probe.close(resolve));
const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(systemroot|path|temp|tmp|home|userprofile)$/i.test(k)));
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{
 env:{...env,NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1'},stdio:'inherit',windowsHide:true
});
const get=path=>fetch('http://127.0.0.1:'+port+path,{redirect:'manual',signal:AbortSignal.timeout(15000)});
try{
 for(let i=0;i<60;i++){
   if(child.exitCode!==null)throw Error('Local server exited early');
   try{await get('/robots.txt');break}catch{await delay(300)}
 }
 for(const [path,expected,match] of [
 ['/tools/iem-course-fit',200,'IEM Course Fit'],
 ['/tools/iemjee-study-planner',200,'/tools/iem-course-fit'],
 ['/iem/exams/iemjee',200,'/tools/iemjee-study-planner'],
 ['/sitemap.xml',200,'/sitemaps/guides-1.xml'],
 ['/sitemaps/guides-1.xml',200,'/tools/iem-course-fit'],
 ['/api/admin/growth',401],['/api/cron/content-publish',401]
 ]){
 const r=await get(path);
 assert.equal(r.status,expected,path+' returned '+r.status);
 if(match)assert.ok((await r.text()).includes(match),path+' missing '+match);
 console.log('PASS',path);
 }
}finally{child.kill()}
