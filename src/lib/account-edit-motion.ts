import {motionAllowed,preloadGSAP} from './ui-motion';
// Finite decorative motion. No values, events, validation or request state are altered.
export function bindAccountEditMotion(root:HTMLElement,kind:'toggle'|'form'){
 if(!root.isConnected||root.closest('[hidden]')||!motionAllowed())return;
 const targets=Array.from(root.querySelectorAll<HTMLElement>(kind==='toggle'?'[data-m38-icon]':':scope > .staff-form > :is(label,h3,button)')).filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&!el.contains(document.activeElement);}).slice(0,6);
 if(!targets.length)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);root.removeEventListener('focusin',focus);ctx?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m38Motion;};
 const reduce=()=>{if(media.matches)stop();};
 const focus=()=>{if(kind==='form')stop();};
 media.addEventListener('change',reduce);root.addEventListener('focusin',focus);
 const usable=()=>live&&root.isConnected&&!root.closest('[hidden]')&&motionAllowed()&&targets.every(el=>root.contains(el));
 const fallback=()=>{if(!live)return;if(!usable()||!targets.every(el=>typeof el.animate==='function')){stop();return;}
  root.dataset.m38Motion='native';try{for(const [i,el] of targets.entries())animations.push(el.animate(kind==='toggle'?[{transform:'scale(.82)'},{transform:'scale(1)'}]:[{transform:'translateY(5px)',opacity:.9},{transform:'translateY(0)',opacity:1}],{duration:kind==='toggle'?240:280,delay:i*28,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));void Promise.allSettled(animations.map(a=>a.finished)).then(stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}root.dataset.m38Motion='gsap';ctx=g.context(()=>{const tl=g.timeline({onComplete:stop});if(kind==='toggle')tl.fromTo(targets,{scale:.82},{scale:1,duration:.24,ease:'power3.out',overwrite:'auto'});else tl.fromTo(targets,{y:5,opacity:.9},{y:0,opacity:1,duration:.28,stagger:.028,ease:'power3.out',overwrite:'auto'});},root);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
