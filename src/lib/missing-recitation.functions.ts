import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {saudiToday} from './school';
import {missingRecitationSql,missingRecitationArgs,type MissingRecitationRow} from './missing-recitation-query';
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const date=new Date(v+'T00:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===v;});
export const missingRecitationReport=createServerFn({method:'POST'}).validator(z.object({circle:z.string().min(1).max(100).nullable(),start:day,end:day,kind:z.enum(['memorization','review','both','either']),presentOnly:z.boolean()})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'attendance'))throw Error('Unauthorized');
 if(x.start>x.end||x.end>saudiToday()||Date.parse(x.end)-Date.parse(x.start)>365*86400000)throw Error('Invalid report dates');
 const d=database();if(x.circle&&!await d.prepare('SELECT id FROM mishkat_classes WHERE id=?').bind(x.circle).first())throw Error('Invalid circle');
 const rows=(await d.prepare(missingRecitationSql).bind(...missingRecitationArgs(x.start,x.end,x.circle,x.kind,x.presentOnly)).all<MissingRecitationRow>()).results;
 if(rows.length>5000)return {rows:[],tooMany:true};
 return {rows,tooMany:false};
});
