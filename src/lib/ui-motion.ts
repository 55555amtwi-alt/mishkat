// Client-only animation engine. UI Moments timings remain the interaction reference.
export function motionAllowed(){return typeof window!=='undefined'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
type Playback={cancel:()=>void;stop:()=>void};
const presses=new WeakMap<HTMLElement,Playback>();
export function pressControl(el:HTMLElement){if(!motionAllowed()||el.classList.contains('palette-preview-hit'))return;void import('motion').then(({animate})=>{if(!motionAllowed()||!el.isConnected)return;presses.get(el)?.cancel();const a=animate(el,{scale:[.94,1.035,1]},{duration:.64,ease:[.2,.9,.34,1]});presses.set(el,a);void a.then(()=>{if(presses.get(el)===a){presses.delete(el);a.cancel();}});}).catch(()=>{});}
export function revealView(el:HTMLElement){if(!motionAllowed()||!el.isConnected||typeof el.animate!=='function')return;const a=el.animate([{opacity:.35,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:800,easing:'cubic-bezier(.16,1,.3,1)'});return()=>a.cancel();}
// Scroll the outgoing page before changing sections to avoid browser height clamping.
export function returnToPageTop(done:()=>void,mode:'navigation'|'save'='navigation'){
 const start=window.scrollY,root=document.scrollingElement;
 if(start<2||!motionAllowed()){window.scrollTo({top:0,behavior:'instant'});done();return()=>{};}
 let frame=0,finished=false;const duration=mode==='save'?Math.min(1350,Math.max(900,650+Math.sqrt(start)*15)):Math.min(800,Math.max(400,300+Math.sqrt(start)*12)),begin=performance.now();
 const cleanup=()=>{cancelAnimationFrame(frame);window.removeEventListener('wheel',interrupt);window.removeEventListener('touchstart',interrupt);};
 const finish=()=>{if(finished)return;finished=true;cleanup();window.scrollTo({top:0,behavior:'instant'});done();};
 const interrupt=()=>{if(mode==='navigation')finish();};
 const tick=(now:number)=>{if(finished)return;if(!motionAllowed()){finish();return;}const t=Math.min(1,(now-begin)/duration);const remaining=Math.round(start*Math.pow(1-t,3));if(root)root.scrollTop=remaining;else window.scrollTo({top:remaining,behavior:'instant'});if(t===1)finish();else frame=requestAnimationFrame(tick);};
 window.addEventListener('wheel',interrupt,{passive:true});window.addEventListener('touchstart',interrupt,{passive:true});
 frame=requestAnimationFrame(tick);
 return()=>{finished=true;cleanup();};
}
export function invalidControl(el:HTMLElement){if(!motionAllowed())return;void import('motion').then(({animate})=>{if(el.isConnected&&motionAllowed())animate(el,{x:[0,-7,7,-4,4,0]},{duration:.58,ease:'easeOut'});}).catch(()=>{});}
export function animateNoticeIcon(el:HTMLElement){let cancelled=false,stop:(()=>void)|undefined;if(motionAllowed())void import('animejs').then(({animate})=>{if(cancelled||!el.isConnected||!motionAllowed())return;const a=animate(el,{scale:[.65,1.13,1],duration:740,ease:'outQuad'});stop=()=>a.cancel();}).catch(()=>{});return()=>{cancelled=true;stop?.();};}

// Scroll only after a confirmed user-initiated save; never on failure or during fast next-student mode.
let pendingSaveScroll:(()=>void)|undefined;
export function cancelSaveScroll(){pendingSaveScroll?.();pendingSaveScroll=undefined;}
export function scrollAfterSave(){if(typeof window==='undefined')return;cancelSaveScroll();let stop:(()=>void)|undefined;const frame=requestAnimationFrame(()=>{stop=returnToPageTop(()=>{pendingSaveScroll=undefined;},'save');});pendingSaveScroll=()=>{cancelAnimationFrame(frame);stop?.();};}
