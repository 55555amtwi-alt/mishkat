import {motionAllowed,preloadGSAP} from './ui-motion';
// Success is an already emitted operation event. Motion never decides whether an operation succeeded.
export function animateSuccessToast(symbol:HTMLElement){
 if(!symbol.isConnected||!motionAllowed()||document.visibilityState==='hidden')return;
 const path=symbol.querySelector<SVGPathElement>('path');if(!path)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,ctx:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const animations:Animation[]=[];
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',visibility);ctx?.revert();animations.forEach(a=>a.cancel());delete symbol.dataset.m76Motion;};
 const reduce=()=>{if(media.matches)stop();},visibility=()=>{if(document.visibilityState==='hidden')stop();};
 const usable=()=>live&&symbol.isConnected&&motionAllowed()&&document.visibilityState!=='hidden';
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',visibility);
 const fallback=()=>{if(!usable()||typeof symbol.animate!=='function'||typeof path.animate!=='function'){stop();return;}
  try{symbol.dataset.m76Motion='native';animations.push(symbol.animate([{transform:'scale(.9)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'}),path.animate([{strokeDashoffset:'24'},{strokeDashoffset:'0'}],{duration:320,easing:'ease-out'}));void Promise.all(animations.map(a=>a.finished)).then(stop,stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}
  symbol.dataset.m76Motion='gsap';ctx=g.context(()=>{const tl=g.timeline({onComplete:stop,defaults:{overwrite:'auto'}});tl.fromTo(symbol,{scale:.9},{scale:1.08,duration:.16,ease:'power2.out'},0).to(symbol,{scale:1,duration:.26,ease:'power3.out'}).fromTo(path,{strokeDashoffset:24},{strokeDashoffset:0,duration:.32,ease:'power2.out'},0);},symbol);
 }).catch(()=>{if(ctx)stop();else fallback();});return stop;
}
