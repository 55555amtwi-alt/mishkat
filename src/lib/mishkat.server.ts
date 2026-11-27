import {ensureSecurity,ownerMfaRequired,ownerMfaTag,verifyOwnerTotp,personKey,accepted,audit} from './security.server';
import {idleSeconds} from './security-policy';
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
export async function rawAccount(){
 const value=getCookie(cookieName);if(!value||value.length>150)return null;
 const d=database(),id=await digest(value),now=Date.now();
 const row=await d.prepare('SELECT username,expires FROM mishkat_sessions WHERE id=? AND expires>?').bind(id,now).first<{username:string;expires:number}>();if(!row)return null;
 await ensureSecurity();
 if(row.username==='50505500'&&ownerMfaRequired()&&!await d.prepare('SELECT session_id FROM mishkat_owner_mfa_sessions_v2 WHERE session_id=? AND expires>? AND secret_tag=?').bind(id,now,await ownerMfaTag()).first())return null;
 // Renew on authenticated activity; throttle renewal to at most once every minute.
 if(row.expires<now+idleSeconds*1000-60000){const expires=now+idleSeconds*1000;await d.batch([d.prepare('UPDATE mishkat_sessions SET expires=? WHERE id=? AND expires>?').bind(expires,id,now),d.prepare('UPDATE mishkat_owner_mfa_sessions_v2 SET expires=? WHERE session_id=? AND expires>?').bind(expires,id,now)]);if(getCookie('mishkat_remember')==='1'){const options={httpOnly:true,secure:true,sameSite:'strict' as const,path:'/',maxAge:idleSeconds};setCookie(cookieName,value,options);setCookie('mishkat_remember','1',options);}}
 const person=await personKey(row.username);return person?{username:row.username,person}:null;
}
export async function account(){const a=await rawAccount();return a&&await accepted(a.person)?a:null;}
export async function signIn(username:string, code:string, remember:boolean,otp:string='') {
  username=normalizeDigits(username);
  const settings=env as {MISHKAT_OWNER_CODE?:string};
  
  const db=database(), now=Date.now(), key=await digest(username);
  const row=await db.prepare('SELECT attempts,expires FROM mishkat_attempts WHERE id=?').bind(key).first<{attempts:number;expires:number}>();
  if(row && row.expires>now && row.attempts>=8) return {ok:false,message:'محاولات كثيرة، حاول لاحقًا.'};
  const member=await db.prepare('SELECT salt,verifier,role FROM mishkat_roster WHERE username=?').bind(username).first<{salt:string;verifier:string;role:string}>();
  const expected=username==='50505500'?settings.MISHKAT_OWNER_CODE:null;
  const candidate=await deriveCode(member?.role==='student'?normalizeDigits(code):code,member?.salt??'00000000000000000000000000000000');
  const valid=username==='50505500'?(typeof expected==='string'&&await digest(expected)===await digest(code)):!!member&&candidate===member.verifier;
  const mfa=username==='50505500'&&ownerMfaRequired();
  if(valid&&mfa&&!otp)return {ok:false,message:'أدخل رمز التحقق من تطبيق المصادقة.',requiresOtp:true};
  const verified=valid&&(!mfa||await verifyOwnerTotp(otp));
  if(!verified){
    await db.prepare('INSERT INTO mishkat_attempts VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN expires>? THEN attempts+1 ELSE 1 END,expires=CASE WHEN expires>? THEN expires ELSE excluded.expires END').bind(key,now+900000,now,now).run();
    return {ok:false,message:valid&&mfa?'أدخل رمز التحقق الصحيح من تطبيق المصادقة.':'اسم المستخدم أو الرمز غير صحيح.',requiresOtp:valid&&mfa};
  }
  await db.prepare('DELETE FROM mishkat_attempts WHERE id=?').bind(key).run();
  await signOut();
  await ensureSecurity();const token=crypto.randomUUID()+crypto.randomUUID(), duration=idleSeconds, sessionId=await digest(token);
  const writes=[db.prepare('INSERT INTO mishkat_sessions VALUES(?,?,?)').bind(sessionId,username,now+duration*1000)];if(mfa)writes.push(db.prepare('INSERT INTO mishkat_owner_mfa_sessions_v2 VALUES(?,?,?)').bind(sessionId,now+duration*1000,await ownerMfaTag()));writes.push(db.prepare('DELETE FROM mishkat_sessions WHERE expires<=?').bind(now),db.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE expires<=? OR session_id NOT IN (SELECT id FROM mishkat_sessions)').bind(now),db.prepare('DELETE FROM mishkat_owner_mfa_steps WHERE step<?').bind(Math.floor(now/30000)-10));await db.batch(writes);
  setCookie('mishkat_remember',remember?'1':'0',{httpOnly:true,secure:true,sameSite:'strict',path:'/',...(remember?{maxAge:duration}:{})});
  setCookie(cookieName,token,{httpOnly:true,secure:true,sameSite:'strict',path:'/',...(remember?{maxAge:duration}:{})});
  if(username==='50505500'||member?.role!=='student')await audit((await personKey(username))||'unknown','signIn');
  return {ok:true,message:''};
}
export function clearSessionCookies(){deleteCookie(cookieName,{path:'/'});deleteCookie('mishkat_remember',{path:'/'});}
export async function signOut() {
  const value=getCookie(cookieName);
  if(value){await ensureSecurity();const d=database(),id=await digest(value);await d.batch([d.prepare('DELETE FROM mishkat_sessions WHERE id=?').bind(id),d.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE session_id=?').bind(id)]);}
  clearSessionCookies();
}
