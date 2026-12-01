import {loginClientMetadata} from './login-client-metadata';
import {ensureDemoSchema,seedDemoData} from './demo.server';
import {ownerName,ownerLoginAllowed} from './owner-identity';
import {ownerLoginName} from './owner-identity.server';
import {ensureSecurity,ownerMfaRequired,ownerMfaTag,verifyOwnerTotp,personKey,accepted,audit,resetSecurityCache} from './security.server';
import {idleSeconds,policyVersion} from './security-policy';
import {normalizeDigits} from './normalize';
import {complexes,currentComplex,globalDatabase,scopedDatabase,runInComplex,scopeSql,isDemoScope} from './complex-scope.server';
import { env } from 'cloudflare:workers';
import { getCookie, setCookie, deleteCookie, getRequestHeader } from '@tanstack/react-start/server';
const cookieName = 'mishkat_session';
const demoCookieName = 'mishkat_demo_session';
const sessionCookieName=()=>isDemoScope(currentComplex())?demoCookieName:cookieName;
const rememberCookieName=()=>isDemoScope(currentComplex())?'mishkat_demo_remember':'mishkat_remember';
const encode = (s:string) => new TextEncoder().encode(s);
async function digest(s:string) {
  const v = await crypto.subtle.digest('SHA-256', encode(s));
  return Array.from(new Uint8Array(v), b=>b.toString(16).padStart(2,'0')).join('');
}
export async function deriveCode(code:string,salt:string){const key=await crypto.subtle.importKey('raw',encode(code),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode(salt),iterations:100000},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');}
export function database(){return scopedDatabase();}
export async function rawAccount(){
 if(currentComplex()==='demo')return null;
 const value=getCookie(sessionCookieName());if(!value||value.length>150)return null;
 const d=database(),id=await digest(value),now=Date.now();
 const row=await d.prepare('SELECT username,expires FROM mishkat_sessions WHERE id=? AND expires>?').bind(id,now).first<{username:string;expires:number}>();if(!row)return null;
 await ensureSecurity();
 if(row.username===ownerName&&ownerMfaRequired()&&!await d.prepare('SELECT session_id FROM mishkat_owner_mfa_sessions_v2 WHERE session_id=? AND expires>? AND secret_tag=?').bind(id,now,await ownerMfaTag()).first())return null;
 const person=await personKey(row.username);if(!person)return null;
 if(person!=='owner'&&await d.prepare('SELECT person_id FROM mishkat_account_freezes WHERE person_id=?').bind(person).first())return null;
 // Renew on authenticated activity; throttle renewal to at most once every minute.
 if(row.expires<now+idleSeconds*1000-60000){const expires=now+idleSeconds*1000;await d.batch([d.prepare('UPDATE mishkat_sessions SET expires=? WHERE id=? AND expires>?').bind(expires,id,now),d.prepare('UPDATE mishkat_owner_mfa_sessions_v2 SET expires=? WHERE session_id=? AND expires>?').bind(expires,id,now)]);if(getCookie(rememberCookieName())==='1'){const options={httpOnly:true,secure:true,sameSite:'strict' as const,path:'/',maxAge:idleSeconds};setCookie(sessionCookieName(),value,options);setCookie(rememberCookieName(),'1',options);}}
 return {username:row.username,person};
}
export async function account(){const a=await rawAccount();return a&&await accepted(a.person)?a:null;}
export async function signIn(username:string,code:string,remember:boolean,otp:string=''){
 username=normalizeDigits(username);const db=globalDatabase(),now=Date.now(),key=await digest(username);
 const row=await db.prepare('SELECT attempts,expires FROM mishkat_attempts WHERE id=?').bind(key).first<{attempts:number;expires:number}>();
 if(row&&row.expires>now&&row.attempts>=8)return {ok:false as const,message:'محاولات كثيرة، حاول لاحقًا.'};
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
 await db.prepare('INSERT INTO mishkat_attempts VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN expires>? THEN attempts+1 ELSE 1 END,expires=CASE WHEN expires>? THEN expires ELSE excluded.expires END').bind(key,now+900000,now,now).run();
 return {ok:false as const,message:matches.length&&mfa?'أدخل رمز التحقق الصحيح من تطبيق المصادقة.':'اسم المستخدم أو الرمز غير صحيح.',requiresOtp:!!matches.length&&mfa};}
 await db.prepare('DELETE FROM mishkat_attempts WHERE id=?').bind(key).run();await signOut();
 const token=crypto.randomUUID()+crypto.randomUUID(),sessionId=await digest(token),duration=idleSeconds;
 const active:typeof all=[],sessionUsername=owner?ownerName:username;
 const metadata=loginClientMetadata(getRequestHeader('user-agent')??'',getRequestHeader('cf-connecting-ip')??'');
 for(const c of matches)await runInComplex(c.id,async()=>{await ensureSecurity();const d=database();const writes=[owner?d.prepare('INSERT INTO mishkat_sessions VALUES(?,?,?)').bind(sessionId,sessionUsername,now+duration*1000):d.prepare('INSERT INTO mishkat_sessions SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM mishkat_roster r WHERE r.username=? AND NOT EXISTS (SELECT 1 FROM mishkat_account_freezes f WHERE f.person_id=r.id))').bind(sessionId,sessionUsername,now+duration*1000,username)];if(!owner)writes.push(d.prepare('INSERT INTO mishkat_login_history SELECT ?,r.id,?,?,?,? FROM mishkat_roster r JOIN mishkat_sessions s ON s.username=r.username AND s.id=? WHERE r.username=?').bind(sessionId,now,metadata.device,metadata.browser,metadata.network,sessionId,username));if(mfa)writes.push(d.prepare('INSERT INTO mishkat_owner_mfa_sessions_v2 VALUES(?,?,?)').bind(sessionId,now+duration*1000,await ownerMfaTag()));writes.push(d.prepare('DELETE FROM mishkat_sessions WHERE expires<=?').bind(now),d.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE expires<=? OR session_id NOT IN (SELECT id FROM mishkat_sessions)').bind(now));const result=await d.batch(writes);if(result[0].meta.changes===1)active.push(c);});
 if(!active.length)return {ok:false as const,message:'الحساب غير متاح. يرجى التواصل مع الإدارة.'};
 const options={httpOnly:true,secure:true,sameSite:'strict' as const,path:'/',...(remember?{maxAge:duration}:{})};setCookie('mishkat_remember',remember?'1':'0',options);setCookie(cookieName,token,options);
 return {ok:true as const,message:'',complexes:active,isOwner:owner};
}
export async function demoSignIn(role:'student'|'teacher'|'supervisor',permissions:string[]=[],forcedScope?:string){
 const current=currentComplex(),tenant=getCookie('mishkat_demo_tenant');
 const scope=forcedScope??(isDemoScope(current)&&current!=='demo'?current:/^d_[a-f0-9]{16}$/.test(tenant??'')?tenant!:'d_'+crypto.randomUUID().replaceAll('-','').slice(0,16));
 if(!isDemoScope(scope)||scope==='demo')throw Error('Demo mode only');
 await ensureDemoSchema(scope);
 const now=Date.now(),token=crypto.randomUUID()+crypto.randomUUID(),sessionId=await digest(token),expires=now+idleSeconds*1000;
 const username=role==='student'?'demo-student':role==='teacher'?'demo-teacher':'demo-supervisor';
 await runInComplex(scope,async()=>{
  await signOut();
  await ensureSecurity();await seedDemoData(scope);
  const d=database(),member=await d.prepare('SELECT id FROM mishkat_roster WHERE username=? AND role=?').bind(username,role).first<{id:string}>();
  if(!member)throw Error('Demo account unavailable');
  if(role==='supervisor')await d.prepare('UPDATE mishkat_roster SET permissions=? WHERE id=?').bind(JSON.stringify([...new Set(permissions)]),member.id).run();
  await d.batch([d.prepare('DELETE FROM mishkat_sessions WHERE expires<=?').bind(now),d.prepare('INSERT INTO mishkat_sessions VALUES(?,?,?)').bind(sessionId,username,expires),d.prepare('INSERT OR IGNORE INTO mishkat_policy_acceptance VALUES(?,?,?)').bind(member.id,policyVersion,now)]);
  const metadata=loginClientMetadata(getRequestHeader('user-agent')??'',getRequestHeader('cf-connecting-ip')??'');
  await d.prepare('INSERT OR REPLACE INTO mishkat_login_history(session_id,person_id,logged_at,device,browser,network) VALUES(?,?,?,?,?,?)').bind(sessionId,member.id,now,metadata.device,metadata.browser,metadata.network).run();
 });
 const options={httpOnly:true,secure:true,sameSite:'strict' as const,path:'/',maxAge:idleSeconds};
 setCookie('mishkat_demo_tenant',scope,options);setCookie('mishkat_demo_remember','1',options);setCookie(demoCookieName,token,options);return {scope};
}
export async function resetDemoSignIn(role:'student'|'teacher'|'supervisor',permissions:string[]=[]){
 const current=currentComplex(),tenant=getCookie('mishkat_demo_tenant'),scope=isDemoScope(current)&&current!=='demo'?current:/^d_[a-f0-9]{16}$/.test(tenant??'')?tenant!:'d_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
 if(!isDemoScope(scope)||scope==='demo')throw Error('Demo mode only');
 const db=globalDatabase(),rows=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE ?").bind(scope+'_mishkat_%').all<{name:string}>();
 const drops=rows.results.filter(r=>r.name.startsWith(scope+'_mishkat_')&&/^[a-zA-Z0-9_]+$/.test(r.name)).map(r=>db.prepare('DROP TABLE IF EXISTS "'+r.name.replaceAll('"','""')+'"'));
 if(drops.length)await db.batch(drops);
 resetSecurityCache(scope);
 return demoSignIn(role,permissions,scope);
}
export async function availableComplexes(){const a=await rawAccount();if(!a)throw Error('Unauthorized');const all=await complexes();if(a.person==='owner')return all;const value=getCookie(sessionCookieName());if(!value)return [];const id=await digest(value),now=Date.now();const list:typeof all=[];for(const c of all){if(await scopedDatabase(c.id).prepare('SELECT id FROM mishkat_sessions WHERE id=? AND expires>?').bind(id,now).first())list.push(c);}return list;}
export async function authorizeComplex(target:string){const a=await rawAccount();if(!a)throw Error('Unauthorized');const all=await availableComplexes();if(!all.some(c=>c.id===target))throw Error('Unauthorized');if(a.person==='owner'){const value=getCookie(sessionCookieName());if(!value)throw Error('Unauthorized');const id=await digest(value),expires=Date.now()+idleSeconds*1000;await runInComplex(target,async()=>{await ensureSecurity();const d=database(),writes=[d.prepare('INSERT INTO mishkat_sessions VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET expires=excluded.expires').bind(id,a.username,expires)];if(ownerMfaRequired())writes.push(d.prepare('INSERT INTO mishkat_owner_mfa_sessions_v2 VALUES(?,?,?) ON CONFLICT(session_id) DO UPDATE SET expires=excluded.expires,secret_tag=excluded.secret_tag').bind(id,expires,await ownerMfaTag()));await d.batch(writes);});}return true;}
export function clearSessionCookies(){deleteCookie(sessionCookieName(),{path:'/'});deleteCookie(rememberCookieName(),{path:'/'});if(isDemoScope(currentComplex()))deleteCookie('mishkat_demo_tenant',{path:'/'});}
export async function signOut() {
  const value=getCookie(sessionCookieName());
  if(value){const id=await digest(value),scopes=isDemoScope(currentComplex())?[currentComplex()]:[...new Set([...(await complexes()).map(c=>c.id),currentComplex()])];for(const scope of scopes)await runInComplex(scope,async()=>{await ensureSecurity();const d=database();await d.batch([d.prepare('DELETE FROM mishkat_sessions WHERE id=?').bind(id),d.prepare('DELETE FROM mishkat_owner_mfa_sessions_v2 WHERE session_id=?').bind(id)]);});}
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
 const owner=a.person==='owner',current=currentComplex(),value=getCookie(sessionCookieName());
 if(!value)throw Error('Unauthorized');
 const tokenId=await digest(value),all=isDemoScope(current)?[{id:current,name:'مشكاة التجريبية'}]:await complexes();if(!all.some(c=>c.id===current))all.push({id:current,name:'جهة التحفيظ'});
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
