import {motionAllowed,preloadGSAP} from './ui-motion';
export function bindMessageSendMotion(target:HTMLElement){
 if(!target.isConnected||!motionAllowed()||document.visibilityState==='hidden')return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,ctx:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined,animation:Animation|undefined;
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',visibility);ctx?.revert();animation?.cancel();delete target.dataset.m79Motion;};
 const reduce=()=>{if(media.matches)stop();},visibility=()=>{if(document.visibilityState==='hidden')stop();};
 const usable=()=>live&&target.isConnected&&motionAllowed()&&document.visibilityState!=='hidden';
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',visibility);
 const fallback=()=>{if(!usable()||typeof target.animate!=='function'){stop();return;}try{target.dataset.m79Motion='native';animation=target.animate([{transform:'translate(0,0)'},{transform:'translate(3px,-3px)'},{transform:'translate(0,0)'}],{duration:360,easing:'ease-out'});void animation.finished.then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}target.dataset.m79Motion='gsap';ctx=g.context(()=>{g.timeline({onComplete:stop,defaults:{overwrite:'auto'}}).to(target,{x:3,y:-3,duration:.14,ease:'power2.out'}).to(target,{x:0,y:0,duration:.22,ease:'power3.out'});},target);}).catch(()=>{if(ctx)stop();else fallback();});return stop;
}
