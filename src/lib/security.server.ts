import {env} from 'cloudflare:workers';
import {database} from './mishkat.server';
import {policyVersion} from './security-policy';
const ddl=["CREATE TABLE IF NOT EXISTS mishkat_policy_acceptance (person_id TEXT NOT NULL, version TEXT NOT NULL, accepted_at INTEGER NOT NULL, PRIMARY KEY(person_id,version))","CREATE TABLE IF NOT EXISTS mishkat_guardian_consent_log (id TEXT PRIMARY KEY, student_id TEXT NOT NULL, recorded_by TEXT NOT NULL, consent_kind TEXT NOT NULL, granted INTEGER NOT NULL, version TEXT NOT NULL, recorded_at INTEGER NOT NULL)","CREATE TABLE IF NOT EXISTS mishkat_admin_audit (id TEXT PRIMARY KEY, actor_id TEXT NOT NULL, action TEXT NOT NULL, target_id TEXT NOT NULL, recorded_at INTEGER NOT NULL)","CREATE INDEX IF NOT EXISTS mishkat_audit_date ON mishkat_admin_audit(recorded_at DESC)","CREATE TABLE IF NOT EXISTS mishkat_privacy_requests (id TEXT PRIMARY KEY, person_id TEXT NOT NULL, kind TEXT NOT NULL, message TEXT NOT NULL, created INTEGER NOT NULL, resolved INTEGER)","CREATE TABLE IF NOT EXISTS mishkat_owner_mfa_sessions_v2 (session_id TEXT PRIMARY KEY, expires INTEGER NOT NULL, secret_tag TEXT NOT NULL)","CREATE TABLE IF NOT EXISTS mishkat_owner_mfa_steps (step INTEGER PRIMARY KEY)"];
let ready=false;
export async function ensureSecurity(){if(ready)return;const d=database();await d.batch(ddl.map(sql=>d.prepare(sql)));ready=true;}
export function ownerMfaRequired(){return !!(env as {MISHKAT_OWNER_TOTP_SECRET?:string}).MISHKAT_OWNER_TOTP_SECRET?.trim();}
export async function ownerMfaTag(){const secret=(env as {MISHKAT_OWNER_TOTP_SECRET?:string}).MISHKAT_OWNER_TOTP_SECRET?.trim().toUpperCase().replace(/[\s=]/g,'')||'';const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('mishkat-totp:'+secret));return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');}
export async function verifyOwnerTotp(code:string){
 const secret=(env as {MISHKAT_OWNER_TOTP_SECRET?:string}).MISHKAT_OWNER_TOTP_SECRET?.trim().toUpperCase().replace(/[\s=]/g,'')||'';
 if(!/^[A-Z2-7]{32,128}$/.test(secret)||!/^[0-9]{6}$/.test(code))return false;
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',bytes:number[]=[];let value=0,bits=0;
 for(const c of secret){value=(value<<5)|alphabet.indexOf(c);bits+=5;if(bits>=8){bits-=8;bytes.push((value>>>bits)&255);}}
 const key=await crypto.subtle.importKey('raw',new Uint8Array(bytes),{name:'HMAC',hash:'SHA-1'},false,['sign']);
 const step=Math.floor(Date.now()/30000);
 for(const n of [step,step-1,step+1]){const counter=new ArrayBuffer(8);new DataView(counter).setBigUint64(0,BigInt(n));const mac=new Uint8Array(await crypto.subtle.sign('HMAC',key,counter));const off=mac[mac.length-1]&15;const value=(new DataView(mac.buffer).getUint32(off)&0x7fffffff)%1000000;
 if(String(value).padStart(6,'0')===code){await ensureSecurity();const d=database();const result=await d.prepare('INSERT OR IGNORE INTO mishkat_owner_mfa_steps VALUES(?)').bind(n).run();return result.meta.changes===1;}}
 return false;
}
export async function personKey(username:string){if(username==='50505500')return 'owner';return (await database().prepare('SELECT id FROM mishkat_roster WHERE username=?').bind(username).first<{id:string}>())?.id??null;}
export async function accepted(person:string){await ensureSecurity();return !!await database().prepare('SELECT person_id FROM mishkat_policy_acceptance WHERE person_id=? AND version=?').bind(person,policyVersion).first();}
export async function audit(actor:string,action:string,target:string=''){await ensureSecurity();await database().prepare('INSERT INTO mishkat_admin_audit VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),actor,action,target,Date.now()).run();}
export function guardianStatement(actor:string,student:string,kind:string,granted:boolean){return database().prepare('INSERT INTO mishkat_guardian_consent_log VALUES(?,?,?,?,?,?,?)').bind(crypto.randomUUID(),student,actor,kind,granted?1:0,policyVersion,Date.now());}
