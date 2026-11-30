import {scrollAfterSave} from './ui-motion';
export const toastEvent='mishkat-operation-toast';
export type ToastDetail={message:string;duration:number;kind?:'success'|'error'};
let lastKey='',lastTime=0;
function notify(kind:'success'|'error',message:string,duration:number){if(typeof window==='undefined'||!message.trim())return;const key=kind+':'+message.trim(),now=Date.now();if(key===lastKey&&now-lastTime<600)return;lastKey=key;lastTime=now;window.dispatchEvent(new CustomEvent<ToastDetail>(toastEvent,{detail:{kind,message:message.trim(),duration:Math.min(15000,Math.max(3000,duration))}}));}
export function notifySuccess(message:string,duration=5000,scrollOnSave=true){notify('success',message,duration);if(scrollOnSave&&/^تم\s+حفظ\b|^تم\s+حفظ(?:\s|\.|$)/u.test(message.trim()))scrollAfterSave();}
export function notifyError(message:string,duration=7000){notify('error',message,duration);}
