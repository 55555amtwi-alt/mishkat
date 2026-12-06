import {loginClientMetadata} from './login-client-metadata';
import {ownerName,ownerLoginAllowed} from './owner-identity';
import {ownerLoginName} from './owner-identity.server';
import {ensureSecurity,ownerMfaRequired,ownerMfaTag,verifyOwnerTotp,personKey,accepted,audit} from './security.server';
import {idleSeconds} from './security-policy';
import {reserveLoginAttempt,clearLoginReservation,ownerTransferSql} from './login-attempts.server';
import {normalizeDigits} from './normalize';
import {complexes,currentComplex,globalDatabase,scopedDatabase,runInComplex,scopeSql} from './complex-scope.server';
import { env } from 'cloudflare:workers';
import { getCookie, setCookie, deleteCookie, getRequestHeader } from '@tanstack/react-start/server';
const cookieName = 'mishkat_session';
const encode = (s:string) => new TextEncoder().encode(s);
async function digest(s:string) {
  const v = await crypto.subtle.digest('SHA-256', encode(s));
  return Array.from(new Uint8Array(v), b=>b.toString(16).padStart(2,'0')).join('');
}
export async function deriveCode(code:string,salt:string){const key=await crypto.subtle.importKey('raw',encode(code),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode(salt),iterations:100000},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');}
export function database(){return scopedDatabase();}
export async function rawAccount(){
 const value=getCookie(cookieName);if(!value||value.length>150)return null;
 const d=database(),id=await digest(value),now=Date.now();
 const row=await d.prepare('SELECT username,expires FROM mishkat_sessions WHERE id=? AND expires>?').bind(id,now).first<{username:string;expires:number}>();if(!row)return null;
 await ensureSecurity();
 if(row.username===ownerName&&ownerMfaRequired()&&!await d.prepare('SELECT session_id FROM mishkat_owner_mfa_sessions_v2 WHERE session_id=? AND expires>? AND secret_tag=?').bind(id,now,await ownerMfaTag()).first())return null;
 const person=await personKey(row.username);if(!person)return null;
 if(person!=='owner'&&await d.prepare('SELECT person_id FROM mishkat_account_freezes WHERE person_id=?').bind(person).first())return null;
 // Renew on authenticated activity; throttle renewal to at most once every minute.
 if(row.expires<now+idleSeconds*1000-60000){const expires=now+idleSeconds*1000;await d.batch([d.prepare('UPDATE mishkat_sessions SET expires=? WHERE id=? AND expires>?').bind(expires,id,now),d.prepare('UPDATE mishkat_owner_mfa_sessions_v2 SET expires=? WHERE session_id=? AND expires>?').bind(expires,id,now)]);if(getCookie('mishkat_remember')==='1'){const options={httpOnly:true,secure:true,sameSite:'strict' as const,path:'/',maxAge:idleSeconds};setCookie(cookieName,value,options);setCookie('mishkat_remember','1',options);}}
 return {username:row.username,person};
}
export async function account(){const a=await rawAccount();return a&&await accepted(a.person)?a:null;}
export async function signIn(username:string,code:string,remember:boolean,otp:string=''){
 username=normalizeDigits(username);const db=globalDatabase(),now=Date.now(),key=await digest(username);
 const reservation=await reserveLoginAttempt(db,key,now);
 if(!reservation)return {ok:false as const,message:'محاولات كثيرة، حاول لاحقًا.'};
 const all=await complexes(),configured=ownerLoginName(),expected=(env as {MISHKAT_OWNER_CODE?:string}).MISHKAT_OWNER_CODE;
 // Never shadow an existing ordinary account if a conflicting alias is configured.
 const collision=configured!==null&&username===configured&&configured!==ownerName&&(await Promise.all(all.map(c=>scopedDatabase(c.id).prepare('SELECT id FROM mishkat_roster WHERE username=?').bind(username).first()))).some(Boolean);
 const owner=ownerLoginAllowed(username,configured,collision);
 let matches:typeof all=[],blocked=false;
 if(owner){if(typeof expected==='string'&&await digest(expected)===await digest(code))matches=all;}
 else if(username!==ownerName){for(const c of all){const m=await scopedDatabase(c.id).prepare('SELECT salt,verifier,role FROM mishkat_roster WHERE username=?').bind(username).first<{salt:string;verifier:string;role:string}>();if(m&&await deriveCode(m.role==='student'?normalizeDigits(code):code,m.salt)===m.verifier){const frozen=await runInComplex(c.id,async()=>{await ensureSecurity();return database().prepare('SELECT f.person_id FROM mishkat_account_freezes f JOIN mishkat_roster r ON r.id=f.person_id WHERE r.username=?').bind(username).first();});if(frozen)blocked=true;else matches.push(c);}}if(!matches.length)await deriveCode(code,'00000000000000000000000000000000');}
 if(!matches.length&&blocked)return {ok:false as const,message:'الحساب مجمّد. يرجى التواصل مع إدارة التحفيظ.'};
 const mfa=owner&&ownerMfaRequired();
 if(matches.length&&mfa&&!otp)return {ok:false as const,message:'أدخل رمز التحقق من تطبيق المصادقة.',requiresOtp:true};
 if(!matches.length||(mfa&&!await runInComplex('main',()=>verifyOwnerTotp(otp)))){
 return {ok:false as const,message:matches.length&&mfa?'أدخل رمز التحقق الصحيح من تطبيق المصادقة.':'اسم المستخدم أو الرمز غير صحيح.',requiresOtp:!!matches.length&&mfa};}
 await signOut();
 const token=crypto.randomUUID()+crypto.randomUUID(),sessionId=await digest(token),duration=idleSeconds;
 const active:typeof all=[],sessionUsername=owner?ownerName:username;
 const metadata=loginClientMetadata(getRequestHeader('user-agent')??'',getRequestHeader('cf-connecting-ip')??'');
 for(const c of matches)await runInComplex(c.id,async()=>{await ensureSecurity();const d=database();const writes=[owner?d.prepare('INSERT INTO mishkat_sessions VALUES(?,?,?)').bind(sessionId,sessionUsername,now+duration*1000):d.prepare('INSERT INTO mishkat_sessions SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM mishkat_roster r WHERE r.username=? AND NOT EXISTS (SELECT 1 FROM mishkat_account_freezes f WHERE f.person_id=r.id))').bind(sessionId,sessionUsername,now+duration*1000,username)];if(!owner)writes.push(d.prepare('INSERT INTO mishkat_login_history SELECT ?,r.id,?,?,?,? FROM mishkat_roster r JOIN mishkat_sessions s ON s.username=r.username AND s.id=? WHERE r.username=?').bind(sessionId,now,metadata.device,metadata.browser,metadata.network,sessionId,username));if(mfa)writes.push(d.prepare('INSERT INTO mishkat_owner_mfa_sessions_v2 VALUES(?,?,?)').bind(sessionId,now+duration*1000,await ownerMfaTag()));writes.push(d.prepare('DELETE FROM mishkat_sessions WHERE expires<=?').bind(now),d.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE expires<=? OR session_id NOT IN (SELECT id FROM mishkat_sessions)').bind(now));const result=await d.batch(writes);if(result[0].meta.changes===1)active.push(c);});
 if(!active.length)return {ok:false as const,message:'الحساب غير متاح. يرجى التواصل مع الإدارة.'};
 await clearLoginReservation(db,key,reservation);
 const options={httpOnly:true,secure:true,sameSite:'strict' as const,path:'/',...(remember?{maxAge:duration}:{})};setCookie('mishkat_remember',remember?'1':'0',options);setCookie(cookieName,token,options);
 return {ok:true as const,message:'',complexes:active,isOwner:owner};
}
export async function availableComplexes(){const a=await rawAccount();if(!a)throw Error('Unauthorized');const all=await complexes();if(a.person==='owner')return all;const value=getCookie(cookieName);if(!value)return [];const id=await digest(value),now=Date.now();const list:typeof all=[];for(const c of all){if(await scopedDatabase(c.id).prepare('SELECT id FROM mishkat_sessions WHERE id=? AND expires>?').bind(id,now).first())list.push(c);}return list;}
export async function authorizeComplex(target:string){
 const a=await rawAccount();if(!a)throw Error('Unauthorized');
 const all=await availableComplexes();if(!all.some(c=>c.id===target))throw Error('Unauthorized');
 if(a.person==='owner'){
  const value=getCookie(cookieName);if(!value)throw Error('Unauthorized');
  const source=currentComplex(),id=await digest(value),mfa=ownerMfaRequired(),tag=mfa?await ownerMfaTag():'';
  await runInComplex(target,()=>ensureSecurity());
  const now=Date.now(),expires=now+idleSeconds*1000,d=globalDatabase();
  const q=ownerTransferSql(scopeSql('mishkat_sessions',source),scopeSql('mishkat_sessions',target),scopeSql('mishkat_owner_mfa_sessions_v2',source),scopeSql('mishkat_owner_mfa_sessions_v2',target),mfa);
  const args=[id,a.username,now,...(mfa?[now,tag]:[])];
  const writes=[d.prepare(q.session).bind(expires,...args)];
  if(mfa)writes.push(d.prepare(q.marker).bind(expires,tag,...args,now));
  const results=await d.batch(writes);
  if(results[0].meta.changes!==1||(mfa&&results[1].meta.changes!==1))throw Error('Unauthorized');
 }
 return true;
}
export function clearSessionCookies(){deleteCookie(cookieName,{path:'/'});deleteCookie('mishkat_remember',{path:'/'});}
export async function signOut() {
  const value=getCookie(cookieName);
  if(value){const id=await digest(value),all=await complexes();for(const c of all)await runInComplex(c.id,()=>ensureSecurity());const writes=all.flatMap(c=>{const d=scopedDatabase(c.id);return [d.prepare('DELETE FROM mishkat_sessions WHERE id=?').bind(id),d.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE session_id=?').bind(id)]});if(writes.length)await globalDatabase().batch(writes);}
  clearSessionCookies();
}

/** A browser login may have the same session ID in several authorized organizations.
 * Count it once for the global owner; ordinary accounts remain organization-local. */
export async function activeSessionCount(){
 const a=await rawAccount();if(!a)throw Error('Unauthorized');
 const owner=a.person==='owner',ids=owner?(await complexes()).map(c=>c.id):[currentComplex()],now=Date.now();
 const sql="SELECT id FROM mishkat_sessions WHERE username=? AND expires>?";
 const queries=ids.map(id=>scopeSql(sql,id));const args=ids.flatMap(()=>[a.username,now]);
 if(!queries.length)return 0;
 const r=await globalDatabase().prepare('SELECT COUNT(*) n FROM ('+queries.join(' UNION ')+')').bind(...args).first<{n:number}>();
 return r?.n??0;
}
export async function signOutAll(){
 const a=await rawAccount();if(!a)throw Error('Unauthorized');
 const owner=a.person==='owner',current=currentComplex(),value=getCookie(cookieName);
 if(!value)throw Error('Unauthorized');
 const tokenId=await digest(value),all=await complexes();
 // One atomic D1 batch. Non-owner usernames are independent in each organization.
 // In other organizations remove only the current browser's session, as ordinary logout does.
 const writes=all.flatMap(c=>{const d=scopedDatabase(c.id);
 if(owner||c.id===current)return [
 d.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE session_id IN (SELECT id FROM mishkat_sessions WHERE username=?)').bind(a.username),
 d.prepare('DELETE FROM mishkat_sessions WHERE username=?').bind(a.username)];
 return [d.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE session_id=?').bind(tokenId),d.prepare('DELETE FROM mishkat_sessions WHERE id=?').bind(tokenId)];
 });
 if(writes.length)await globalDatabase().batch(writes);
 clearSessionCookies();
}
