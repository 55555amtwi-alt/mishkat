import {motionAllowed,preloadGSAP} from './ui-motion';
export function animateAssistantWindow(target:HTMLElement){
 if(!target.isConnected||document.hidden||!motionAllowed())return;
 let live=true,ctx:{revert:()=>void}|undefined,animation:Animation|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',hidden);ctx?.revert();animation?.cancel();delete target.dataset.m95Motion;};
 const reduce=()=>{if(media.matches)stop();},hidden=()=>{if(document.hidden)stop();};
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',hidden);
 const usable=()=>live&&target.isConnected&&!document.hidden&&motionAllowed();
 const fallback=()=>{if(!usable()||typeof target.animate!=='function'){stop();return;}try{target.dataset.m95Motion='native';animation=target.animate([{opacity:.86,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});void animation.finished.then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}target.dataset.m95Motion='gsap';ctx=g.context(()=>{g.fromTo(target,{opacity:.86,y:8},{opacity:1,y:0,duration:.28,ease:'power3.out',overwrite:'auto',onComplete:stop});},target);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
