import {useEffect,useRef} from 'react';
import {motionAllowed,preloadGSAP} from '../lib/ui-motion';
import '../m73-notification-bell.css';
import '../m74-unread-counter.css';

// Animate only the decorative inner bell; M13 continues to own the outer navigation SVG.
export function ringNotificationBell(target:HTMLElement){
 if(!target.isConnected||!motionAllowed()||document.visibilityState==='hidden')return;
 const r=target.getBoundingClientRect();if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,ctx:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined,animation:Animation|undefined;
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',visibility);ctx?.revert();animation?.cancel();delete target.dataset.m73Motion;};
 const reduce=()=>{if(media.matches)stop();},visibility=()=>{if(document.visibilityState==='hidden')stop();};
 const usable=()=>live&&target.isConnected&&motionAllowed()&&document.visibilityState!=='hidden';
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',visibility);
 const fallback=()=>{if(!usable()||typeof target.animate!=='function'){stop();return;}try{target.dataset.m73Motion='native';animation=target.animate([0,-12,10,-7,4,0].map(n=>({transform:'rotate('+n+'deg)'})),{duration:520,easing:'ease-in-out'});void animation.finished.then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}
  target.dataset.m73Motion='gsap';ctx=g.context(()=>{const tl=g.timeline({defaults:{ease:'power2.inOut',overwrite:'auto'},onComplete:stop});for(const [rotation,duration] of [[-12,.09],[10,.1],[-7,.1],[4,.1],[0,.13]])tl.to(target,{rotation,duration});},target);
 }).catch(()=>{if(ctx)stop();else fallback();});return stop;
}
// A verified baseline is silent; animate only a changed positive committed count.
export function shouldPulseUnreadBadge(previous:number|null,ready:boolean,count:number){return ready&&previous!==null&&count>0&&previous!==count;}
export function pulseUnreadBadge(target:HTMLElement){
 if(!target.isConnected||!motionAllowed()||document.visibilityState==='hidden')return;
 const r=target.getBoundingClientRect();if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,ctx:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined,animation:Animation|undefined;
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',visibility);ctx?.revert();animation?.cancel();delete target.dataset.m74Motion;};
 const reduce=()=>{if(media.matches)stop();},visibility=()=>{if(document.visibilityState==='hidden')stop();};
 const usable=()=>live&&target.isConnected&&motionAllowed()&&document.visibilityState!=='hidden';
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',visibility);
 const fallback=()=>{if(!usable()||typeof target.animate!=='function'){stop();return;}try{target.dataset.m74Motion='native';animation=target.animate([{transform:'scale(1)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],{duration:300,easing:'ease-out'});void animation.finished.then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}target.dataset.m74Motion='gsap';ctx=g.context(()=>{g.timeline({onComplete:stop,defaults:{overwrite:'auto'}}).to(target,{scale:1.16,duration:.11,ease:'power2.out'}).to(target,{scale:1,duration:.19,ease:'power3.out'});},target);}).catch(()=>{if(ctx)stop();else fallback();});return stop;
}
export function NotificationBell({count=0,arrival=0,ready=false}:{count?:number;arrival?:number;ready?:boolean}){
 const bell=useRef<HTMLSpanElement>(null),previous=useRef(arrival);
 const badge=useRef<HTMLSpanElement>(null),previousCount=useRef<number|null>(null);
 useEffect(()=>{const changed=shouldPulseUnreadBadge(previousCount.current,ready,count);previousCount.current=ready?count:null;if(changed&&badge.current)return pulseUnreadBadge(badge.current);},[ready,count]);
 useEffect(()=>{const changed=arrival>previous.current;previous.current=arrival;if(changed&&count>0&&bell.current)return ringNotificationBell(bell.current);},[arrival,count]);
 return <span className="nav-notice-icon" aria-hidden="true" data-m73-bell=""><span ref={bell} className="m73-bell-inner" data-m73-cue=""><svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg></span>{count>0&&<span ref={badge} className="nav-unread-badge" data-m74-count={count}>{count>99?'99+':count.toLocaleString('ar-SA')}</span>}</span>;
}
