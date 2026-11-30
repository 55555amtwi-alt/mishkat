// Client-only animation engine. UI Moments timings remain the interaction reference.
export function motionAllowed(){return typeof window!=='undefined'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
type Playback={cancel:()=>void;stop:()=>void};
const presses=new WeakMap<HTMLElement,Playback>();
const ease:[number,number,number,number]=[.16,1,.3,1];
export function pressControl(el:HTMLElement){if(!motionAllowed()||el.classList.contains('palette-preview-hit'))return;void import('motion').then(({animate})=>{if(!motionAllowed()||!el.isConnected)return;presses.get(el)?.cancel();const a=animate(el,{scale:[.94,1.035,1]},{duration:.4,ease:[.2,.9,.34,1]});presses.set(el,a);void a.then(()=>{if(presses.get(el)===a){presses.delete(el);a.cancel();}});}).catch(()=>{});}
export function revealView(el:HTMLElement){if(!motionAllowed()||!el.isConnected||typeof el.animate!=='function')return;const a=el.animate([{opacity:.35,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.16,1,.3,1)'});return()=>a.cancel();}
// Scroll the outgoing page before changing sections to avoid browser height clamping.
export function returnToPageTop(done:()=>void){
 const start=window.scrollY,root=document.scrollingElement;
 if(start<2||!motionAllowed()){window.scrollTo({top:0,behavior:'instant'});done();return()=>{};}
 let frame=0,finished=false;const duration=Math.min(480,Math.max(220,180+Math.sqrt(start)*8)),begin=performance.now();
 const cleanup=()=>{cancelAnimationFrame(frame);window.removeEventListener('wheel',interrupt);window.removeEventListener('touchstart',interrupt);};
 const finish=()=>{if(finished)return;finished=true;cleanup();window.scrollTo({top:0,behavior:'instant'});done();};
 const interrupt=()=>finish();
 const tick=(now:number)=>{if(finished)return;if(!motionAllowed()){finish();return;}const t=Math.min(1,(now-begin)/duration);const remaining=Math.round(start*Math.pow(1-t,3));if(root)root.scrollTop=remaining;else window.scrollTo({top:remaining,behavior:'instant'});if(t===1)finish();else frame=requestAnimationFrame(tick);};
 window.addEventListener('wheel',interrupt,{passive:true});window.addEventListener('touchstart',interrupt,{passive:true});
 frame=requestAnimationFrame(tick);
 return()=>{finished=true;cleanup();};
}
export function invalidControl(el:HTMLElement){if(!motionAllowed())return;void import('motion').then(({animate})=>{if(el.isConnected&&motionAllowed())animate(el,{x:[0,-7,7,-4,4,0]},{duration:.38,ease:'easeOut'});}).catch(()=>{});}
export function animateNoticeIcon(el:HTMLElement){let cancelled=false,stop:(()=>void)|undefined;if(motionAllowed())void import('animejs').then(({animate})=>{if(cancelled||!el.isConnected||!motionAllowed())return;const a=animate(el,{scale:[.65,1.13,1],duration:480,ease:'outQuad'});stop=()=>a.cancel();}).catch(()=>{});return()=>{cancelled=true;stop?.();};}
