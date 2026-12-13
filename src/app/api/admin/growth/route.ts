import {checkAdminAuth} from '@/lib/auth';
import {growthEnabled,history} from '@/lib/growth/run';
export const dynamic='force-dynamic';
export async function GET(){
 if(!(await checkAdminAuth()))return Response.json({error:'Unauthorized'},{status:401});
 if(!growthEnabled())return Response.json({enabled:false});
 try{return Response.json({enabled:true,items:await history(91)},{headers:{'Cache-Control':'private, no-store'}})}
 catch{return Response.json({error:'Growth history unavailable. Check the migration.'},{status:503})}
}
