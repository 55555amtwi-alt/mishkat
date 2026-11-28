import {currentComplex} from './complex-scope.server';
import {env} from 'cloudflare:workers';
import {database} from './mishkat.server';
import {policyVersion} from './security-policy';
const ddl=["CREATE TABLE IF NOT EXISTS mishkat_policy_acceptance (person_id TEXT NOT NULL, version TEXT NOT NULL, accepted_at INTEGER NOT NULL, PRIMARY KEY(person_id,version))","CREATE TABLE IF NOT EXISTS mishkat_guardian_consent_log (id TEXT PRIMARY KEY, student_id TEXT NOT NULL, recorded_by TEXT NOT NULL, consent_kind TEXT NOT NULL, granted INTEGER NOT NULL, version TEXT NOT NULL, recorded_at INTEGER NOT NULL)","CREATE TABLE IF NOT EXISTS mishkat_admin_audit (id TEXT PRIMARY KEY, actor_id TEXT NOT NULL, action TEXT NOT NULL, target_id TEXT NOT NULL, recorded_at INTEGER NOT NULL)","CREATE INDEX IF NOT EXISTS mishkat_audit_date ON mishkat_admin_audit(recorded_at DESC)","CREATE TABLE IF NOT EXISTS mishkat_privacy_requests (id TEXT PRIMARY KEY, person_id TEXT NOT NULL, kind TEXT NOT NULL, message TEXT NOT NULL, created INTEGER NOT NULL, resolved INTEGER)","CREATE TABLE IF NOT EXISTS mishkat_owner_mfa_sessions_v2 (session_id TEXT PRIMARY KEY, expires INTEGER NOT NULL, secret_tag TEXT NOT NULL)","CREATE TABLE IF NOT EXISTS mishkat_owner_mfa_steps (step INTEGER PRIMARY KEY)"];
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_audit_details (audit_id TEXT PRIMARY KEY, actor_name TEXT NOT NULL, actor_role TEXT NOT NULL, target_name TEXT NOT NULL, target_role TEXT NOT NULL, detail TEXT NOT NULL)");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_attendance_saved_by (circle_id TEXT NOT NULL, day TEXT NOT NULL, actor_id TEXT NOT NULL, actor_name TEXT NOT NULL, actor_role TEXT NOT NULL, PRIMARY KEY(circle_id,day))");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_milestone_exams (id TEXT PRIMARY KEY, student_id TEXT NOT NULL, number INTEGER NOT NULL, exam_day TEXT NOT NULL, created_at INTEGER NOT NULL, created_by TEXT NOT NULL, sent_at INTEGER, sent_by TEXT, cancelled_at INTEGER, UNIQUE(student_id,number,exam_day))","CREATE INDEX IF NOT EXISTS mishkat_exam_day ON mishkat_milestone_exams(exam_day,created_at)");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_whatsapp_config (id INTEGER PRIMARY KEY CHECK(id=1), phone_id TEXT NOT NULL, token_cipher TEXT NOT NULL, token_iv TEXT NOT NULL, display_phone TEXT NOT NULL, verified_name TEXT NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL)");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_exam_notice_drafts (exam_id TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL)");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_recitation_assessment (circle_id TEXT NOT NULL, student_id TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, lines INTEGER NOT NULL, pages INTEGER NOT NULL, grade TEXT NOT NULL, PRIMARY KEY(circle_id,student_id,day,kind))","CREATE TABLE IF NOT EXISTS mishkat_message_templates (kind TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL)");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_attendance_mark_time (circle_id TEXT NOT NULL, student_id TEXT NOT NULL, day TEXT NOT NULL, state TEXT NOT NULL, marked_at INTEGER NOT NULL, PRIMARY KEY(circle_id,student_id,day))","CREATE TABLE IF NOT EXISTS mishkat_review_workload (student_id TEXT PRIMARY KEY, pages INTEGER NOT NULL)","CREATE TABLE IF NOT EXISTS mishkat_message_switches (actor_id TEXT NOT NULL, kind TEXT NOT NULL, enabled INTEGER NOT NULL, PRIMARY KEY(actor_id,kind))");
const ready=new Set<string>();
ddl.push('CREATE TABLE IF NOT EXISTS mishkat_student_message_pause (student_id TEXT PRIMARY KEY, paused INTEGER NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL)');
ddl.push('CREATE TABLE IF NOT EXISTS mishkat_person_contacts (person_id TEXT PRIMARY KEY, identity_number TEXT UNIQUE, phone TEXT)');
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_director (id INTEGER PRIMARY KEY CHECK(id=1), person_id TEXT NOT NULL, appointed_at INTEGER NOT NULL)","CREATE TABLE IF NOT EXISTS mishkat_complex_settings (id INTEGER PRIMARY KEY CHECK(id=1), name TEXT NOT NULL)");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_admin_summons (id TEXT PRIMARY KEY, batch_id TEXT NOT NULL, teacher_id TEXT NOT NULL, student_id TEXT NOT NULL, circle_id TEXT NOT NULL, created_by TEXT NOT NULL, created_at INTEGER NOT NULL, acknowledged_at INTEGER)","CREATE INDEX IF NOT EXISTS mishkat_summons_teacher ON mishkat_admin_summons(teacher_id,acknowledged_at,created_at)");
ddl.push("CREATE TABLE IF NOT EXISTS mishkat_daily_report_delivery (circle_id TEXT NOT NULL, student_id TEXT NOT NULL, day TEXT NOT NULL, sent_hash TEXT, sent_at INTEGER, sent_by TEXT, sent_count INTEGER NOT NULL DEFAULT 0, pending_hash TEXT, pending_token TEXT, pending_at INTEGER, pending_by TEXT, PRIMARY KEY(circle_id,student_id,day))");
export async function ensureSecurity(){const scope=currentComplex();if(ready.has(scope))return;const d=database();await d.batch(ddl.map(sql=>d.prepare(sql)));ready.add(scope);}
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
type AuditOptions={targetName?:string;targetRole?:string;detail?:string};
const circleActions=new Set(['putAttendance','createClass','editClass','deleteClass','setSubstitute','removeSubstitute']);
export async function auditStatements(actor:string,action:string,target:string='',options:AuditOptions={}){
 await ensureSecurity();const d=database(),id=crypto.randomUUID();
 const who=actor==='owner'?{full_name:'المالك',role:'owner'}:actor==='automatic'?{full_name:'النظام تلقائيًا',role:'system'}:await d.prepare('SELECT full_name,role FROM mishkat_roster WHERE id=?').bind(actor).first<{full_name:string;role:string}>();
 const person=target&&!circleActions.has(action)&&action!=='resolvePrivacyRequest'?await d.prepare('SELECT full_name,role FROM mishkat_roster WHERE id=?').bind(target).first<{full_name:string;role:string}>():null;
 const circle=target&&circleActions.has(action)?await d.prepare('SELECT name FROM mishkat_classes WHERE id=?').bind(target).first<{name:string}>():null;
 const director=await d.prepare('SELECT person_id FROM mishkat_director WHERE id=1').first<{person_id:string}>();
 return [d.prepare('INSERT INTO mishkat_admin_audit VALUES(?,?,?,?,?)').bind(id,actor,action,target,Date.now()),d.prepare('INSERT INTO mishkat_audit_details VALUES(?,?,?,?,?,?)').bind(id,who?.full_name??'حساب سابق',director?.person_id===actor?'director':who?.role??'',options.targetName??person?.full_name??circle?.name??'',options.targetRole??(director?.person_id===target?'director':person?.role??(circle?'circle':'')),options.detail??'')];
}
export async function audit(actor:string,action:string,target:string='',options:AuditOptions={}){await database().batch(await auditStatements(actor,action,target,options));}
export async function auditCircleName(id:string|null|undefined){if(!id)return 'دون حلقة';return (await database().prepare('SELECT name FROM mishkat_classes WHERE id=?').bind(id).first<{name:string}>())?.name??'حلقة غير متاحة';}
export function guardianStatement(actor:string,student:string,kind:string,granted:boolean){return database().prepare('INSERT INTO mishkat_guardian_consent_log VALUES(?,?,?,?,?,?,?)').bind(crypto.randomUUID(),student,actor,kind,granted?1:0,policyVersion,Date.now());}
