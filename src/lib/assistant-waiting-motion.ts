import {motionAllowed,preloadGSAP} from './ui-motion';
export function animateAssistantWaiting(root:HTMLElement){
 if(!root.isConnected||document.hidden||!motionAllowed())return;
 const dots=Array.from(root.querySelectorAll<HTMLElement>('i'));if(dots.length!==3)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',hidden);ctx?.revert();for(const a of animations)a.cancel();delete root.dataset.m97Motion;};
 const reduce=()=>{if(media.matches)stop();},hidden=()=>{if(document.hidden)stop();};
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',hidden);
 const usable=()=>live&&root.isConnected&&!document.hidden&&motionAllowed();
 // Finite animation: text remains visible if the request takes longer.
 const fallback=()=>{if(!usable()||dots.some(d=>typeof d.animate!=='function')){stop();return;}try{root.dataset.m97Motion='native';animations=dots.map((d,i)=>d.animate([{transform:'translateY(0)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:600,delay:i*100,iterations:3,easing:'ease-in-out'}));void Promise.all(animations.map(a=>a.finished)).then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}root.dataset.m97Motion='gsap';ctx=g.context(()=>{g.timeline({repeat:2,onComplete:stop}).to(dots,{y:-3,duration:.3,stagger:.1,ease:'sine.inOut'}).to(dots,{y:0,duration:.3,stagger:.1,ease:'sine.inOut'});},root);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
