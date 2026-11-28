export const toastEvent='mishkat-operation-toast';
export type ToastDetail={message:string;duration:number};
export function notifySuccess(message:string,duration=5000){if(typeof window==='undefined'||!message.trim())return;window.dispatchEvent(new CustomEvent<ToastDetail>(toastEvent,{detail:{message:message.trim(),duration:Math.min(15000,Math.max(3000,duration))}}));}
