import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {env} from 'cloudflare:workers';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {currentComplex,isDemoScope} from './complex-scope.server';
import {ensureSecurity,auditStatements} from './security.server';
const version='v25.0';
const encode=(a:Uint8Array)=>btoa(String.fromCharCode(...a));
const decode=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function encryptionKey(){try{const secret=(env as {MISHKAT_WHATSAPP_ENCRYPTION_KEY?:string}).MISHKAT_WHATSAPP_ENCRYPTION_KEY?.trim()||'';const bytes=decode(secret);if(bytes.length!==32)return null;return await crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['encrypt','decrypt']);}catch{return null;}}
const aad=(phone:string)=>new TextEncoder().encode('mishkat-whatsapp:'+phone);
async function access(){const a=await actor();if(!permit(a,'whatsapp'))throw Error('Unauthorized');await ensureSecurity();return a;}
type Config={phone_id:string;token_cipher:string;token_iv:string;display_phone:string;verified_name:string;updated_at:number};
async function config(){return database().prepare('SELECT phone_id,token_cipher,token_iv,display_phone,verified_name,updated_at FROM mishkat_whatsapp_config WHERE id=1').first<Config>();}
async function probe(phone:string,token:string){try{
 const r=await fetch('https://graph.facebook.com/'+version+'/'+phone+'?fields=id,display_phone_number,verified_name',{method:'GET',headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)return null;const p=await r.json() as {id?:string;display_phone_number?:string;verified_name?:string};if(p.id!==phone||typeof p.display_phone_number!=='string')return null;
 return {displayPhone:p.display_phone_number.slice(0,40),verifiedName:typeof p.verified_name==='string'?p.verified_name.slice(0,120):''};
 }catch{return null;}}
export const whatsappSettings=createServerFn({method:'GET'}).handler(async()=>{await access();const [row,key]=await Promise.all([config(),encryptionKey()]);return {ready:isDemoScope(currentComplex())||!!key,configured:isDemoScope(currentComplex())||!!row,phoneId:row?.phone_id??(isDemoScope(currentComplex())?'000000000000':''),displayPhone:row?.display_phone??(isDemoScope(currentComplex())?'0500000000':''),verifiedName:row?.verified_name??(isDemoScope(currentComplex())?'رقم تجريبي':'') ,updatedAt:row?.updated_at??null};});
export const saveWhatsAppSettings=createServerFn({method:'POST'}).validator(z.object({phoneId:z.string().trim().regex(/^\d{5,32}$/),token:z.string().trim().min(20).max(4096).regex(/^[A-Za-z0-9._~-]+$/)})).handler(async({data:x})=>{
 const a=await access();if(isDemoScope(currentComplex())){const d=database(),history=await auditStatements(a.id,'configureWhatsApp','',{detail:'حفظ إعدادات واتساب تجريبية دون اتصال خارجي'});await d.batch([d.prepare('INSERT INTO mishkat_whatsapp_config VALUES(1,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET phone_id=excluded.phone_id,token_cipher=excluded.token_cipher,token_iv=excluded.token_iv,display_phone=excluded.display_phone,verified_name=excluded.verified_name,updated_at=excluded.updated_at,updated_by=excluded.updated_by').bind(x.phoneId,'demo-only','demo-only','0500000000','رقم تجريبي',Date.now(),a.id),...history]);return {ok:true,message:'تم حفظ إعداد تجريبي. لن يتم الاتصال بواتساب أو إرسال رسائل حقيقية.'};}const key=await encryptionKey();if(!key)return {ok:false,message:'يجب إعداد مفتاح التشفير في Cloudflare أولًا.'};
 const connected=isDemoScope(currentComplex())?{displayPhone:'0500000000',verifiedName:'رقم تجريبي'}:await probe(x.phoneId,x.token);if(!connected)return {ok:false,message:'تعذر التحقق من الرقم أو مفتاح الوصول لدى Meta. لم تتغير الإعدادات السابقة.'};
 const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(x.phoneId)},key,new TextEncoder().encode(x.token));
 const d=database(),history=await auditStatements(a.id,'configureWhatsApp','',{detail:'تم تحديث إعدادات الاتصال والتحقق من بيانات رقم الأعمال'});
 await d.batch([d.prepare('INSERT INTO mishkat_whatsapp_config VALUES(1,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET phone_id=excluded.phone_id,token_cipher=excluded.token_cipher,token_iv=excluded.token_iv,display_phone=excluded.display_phone,verified_name=excluded.verified_name,updated_at=excluded.updated_at,updated_by=excluded.updated_by').bind(x.phoneId,encode(new Uint8Array(cipher)),encode(iv),connected.displayPhone,connected.verifiedName,Date.now(),a.id),...history]);return {ok:true,message:'تم حفظ الربط المشفر والتحقق من قراءة بيانات الرقم.'};
});
export const testWhatsAppSettings=createServerFn({method:'POST'}).handler(async()=>{await access();if(isDemoScope(currentComplex()))return {ok:true,message:'نجح الاختبار التجريبي. لم يتم الاتصال بخدمة خارجية.'};const [row,key]=await Promise.all([config(),encryptionKey()]);if(!row||!key)return {ok:false,message:'لا توجد إعدادات ربط قابلة للاستخدام.'};try{const token=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(row.token_iv),additionalData:aad(row.phone_id)},key,decode(row.token_cipher)));const connected=await probe(row.phone_id,token);return connected?{ok:true,message:'نجح الاتصال وقراءة بيانات رقم واتساب للأعمال.'}:{ok:false,message:'فشل الاتصال. تحقق من صلاحية المفتاح والرقم.'};}catch{return {ok:false,message:'تعذر فك تشفير المفتاح. أعد إدخال بيانات الربط.'};}});
export const disconnectWhatsApp=createServerFn({method:'POST'}).handler(async()=>{const a=await access();const d=database();await d.batch([d.prepare('DELETE FROM mishkat_whatsapp_config WHERE id=1'),...await auditStatements(a.id,'disconnectWhatsApp','',{detail:'إزالة إعدادات الربط المحلية'})]);return true;});
