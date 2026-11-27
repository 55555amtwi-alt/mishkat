import {normalizeDigits} from './normalize';
import { bindings } from './bindings.server';
import { env } from 'cloudflare:workers';
import { getCookie, setCookie, deleteCookie } from '@tanstack/react-start/server';
const cookieName = 'mishkat_session';
const encode = (s:string) => new TextEncoder().encode(s);
async function digest(s:string) {
  const v = await crypto.subtle.digest('SHA-256', encode(s));
  return Array.from(new Uint8Array(v), b=>b.toString(16).padStart(2,'0')).join('');
}
export async function deriveCode(code:string,salt:string){const key=await crypto.subtle.importKey('raw',encode(code),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode(salt),iterations:100000},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');}
export function database() {
  const db=bindings().DB;
  if(!db) throw new Error('Database unavailable');
  return db;
}
export async function account() {
  const value=getCookie(cookieName);
  if(!value || value.length>150) return null;
  return await database().prepare('SELECT username FROM mishkat_sessions WHERE id=? AND expires>?').bind(await digest(value),Date.now()).first<{username:string}>();
}
export async function signIn(username:string, code:string, remember:boolean) {
  username=normalizeDigits(username);
  const settings=env as {MISHKAT_OWNER_CODE?:string};
  
  const db=database(), now=Date.now(), key=await digest(username);
  const row=await db.prepare('SELECT attempts,expires FROM mishkat_attempts WHERE id=?').bind(key).first<{attempts:number;expires:number}>();
  if(row && row.expires>now && row.attempts>=8) return {ok:false,message:'محاولات كثيرة، حاول لاحقًا.'};
  const member=await db.prepare('SELECT salt,verifier,role FROM mishkat_roster WHERE username=?').bind(username).first<{salt:string;verifier:string;role:string}>();
  const expected=username==='1234567890'?settings.MISHKAT_OWNER_CODE:null;
  const candidate=await deriveCode(member?.role==='student'?normalizeDigits(code):code,member?.salt??'00000000000000000000000000000000');
  const valid=username==='1234567890'?(typeof expected==='string'&&await digest(expected)===await digest(code)):!!member&&candidate===member.verifier;
  if(!valid){
    await db.prepare('INSERT INTO mishkat_attempts VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN expires>? THEN attempts+1 ELSE 1 END,expires=CASE WHEN expires>? THEN expires ELSE excluded.expires END').bind(key,now+900000,now,now).run();
    return {ok:false,message:'اسم المستخدم أو الرمز غير صحيح.'};
  }
  await db.prepare('DELETE FROM mishkat_attempts WHERE id=?').bind(key).run();
  await signOut();
  const token=crypto.randomUUID()+crypto.randomUUID(), duration=remember?30*86400:86400;
  await db.prepare('INSERT INTO mishkat_sessions VALUES(?,?,?)').bind(await digest(token),username,now+duration*1000).run();
  setCookie(cookieName,token,{httpOnly:true,secure:true,sameSite:'strict',path:'/',...(remember?{maxAge:duration}:{})});
  return {ok:true,message:''};
}
export async function signOut() {
  const value=getCookie(cookieName);
  if(value) await database().prepare('DELETE FROM mishkat_sessions WHERE id=?').bind(await digest(value)).run();
  deleteCookie(cookieName,{path:'/'});
}
