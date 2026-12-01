import {effectivePalette,readPalette} from './palette-store.server';
import {ensureDemoSchema} from './demo.server';
import {ownerLoginName} from './owner-identity.server';
import {currentComplex,complexes,isDemoScope} from './complex-scope.server';
import {accepted,ensureSecurity,ownerMfaRequired} from './security.server';
import {policyVersion} from './security-policy';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { account, rawAccount, database, signIn, signOut, activeSessionCount, signOutAll, demoSignIn, resetDemoSignIn } from './mishkat.server';
import surahs from '../surahs.json';
import {actor} from './attendance.server';
export const login = createServerFn({method:'POST'}).validator(z.object({username:z.string().trim().min(1).max(60),code:z.string().min(1).max(128),remember:z.boolean(),otp:z.string().max(6).optional()})).handler(async({data})=>signIn(data.username,data.code,data.remember,data.otp));
export const demoLogin=createServerFn({method:'POST'}).validator(z.object({role:z.enum(['student','teacher','supervisor']),permissions:z.array(z.enum(['accounts','classes','enroll','attendance','milestones','audit','whatsapp','summons','milestoneMessages','aiDevelopment','deputyOwner'])).max(11)})).handler(async({data})=>demoSignIn(data.role,data.permissions));
export const resetDemoLogin=createServerFn({method:'POST'}).validator(z.object({role:z.enum(['student','teacher','supervisor']),permissions:z.array(z.enum(['accounts','classes','enroll','attendance','milestones','audit','whatsapp','summons','milestoneMessages','aiDevelopment','deputyOwner'])).max(11)})).handler(async({data})=>resetDemoSignIn(data.role,data.permissions));
export const logout = createServerFn({method:'POST'}).handler(async()=>{await signOut();return true;});
export const mySessionCount=createServerFn({method:'GET'}).handler(async()=>({count:await activeSessionCount()}));
export const logoutAll=createServerFn({method:'POST'}).handler(async()=>{await signOutAll();return true;});
export const profile = createServerFn({method:'GET'}).handler(async()=>{
 if(isDemoScope(currentComplex())&&currentComplex()!=='demo')await ensureDemoSchema(currentComplex());
 const a=await rawAccount();if(!a)return null;
 const db=database();const member=a.person==='owner'?{role:'owner' as const,full_name:'خالد'}:await db.prepare('SELECT role,full_name FROM mishkat_roster WHERE id=?').bind(a.person).first<{role:'supervisor'|'teacher'|'student';full_name:string}>();if(!member)return null;
 const policyAccepted=await accepted(a.person);
 const pref=await db.prepare('SELECT theme FROM mishkat_preferences WHERE username=?').bind(a.username).first<{theme:string}>();
 const progress=policyAccepted&&member.role==='student'?await db.prepare('SELECT surah,ayah,state,changed FROM mishkat_progress WHERE username=? ORDER BY changed DESC').bind(a.username).all<{surah:number;ayah:number;state:string;changed:number}>():{results:[]};
 const complexId=currentComplex(),complexName=isDemoScope(complexId)?'مشكاة التجريبية':(await complexes()).find(c=>c.id===complexId)?.name??'جهة التحفيظ';
 const director=await db.prepare('SELECT person_id FROM mishkat_director WHERE id=1').first<{person_id:string}>();
 const [palette,organizationPalette]=policyAccepted?await Promise.all([effectivePalette(complexId,a.person),readPalette(complexId)]):[await readPalette(complexId),await readPalette(complexId)];
 return {palette,organizationPalette,complexId,complexName,isDirector:member.role==='supervisor'&&director?.person_id===a.person,policyAccepted,mfaEnabled:a.person==='owner'&&ownerMfaRequired(),username:a.person==='owner'?(ownerLoginName()??a.username):a.username,role:member.role,full_name:member.full_name,theme:pref?.theme==='dark'?'dark' as const:'light' as const,progress:progress.results};
});
export const themeSave = createServerFn({method:'POST'}).validator(z.enum(['dark','light'])).handler(async({data})=>{
 const a=await account();if(!a)throw Error('Unauthorized');
 await database().prepare('INSERT INTO mishkat_preferences VALUES(?,?) ON CONFLICT(username) DO UPDATE SET theme=excluded.theme').bind(a.username,data).run();return true;
});
export const progressSave = createServerFn({method:'POST'}).validator(z.object({surah:z.number().int().min(1).max(114),ayah:z.number().int().min(1).max(286),state:z.enum(['memorized','review','none'])})).handler(async({data})=>{
 const a=await actor();if(a.role!=='student')throw Error('Unauthorized');
 if(data.ayah>surahs[data.surah-1].count)throw Error('Invalid verse');
 const db=database();
 if(data.state==='none') await db.prepare('DELETE FROM mishkat_progress WHERE username=? AND surah=? AND ayah=?').bind(a.username,data.surah,data.ayah).run();
 else await db.prepare('INSERT INTO mishkat_progress VALUES(?,?,?,?,?) ON CONFLICT(username,surah,ayah) DO UPDATE SET state=excluded.state,changed=excluded.changed').bind(a.username,data.surah,data.ayah,data.state,Date.now()).run();
 return true;
});

export const acceptPolicy=createServerFn({method:'POST'}).validator(z.literal(policyVersion)).handler(async()=>{const a=await rawAccount();if(!a)throw Error('Unauthorized');await ensureSecurity();await database().prepare('INSERT OR IGNORE INTO mishkat_policy_acceptance VALUES(?,?,?)').bind(a.person,policyVersion,Date.now()).run();return true;});
export const keepAlive=createServerFn({method:'POST'}).handler(async()=>!!await account());
