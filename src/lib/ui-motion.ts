// Client-only animation engine. UI Moments timings remain the interaction reference.
export function motionAllowed(){return typeof window!=='undefined'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
type Playback={cancel:()=>void;stop:()=>void};
const presses=new WeakMap<HTMLElement,Playback>();
const ease:[number,number,number,number]=[.16,1,.3,1];
export function pressControl(el:HTMLElement){if(!motionAllowed()||el.classList.contains('palette-preview-hit'))return;void import('motion').then(({animate})=>{if(!motionAllowed()||!el.isConnected)return;presses.get(el)?.cancel();const a=animate(el,{scale:[.94,1.035,1]},{duration:.4,ease:[.2,.9,.34,1]});presses.set(el,a);void a.then(()=>{if(presses.get(el)===a){presses.delete(el);a.cancel();}});}).catch(()=>{});}
export function revealView(el:HTMLElement){let cancelled=false,playback:Playback|undefined;if(motionAllowed())void import('motion').then(({animate})=>{if(cancelled||!motionAllowed()||!el.isConnected)return;playback=animate(el,{opacity:[.45,1],y:[16,0]},{duration:.48,ease});}).catch(()=>{});return()=>{cancelled=true;playback?.cancel();};}
export function invalidControl(el:HTMLElement){if(!motionAllowed())return;void import('motion').then(({animate})=>{if(el.isConnected&&motionAllowed())animate(el,{x:[0,-7,7,-4,4,0]},{duration:.38,ease:'easeOut'});}).catch(()=>{});}
export function animateNoticeIcon(el:HTMLElement){let cancelled=false,stop:(()=>void)|undefined;if(motionAllowed())void import('animejs').then(({animate})=>{if(cancelled||!el.isConnected||!motionAllowed())return;const a=animate(el,{scale:[.65,1.13,1],duration:480,ease:'outQuad'});stop=()=>a.cancel();}).catch(()=>{});return()=>{cancelled=true;stop?.();};}
