// Client-only animation engine. UI Moments timings remain the interaction reference.
export function motionAllowed(){return typeof window!=='undefined'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}

// GSAP is loaded once, only in the browser. CSS/WAAPI remain an immediate fallback
// when the chunk is unavailable, so navigation and data operations never depend on motion.
type GsapEngine=typeof import('gsap').gsap;
let gsapEngine:GsapEngine|undefined,gsapLoading:Promise<GsapEngine|null>|undefined;
export function preloadGSAP():Promise<GsapEngine|null>{
 if(!motionAllowed())return Promise.resolve(null);
 return gsapLoading??=(import('gsap').then(m=>{gsapEngine=m.gsap;return gsapEngine;}).catch(()=>{gsapLoading=undefined;return null;}));
}
export function gsapReady(){return !!gsapEngine&&motionAllowed();}
type ScopedAnimation=(engine:GsapEngine,finish:()=>void)=>void;
function scopedGSAP(el:HTMLElement,build:ScopedAnimation){
 const engine=gsapEngine;if(!engine||!motionAllowed()||!el.isConnected)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,ctx:ReturnType<GsapEngine['context']>|undefined;
 const finish=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();};
 const reduce=()=>{if(media.matches)finish();};
 ctx=engine.context(()=>build(engine,finish),el);
 media.addEventListener('change',reduce);
 return finish;
}
export function animateDrawerRows(el:HTMLDialogElement){
 if(!gsapReady())return;
 const rows=Array.from(el.querySelectorAll<HTMLElement>('.staff-tab')).filter(x=>x.getClientRects().length&&x.getBoundingClientRect().top<el.getBoundingClientRect().bottom).slice(0,12);
 if(!rows.length)return;
 el.dataset.gsapRows='true';
 const stop=scopedGSAP(el,(g,finish)=>{
  const tl=g.timeline({defaults:{ease:'power3.out',overwrite:'auto'},onComplete:finish});
  tl.fromTo(rows,{x:18,opacity:.15},{x:0,opacity:1,duration:.42,stagger:{each:.035,from:'start'}},0);
 });
 return ()=>{stop?.();delete el.dataset.gsapRows;};
}
export function animateSectionCards(root:HTMLElement){
 if(!gsapReady())return;
 const visible=Array.from(root.querySelectorAll<HTMLElement>(':scope > .staff-form, :scope > section, .stats > article, .dashboard-metrics > article, .staff-person, .dashboard-circle')).filter(el=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0&&b.bottom>0&&b.top<window.innerHeight;}).slice(0,12);
 const cards=visible.filter(el=>!visible.some(parent=>parent!==el&&parent.contains(el)));
 if(!cards.length)return;
 return scopedGSAP(root,(g,finish)=>{g.fromTo(cards,{y:10,opacity:.45},{y:0,opacity:1,duration:.46,stagger:{amount:.22},ease:'power3.out',overwrite:'auto',onComplete:finish});});
}
type Playback={cancel:()=>void;stop:()=>void};
const presses=new WeakMap<HTMLElement,Playback>();
const gsapPresses=new WeakMap<HTMLElement,()=>void>(),gsapInvalid=new WeakMap<HTMLElement,()=>void>();
export function pressControl(el:HTMLElement){if(!motionAllowed()||el.classList.contains('palette-preview-hit'))return;if(gsapReady()){presses.get(el)?.cancel();gsapPresses.get(el)?.();const stop=scopedGSAP(el,(g,finish)=>{g.to(el,{keyframes:[{scale:.94,duration:.12},{scale:1.035,duration:.24},{scale:1,duration:.28}],ease:'power2.out',overwrite:'auto',onComplete:()=>{gsapPresses.delete(el);finish();}});});if(stop)gsapPresses.set(el,stop);return;}void import('motion').then(({animate})=>{if(!motionAllowed()||!el.isConnected||gsapReady())return;presses.get(el)?.cancel();const a=animate(el,{scale:[.94,1.035,1]},{duration:.64,ease:[.2,.9,.34,1]});presses.set(el,a);void a.then(()=>{if(presses.get(el)===a){presses.delete(el);a.cancel();}});}).catch(()=>{});}
export function revealView(el:HTMLElement){if(!motionAllowed()||!el.isConnected)return;if(gsapReady())return scopedGSAP(el,(g,finish)=>{g.fromTo(el,{opacity:.35,y:22},{opacity:1,y:0,duration:.8,ease:'power3.out',overwrite:'auto',onComplete:finish});});if(typeof el.animate!=='function')return;const a=el.animate([{opacity:.35,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:800,easing:'cubic-bezier(.16,1,.3,1)'});return()=>a.cancel();}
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
export function invalidControl(el:HTMLElement){if(!motionAllowed())return;if(gsapReady()){gsapInvalid.get(el)?.();const stop=scopedGSAP(el,(g,finish)=>{g.to(el,{keyframes:[{x:-7},{x:7},{x:-4},{x:4},{x:0}],duration:.58,ease:'power2.out',overwrite:'auto',onComplete:()=>{gsapInvalid.delete(el);finish();}});});if(stop)gsapInvalid.set(el,stop);return;}void import('motion').then(({animate})=>{if(el.isConnected&&motionAllowed())animate(el,{x:[0,-7,7,-4,4,0]},{duration:.58,ease:'easeOut'});}).catch(()=>{});}
export function animateNoticeIcon(el:HTMLElement){if(gsapReady())return scopedGSAP(el,(g,finish)=>{g.fromTo(el,{scale:.65},{scale:1,duration:.74,ease:'back.out(1.7)',overwrite:'auto',onComplete:finish});})??(()=>{});let cancelled=false,stop:(()=>void)|undefined;if(motionAllowed())void import('animejs').then(({animate})=>{if(cancelled||!el.isConnected||!motionAllowed())return;const a=animate(el,{scale:[.65,1.13,1],duration:740,ease:'outQuad'});stop=()=>a.cancel();}).catch(()=>{});return()=>{cancelled=true;stop?.();};}

// Scroll only after a confirmed user-initiated save; never on failure or during fast next-student mode.
let pendingSaveScroll:(()=>void)|undefined;
export function cancelSaveScroll(){pendingSaveScroll?.();pendingSaveScroll=undefined;}
export function scrollAfterSave(){if(typeof window==='undefined')return;cancelSaveScroll();let stop:(()=>void)|undefined;const frame=requestAnimationFrame(()=>{stop=returnToPageTop(()=>{pendingSaveScroll=undefined;},'save');});pendingSaveScroll=()=>{cancelAnimationFrame(frame);stop?.();};}
