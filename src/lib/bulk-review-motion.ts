import {motionAllowed,preloadGSAP} from './ui-motion';
// Feedback only: do not delay, trigger, or infer a destructive operation.
export function bindBulkReviewMotion(root:HTMLElement,kind:'review'|'result'){
 if(!root.isConnected||root.closest('[hidden]')||!motionAllowed())return;
 const targets=(kind==='review'?Array.from(root.querySelectorAll<HTMLElement>(':scope > h3, :scope > ul > li')):[root]).filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&!el.contains(document.activeElement);}).slice(0,6);
 if(!targets.length)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m41Motion;};
 const reduce=()=>{if(media.matches)stop();};media.addEventListener('change',reduce);
 const usable=()=>live&&root.isConnected&&!root.closest('[hidden]')&&motionAllowed()&&targets.every(el=>root.contains(el));
 const fallback=()=>{if(!live)return;if(!usable()||!targets.every(el=>typeof el.animate==='function')){stop();return;}
  root.dataset.m41Motion='native';try{for(const [i,el] of targets.entries())animations.push(el.animate([{transform:'translateY(5px)',opacity:.88},{transform:'translateY(0)',opacity:1}],{duration:280,delay:i*28,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));void Promise.allSettled(animations.map(a=>a.finished)).then(stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}root.dataset.m41Motion='gsap';ctx=g.context(()=>{g.timeline({onComplete:stop}).fromTo(targets,{y:5,opacity:.88},{y:0,opacity:1,duration:.28,stagger:.028,ease:'power3.out',overwrite:'auto'});},root);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
