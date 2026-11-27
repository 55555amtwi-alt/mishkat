import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { account, database, signIn, signOut } from './mishkat.server';
import surahs from '../surahs.json';
import {actor} from './attendance.server';
export const login = createServerFn({method:'POST'}).inputValidator(z.object({username:z.string().trim().min(1).max(60),code:z.string().min(1).max(128),remember:z.boolean()})).handler(async({data})=>signIn(data.username,data.code,data.remember));
export const logout = createServerFn({method:'POST'}).handler(async()=>{await signOut();return true;});
export const profile = createServerFn({method:'GET'}).handler(async()=>{
 const a=await account();if(!a)return null;
 const member=await actor();
 const db=database();
 const pref=await db.prepare('SELECT theme FROM mishkat_preferences WHERE username=?').bind(a.username).first<{theme:string}>();
 const progress=member.role==='student'?await db.prepare('SELECT surah,ayah,state,changed FROM mishkat_progress WHERE username=? ORDER BY changed DESC').bind(a.username).all<{surah:number;ayah:number;state:string;changed:number}>():{results:[]};
 return {username:a.username,role:member.role,full_name:member.full_name,theme:pref?.theme==='light'?'light' as const:'dark' as const,progress:progress.results};
});
export const themeSave = createServerFn({method:'POST'}).inputValidator(z.enum(['dark','light'])).handler(async({data})=>{
 const a=await account();if(!a)throw Error('Unauthorized');
 await database().prepare('INSERT INTO mishkat_preferences VALUES(?,?) ON CONFLICT(username) DO UPDATE SET theme=excluded.theme').bind(a.username,data).run();return true;
});
export const progressSave = createServerFn({method:'POST'}).inputValidator(z.object({surah:z.number().int().min(1).max(114),ayah:z.number().int().min(1).max(286),state:z.enum(['memorized','review','none'])})).handler(async({data})=>{
 const a=await actor();if(a.role!=='student')throw Error('Unauthorized');
 if(data.ayah>surahs[data.surah-1].count)throw Error('Invalid verse');
 const db=database();
 if(data.state==='none') await db.prepare('DELETE FROM mishkat_progress WHERE username=? AND surah=? AND ayah=?').bind(a.username,data.surah,data.ayah).run();
 else await db.prepare('INSERT INTO mishkat_progress VALUES(?,?,?,?,?) ON CONFLICT(username,surah,ayah) DO UPDATE SET state=excluded.state,changed=excluded.changed').bind(a.username,data.surah,data.ayah,data.state,Date.now()).run();
 return true;
});
