import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {currentComplex,globalDatabase} from './complex-scope.server';
const keys=['organizations','students','teachers','supervisors','circles','attendance','closed','reports'] as const;
const schema=z.array(z.enum(keys)).max(keys.length).refine(x=>new Set(x).size===x.length);
async function access(){const a=await actor();if(a.role!=='owner'&&!(a.role==='supervisor'&&await database().prepare('SELECT person_id FROM mishkat_director WHERE id=1 AND person_id=?').bind(a.id).first()))throw Error('Unauthorized');const d=globalDatabase();await d.prepare('CREATE TABLE IF NOT EXISTS mishkat_dashboard_preferences (scope_id TEXT NOT NULL,person_id TEXT NOT NULL,metric_keys TEXT NOT NULL,PRIMARY KEY(scope_id,person_id))').run();return {d,person:a.id,scope:currentComplex()};}
export const dashboardPreferences=createServerFn({method:'GET'}).handler(async()=>{const a=await access(),r=await a.d.prepare('SELECT metric_keys FROM mishkat_dashboard_preferences WHERE scope_id=? AND person_id=?').bind(a.scope,a.person).first<{metric_keys:string}>();if(r){try{const v=schema.safeParse(JSON.parse(r.metric_keys));if(v.success)return v.data;}catch{}}return [...keys];});
export const saveDashboardPreferences=createServerFn({method:'POST'}).validator(schema).handler(async({data})=>{const a=await access();await a.d.prepare('INSERT INTO mishkat_dashboard_preferences VALUES(?,?,?) ON CONFLICT(scope_id,person_id) DO UPDATE SET metric_keys=excluded.metric_keys').bind(a.scope,a.person,JSON.stringify(data)).run();return data;});
