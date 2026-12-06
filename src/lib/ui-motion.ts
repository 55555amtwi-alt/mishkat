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
 if(!gsapReady()||!el.open)return;
 const bottom=el.getBoundingClientRect().bottom;
 const rows=Array.from(el.querySelectorAll<HTMLElement>('.staff-tab')).filter(x=>x.getClientRects().length&&x.getBoundingClientRect().top<bottom).slice(0,12);
 if(!rows.length)return;
 const brand=el.querySelector<HTMLElement>('.staff-drawer-brand');
 const footer=el.querySelector<HTMLElement>('.staff-drawer-footer');
 el.dataset.gsapRows='true';
 const stop=scopedGSAP(el,(g,finish)=>{
  const tl=g.timeline({defaults:{ease:'power3.out',overwrite:'auto'},onComplete:finish});
  tl.addLabel('drawer-content',0);
  if(brand)tl.fromTo(brand,{x:14,opacity:.35},{x:0,opacity:1,duration:.36},'drawer-content+=0.06');
  tl.fromTo(rows,{x:24,opacity:.2},{x:0,opacity:1,duration:.40,stagger:{amount:Math.min(.24,(rows.length-1)*.045),from:'start'}},'drawer-content+=0.12');
  if(footer)tl.fromTo(footer,{y:8,opacity:.4},{y:0,opacity:1,duration:.36},'drawer-content+=0.30');
 });
 if(!stop){delete el.dataset.gsapRows;return;}
 return ()=>{stop();delete el.dataset.gsapRows;};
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
export function pressControl(el:HTMLElement){if(!motionAllowed()||el.classList.contains('palette-preview-hit')||el.classList.contains('login-eye'))return;if(gsapReady()){presses.get(el)?.cancel();gsapPresses.get(el)?.();const stop=scopedGSAP(el,(g,finish)=>{g.to(el,{keyframes:[{scale:.94,duration:.12},{scale:1.035,duration:.24},{scale:1,duration:.28}],ease:'power2.out',overwrite:'auto',onComplete:()=>{gsapPresses.delete(el);finish();}});});if(stop)gsapPresses.set(el,stop);return;}void import('motion').then(({animate})=>{if(!motionAllowed()||!el.isConnected||gsapReady())return;presses.get(el)?.cancel();const a=animate(el,{scale:[.94,1.035,1]},{duration:.64,ease:[.2,.9,.34,1]});presses.set(el,a);void a.then(()=>{if(presses.get(el)===a){presses.delete(el);a.cancel();}});}).catch(()=>{});}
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

// Progressive UI Moments polish: only opt-in UI surfaces, never Quran text,
// whole data lists, typing, or pending/saved business state. One observer per app.
export function installProductPolish(root:HTMLElement){
 if(typeof MutationObserver==='undefined')return()=>{};
 const active=new Map<HTMLElement,()=>void>();
 const surfaces='.account-menu-panel:not([data-m16-menu]),.global-search-panel,.assistant-dialog:not([data-m95-window]),.assistant-answer:not([data-m96-response]),.operation-toast';
 const selections='.account-role-tabs button[aria-pressed=true],.staff-groups button.selected';
 const within=(el:HTMLElement)=>{const b=el.getBoundingClientRect();return el.isConnected&&b.width>0&&b.height>0&&b.bottom>0&&b.top<window.innerHeight;};
 function play(el:HTMLElement,kind:'panel'|'selection'|'search'|'disclosure'){
  if(!gsapReady()||!within(el))return;
  active.get(el)?.();
  const target=kind==='panel'?el:el.querySelector<SVGElement>('.ui-icon');
  if(!target)return;
  if(kind==='panel')el.dataset.polishSurface='gsap';
  el.dataset.polishMotion=kind;
  let stop:(()=>void)|undefined;
  const cleanup=()=>{stop?.();active.delete(el);delete el.dataset.polishMotion;};
  stop=scopedGSAP(el,(g,finish)=>{
   const complete=()=>{finish();active.delete(el);delete el.dataset.polishMotion;};
   if(kind==='panel')g.fromTo(target,{opacity:.55,y:8},{opacity:1,y:0,duration:.42,ease:'power3.out',overwrite:'auto',onComplete:complete});
   else if(kind==='selection')g.fromTo(target,{scale:.86,y:2},{scale:1,y:0,duration:.42,ease:'back.out(1.5)',overwrite:'auto',onComplete:complete});
   else if(kind==='search')g.fromTo(target,{scale:.9,rotation:-8},{scale:1,rotation:0,duration:.35,ease:'power2.out',overwrite:'auto',onComplete:complete});
   else g.fromTo(target,{scale:.9},{scale:1,duration:.32,ease:'power2.out',overwrite:'auto',onComplete:complete});
  });
  if(stop)active.set(el,cleanup);else {delete el.dataset.polishMotion;if(kind==='panel')delete el.dataset.polishSurface;}
 }
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const reduce=()=>{if(media.matches){for(const stop of [...active.values()])stop();}};
 const focus=(e:FocusEvent)=>{if(e.target instanceof HTMLInputElement&&e.target.type==='search'){const shell=e.target.closest<HTMLElement>('.search-shell');if(shell)play(shell,'search');}};
 const toggle=(e:Event)=>{if(e.target instanceof HTMLDetailsElement&&e.target.open){const summary=e.target.querySelector<HTMLElement>(':scope > summary');if(summary)play(summary,'disclosure');}};
 const observer=new MutationObserver(records=>{
  const added=new Set<HTMLElement>(),selected=new Set<HTMLElement>();
  for(const record of records){
   if(record.type==='attributes'&&record.target instanceof HTMLElement&&record.target.matches(selections)){
    const isNew=record.attributeName==='aria-pressed'?record.oldValue!=='true':!(record.oldValue??'').split(/\s+/).includes('selected');
    if(isNew)selected.add(record.target);
   }
   for(const node of record.addedNodes)if(node instanceof HTMLElement){
    if(node.matches(surfaces))added.add(node);
    for(const el of node.querySelectorAll<HTMLElement>(surfaces))added.add(el);
   }
  }
  for(const [el,stop] of active)if(!root.contains(el))stop();
  for(const el of [...added].slice(0,8))play(el,'panel');
  for(const el of [...selected].slice(0,4))play(el,'selection');
 });
 observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','class'],attributeOldValue:true});
 root.addEventListener('focusin',focus);root.addEventListener('toggle',toggle,true);media.addEventListener('change',reduce);
 root.dataset.polishReady='true';
 return()=>{observer.disconnect();root.removeEventListener('focusin',focus);root.removeEventListener('toggle',toggle,true);media.removeEventListener('change',reduce);for(const stop of [...active.values()])stop();delete root.dataset.polishReady;};
}
