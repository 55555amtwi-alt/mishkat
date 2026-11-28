import {createServerFn} from '@tanstack/react-start';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {currentComplex} from './complex-scope.server';
import {integrityChecks} from './system-checks';
async function access(){const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');return database();}
export const systemHealth=createServerFn({method:'GET'}).handler(async()=>{
 const d=await access(),start=Date.now();let databaseOk=false,rosterOk=false,dbMs:number|null=null;
 try{const r=await d.prepare('SELECT 1 ok').first<{ok:number}>();databaseOk=r?.ok===1;dbMs=Date.now()-start;}catch{}
 try{await d.prepare('SELECT id FROM mishkat_roster LIMIT 1').first();rosterOk=true;}catch{}
 return {checkedAt:Date.now(),complexId:currentComplex(),databaseOk,rosterOk,dbMs,serverMs:Date.now()-start};
});
export const scanIntegrity=createServerFn({method:'POST'}).handler(async()=>{
 const d=await access(),started=Date.now();
 const checks=await Promise.all(integrityChecks.map(async c=>{try{const r=await d.prepare(c.sql).first<{n:number}>();return {id:c.id,label:c.label,count:r?.n??0,ok:true};}catch{return {id:c.id,label:c.label,count:null,ok:false};}}));
 return {checkedAt:Date.now(),complexId:currentComplex(),elapsedMs:Date.now()-started,checks};
});
