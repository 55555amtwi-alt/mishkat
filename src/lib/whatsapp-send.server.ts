import {env} from 'cloudflare:workers';
import {database} from './mishkat.server';
import {currentComplex,isDemoScope} from './complex-scope.server';
import {batchTemplateName,batchTemplateLanguage} from './batch-report-template';
const decode=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export async function reportSender(){if(isDemoScope(currentComplex()))return async()=>({state:'accepted' as const,messageId:'demo-'+crypto.randomUUID(),code:null});try{
 const row=await database().prepare('SELECT phone_id,token_cipher,token_iv FROM mishkat_whatsapp_config WHERE id=1').first<{phone_id:string;token_cipher:string;token_iv:string}>();
 if(!row||!/^\d{5,32}$/.test(row.phone_id))return null;
 const bytes=decode((env as {MISHKAT_WHATSAPP_ENCRYPTION_KEY?:string}).MISHKAT_WHATSAPP_ENCRYPTION_KEY?.trim()||'');if(bytes.length!==32)return null;
 const key=await crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['decrypt']);
 const token=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(row.token_iv),additionalData:new TextEncoder().encode('mishkat-whatsapp:'+row.phone_id)},key,decode(row.token_cipher)));
 if(!token)return null;
 return async(to:string,params:string[]):Promise<{state:'accepted'|'rejected'|'unknown';messageId:string|null;code:string|null}>=>{
 try{const response=await fetch('https://graph.facebook.com/v25.0/'+row.phone_id+'/messages',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',recipient_type:'individual',to,type:'template',template:{name:batchTemplateName,language:{code:batchTemplateLanguage},components:[{type:'body',parameters:params.map(text=>({type:'text',text}))}]}}),redirect:'error',signal:AbortSignal.timeout(15000)});
 const result=await response.json() as {messages?:{id?:string}[];error?:{code?:number}};const messageId=result.messages?.[0]?.id;
 if(response.ok&&typeof messageId==='string'&&messageId.length<=512)return {state:'accepted',messageId,code:null};
 if(response.status>=400&&response.status<500&&response.status!==408&&typeof result.error?.code==='number'&&!messageId)return {state:'rejected',messageId:null,code:String(result.error.code)};
 return {state:'unknown',messageId:null,code:'HTTP_'+response.status};
 }catch{return {state:'unknown',messageId:null,code:'network'};}
 };
 }catch{return null;}}
