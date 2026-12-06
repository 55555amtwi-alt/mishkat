import {motionAllowed,preloadGSAP} from './ui-motion';
export function animateFooterCredit(el:HTMLElement){
 if(!el.isConnected||document.hidden||!motionAllowed())return;
 let live=true,ctx:{revert:()=>void}|undefined,a:Animation|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',hidden);ctx?.revert();a?.cancel();delete el.dataset.m100Motion;};
 const reduce=()=>{if(media.matches)stop();},hidden=()=>{if(document.hidden)stop();};
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',hidden);
 const usable=()=>live&&el.isConnected&&!document.hidden&&motionAllowed();
 const fallback=()=>{if(!usable()||typeof el.animate!=='function'){stop();return;}try{el.dataset.m100Motion='native';a=el.animate([{opacity:.6,transform:'translateY(-4px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});void a.finished.then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}el.dataset.m100Motion='gsap';ctx=g.context(()=>{g.fromTo(el,{opacity:.6,y:-4},{opacity:1,y:0,duration:.24,ease:'power2.out',onComplete:stop});},el);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}

export function observeFooterCredit(el:HTMLElement){
 let live=true,played=false,stop:(()=>void)|undefined;
 const play=()=>{if(!live||played||document.hidden||!motionAllowed()||!el.isConnected)return;played=true;observer?.disconnect();stop=animateFooterCredit(el);};
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))play();},{threshold:.15}):undefined;
 const onVisible=()=>{if(document.hidden||played)return;const r=el.getBoundingClientRect();if(r.bottom>0&&r.top<window.innerHeight)play();};
 observer?.observe(el);document.addEventListener('visibilitychange',onVisible);
 if(!observer)onVisible();
 return()=>{live=false;observer?.disconnect();document.removeEventListener('visibilitychange',onVisible);stop?.();};
}
