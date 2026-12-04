import {motionAllowed,preloadGSAP} from './ui-motion';

// Only animate already authorized, rendered details. Never delay display or retain closed data.
export function bindStudentCardMotion(root:HTMLElement){
 if(!root.isConnected||root.closest('[hidden]')||!motionAllowed())return;
 const targets=Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-m34-reveal]')).filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&!el.contains(document.activeElement);}).slice(0,6);
 if(!targets.length)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m34Motion;};
 const reduce=()=>{if(media.matches)stop();};media.addEventListener('change',reduce);
 const usable=()=>live&&root.isConnected&&!root.closest('[hidden]')&&motionAllowed()&&targets.every(el=>root.contains(el));
 const fallback=()=>{if(!live)return;if(!usable()||!targets.every(el=>typeof el.animate==='function')){stop();return;}
  root.dataset.m34Motion='native';try{for(const [i,el] of targets.entries())animations.push(el.animate([{transform:'translateY(6px)',opacity:.84},{transform:'translateY(0)',opacity:1}],{duration:320,delay:i*35,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));void Promise.allSettled(animations.map(a=>a.finished)).then(stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}
  root.dataset.m34Motion='gsap';ctx=g.context(()=>{const tl=g.timeline({onComplete:stop});tl.fromTo(targets,{y:6,opacity:.84},{y:0,opacity:1,duration:.32,stagger:.035,ease:'power3.out',overwrite:'auto'});},root);
 }).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
