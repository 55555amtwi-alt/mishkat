import {valid,isDemoScope,scopeSql,schema,requestedScope} from './complex-schema';
export {scopeSql,isDemoScope} from './complex-schema';
import {AsyncLocalStorage} from 'node:async_hooks';
import {bindings} from './bindings.server';
import type {D1Database} from '@cloudflare/workers-types';
export type Complex={id:string;name:string};
const storage=new AsyncLocalStorage<string>();
export const currentComplex=()=>storage.getStore()??'main';
export const runInComplex=<T>(id:string,fn:()=>T):T=>storage.run(id,fn);
export function globalDatabase(){const d=bindings().DB;if(!d)throw Error('Database unavailable');return d;}
export function scopedDatabase(id=currentComplex()):D1Database{const db=globalDatabase();if(id==='main')return db;return new Proxy(db,{get(target,key){if(key==='prepare')return (sql:string)=>target.prepare(scopeSql(sql,id));if(key==='batch')return target.batch.bind(target);throw Error('Unsupported scoped database operation: '+String(key));}});}
export async function ensureComplexDirectory(){const db=globalDatabase();await db.batch([db.prepare('CREATE TABLE IF NOT EXISTS mishkat_complex_directory (id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,created INTEGER NOT NULL)'),db.prepare("CREATE TABLE IF NOT EXISTS mishkat_complex_settings (id INTEGER PRIMARY KEY CHECK(id=1), name TEXT NOT NULL)"),db.prepare("INSERT OR IGNORE INTO mishkat_complex_directory SELECT 'main',COALESCE((SELECT name FROM mishkat_complex_settings WHERE id=1),'جهة التحفيظ'),0")]);}
export async function complexes(){await ensureComplexDirectory();return (await globalDatabase().prepare('SELECT id,name FROM mishkat_complex_directory ORDER BY created,id').all<Complex>()).results;}
export async function provisionComplex(name:string){await ensureComplexDirectory();const db=globalDatabase();const count=await db.prepare('SELECT COUNT(*) n FROM mishkat_complex_directory').first<{n:number}>();if((count?.n??0)>=20)throw Error('Complex limit');const id='c_'+crypto.randomUUID().replaceAll('-','').slice(0,16);await db.batch([...schema.map(sql=>db.prepare(scopeSql(sql,id))),db.prepare('INSERT INTO mishkat_complex_directory VALUES(?,?,?)').bind(id,name,Date.now())]);return {id,name};}
export async function requestComplex(request:Request){const id=requestedScope(request);if(!id||id==='main')return id;const cookie=request.headers.get('cookie')??'',tenant=cookie.split(';').map(v=>v.trim()).find(v=>v.startsWith('mishkat_demo_tenant='))?.slice('mishkat_demo_tenant='.length)??'';if(id==='demo')return /^d_[a-f0-9]{16}$/.test(tenant)?tenant:'demo';if(isDemoScope(id))return tenant===id?id:null;await ensureComplexDirectory();return (await globalDatabase().prepare('SELECT id FROM mishkat_complex_directory WHERE id=?').bind(id).first<{id:string}>())?.id??null;}
