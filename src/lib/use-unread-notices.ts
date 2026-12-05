import {useEffect,useState} from 'react';
import {unreadNoticeSummary} from './notification-center.functions';
const changed='mishkat-notices-changed';
export function noticeChanged(){if(typeof window!=='undefined')window.dispatchEvent(new Event(changed));}
type Summary={scope:string;ids:string[];popup:boolean;revision:string;arrival:number};
const empty:Summary={scope:'',ids:[],popup:false,revision:'',arrival:0};
export function useUnreadNotices(scope:string){
 const [summary,setSummary]=useState<Summary>(empty);
 useEffect(()=>{
  setSummary(empty);if(!scope)return;
  let active=true,running=false,again=false,known:Set<string>|null=null;
  let timer:number|undefined;
  async function refresh(){if(!active||document.visibilityState==='hidden')return;if(running){again=true;return;}running=true;try{
   const result=await unreadNoticeSummary();if(!active||result.scope!==scope)return;
   const ids=result.ids,arrived=known!==null&&ids.some(id=>!known!.has(id));known=new Set(ids);
   const revision=JSON.stringify([...ids].sort());
   setSummary(old=>({scope,ids,revision,arrival:(old.scope===scope?old.arrival:0)+(arrived?1:0),popup:ids.length>0&&(arrived||(old.scope===scope&&old.popup))}));
  }catch{/* Keep the last verified badge on transient network failure. */}finally{running=false;if(active&&again){again=false;void refresh();}}}
  const visible=()=>{if(document.visibilityState==='visible')void refresh();};
  const start=()=>void refresh();
  void refresh();timer=window.setInterval(start,30000);window.addEventListener('focus',start);window.addEventListener(changed,start);document.addEventListener('visibilitychange',visible);
  return()=>{active=false;window.clearInterval(timer);window.removeEventListener('focus',start);window.removeEventListener(changed,start);document.removeEventListener('visibilitychange',visible);};
 },[scope]);
 const current=summary.scope===scope?summary:empty;
 return {count:current.ids.length,revision:current.revision,arrival:current.arrival,popup:current.popup,dismiss:()=>setSummary(old=>old.scope===scope?{...old,popup:false}:old)};
}
