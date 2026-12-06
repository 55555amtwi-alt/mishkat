import {motionAllowed,preloadGSAP} from './ui-motion';
export function animateAssistantResponse(target:HTMLElement){
 const visible=()=>{if(!target.isConnected||document.hidden||!motionAllowed())return false;const r=target.getBoundingClientRect(),p=target.closest('.assistant-dialog')?.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>Math.max(0,p?.top??0)&&r.top<Math.min(innerHeight,p?.bottom??innerHeight);};
 if(!visible())return;
 let live=true,ctx:{revert:()=>void}|undefined,animation:Animation|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',hidden);ctx?.revert();animation?.cancel();delete target.dataset.m96Motion;};
 const reduce=()=>{if(media.matches)stop();},hidden=()=>{if(document.hidden)stop();};
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',hidden);
 const usable=()=>live&&visible();
 const fallback=()=>{if(!usable()||typeof target.animate!=='function'){stop();return;}try{target.dataset.m96Motion='native';animation=target.animate([{opacity:.88,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});void animation.finished.then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}target.dataset.m96Motion='gsap';ctx=g.context(()=>{g.fromTo(target,{opacity:.88,y:6},{opacity:1,y:0,duration:.26,ease:'power3.out',overwrite:'auto',onComplete:stop});},target);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
