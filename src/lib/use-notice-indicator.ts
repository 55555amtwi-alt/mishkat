import {useEffect,useState} from 'react';
import {notificationSummary} from './notification-center.functions';
export const noticeRefreshEvent='mishkat-notice-refresh';
type Snapshot={scope:string;count:number;arrival:number;revision:number};
const empty:Snapshot={scope:'',count:0,arrival:0,revision:0};
export function useNoticeIndicator(scope:string){
 const [state,setState]=useState<Snapshot>(empty);
 useEffect(()=>{
  setState({...empty,scope});if(!scope)return;
  let live=true,busy=false,queued=false,initialized=false,last='';const seen=new Set<string>();
  async function refresh(){
   if(!live||document.visibilityState==='hidden')return;
   if(busy){queued=true;return;}busy=true;
   try{
    const r=await notificationSummary();if(!live)return;
    const incoming=initialized?r.unread.filter(id=>!seen.has(id)).length:0;
    const signature=JSON.stringify([r.ids,r.unread]);const changed=signature!==last;
    for(const id of r.ids)seen.add(id);
    initialized=true;last=signature;
    if(changed)setState(s=>({scope,count:r.unread.length,arrival:incoming||(r.unread.length&&s.scope===scope?s.arrival:0),revision:s.scope===scope?s.revision+1:1}));
   }catch{/* Retry while visible; keep last successful count. */}
   finally{busy=false;if(live&&queued){queued=false;void refresh();}}
  }
  const trigger=()=>void refresh();const timer=window.setInterval(trigger,30000);
  window.addEventListener('focus',trigger);window.addEventListener(noticeRefreshEvent,trigger);document.addEventListener('visibilitychange',trigger);trigger();
  return()=>{live=false;window.clearInterval(timer);window.removeEventListener('focus',trigger);window.removeEventListener(noticeRefreshEvent,trigger);document.removeEventListener('visibilitychange',trigger);};
 },[scope]);
 const current=scope&&state.scope===scope?state:empty;
 useEffect(()=>{if(!current.arrival)return;const timer=window.setTimeout(()=>setState(s=>s.scope===scope?{...s,arrival:0}:s),8000);return()=>window.clearTimeout(timer);},[current.arrival,current.revision,scope]);
 return {...current,dismiss:()=>setState(s=>s.scope===scope?{...s,arrival:0}:s)};
}
