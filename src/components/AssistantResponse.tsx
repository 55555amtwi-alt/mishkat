import {useEffect,useRef} from 'react';
import {animateAssistantResponse} from '../lib/assistant-response-motion';
import '../m96-assistant-responses.css';
export type AssistantResponse={id:number;q:string;a:string;source:string};
export function appendAssistantResponse(history:AssistantResponse[],response:AssistantResponse){return [...history.slice(-9),response];}
export function useAssistantResponseMotion(messages:AssistantResponse[]){
 const root=useRef<HTMLDivElement>(null),previous=useRef(0);
 const last=messages.at(-1)?.id??0;
 useEffect(()=>{
  if(last<=previous.current)return;previous.current=last;
  // Consume the new identity even when the chat is closed or hidden; never replay history.
  const card=root.current?.querySelector<HTMLElement>('[data-m96-response="'+last+'"]');
  if(card)return animateAssistantResponse(card);
 },[last]);
 return root;
}
export function AssistantResponseCard({message}:{message:AssistantResponse}){
 return <article className="staff-person assistant-answer m96-assistant-answer" data-m96-response={message.id}><b>أنت: {message.q}</b><p className="monitor-text">{message.a}</p><small>{message.source==='ai'?'إجابة الذكاء الاصطناعي':'الدليل المحلي أو رسالة الخدمة'}</small></article>;
}
