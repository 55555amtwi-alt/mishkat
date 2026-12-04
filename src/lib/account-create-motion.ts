import {motionAllowed,preloadGSAP} from './ui-motion';
// Keep native form layout and interaction. Never animate permission switches or consent controls.
export function bindAccountCreateMotion(form:HTMLFormElement,roleChanged=false){
 if(!form.isConnected||form.closest('[hidden]')||!motionAllowed())return;
 const fields=Array.from(form.querySelectorAll<HTMLElement>(':scope > label:not(.staff-check), :scope > h2, :scope > p.muted, :scope > .permission-grid > h3'));
 const targets=fields.filter(el=>{
  if(roleChanged&&(el.matches('h2')||fields.indexOf(el)<5))return false;
  const r=el.getBoundingClientRect();
  return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&!el.contains(document.activeElement)&&!el.querySelector('input[type=checkbox],input[type=password]');
 }).slice(0,6);
 if(!targets.length)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);form.removeEventListener('focusin',stop);form.removeEventListener('submit',stop);ctx?.revert();animations.forEach(a=>a.cancel());delete form.dataset.m39Motion;};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);form.addEventListener('focusin',stop);form.addEventListener('submit',stop);
 const usable=()=>live&&form.isConnected&&!form.closest('[hidden]')&&motionAllowed()&&targets.every(el=>form.contains(el));
 const fallback=()=>{if(!live)return;if(!usable()||!targets.every(el=>typeof el.animate==='function')){stop();return;}
  form.dataset.m39Motion='native';try{for(const [i,el] of targets.entries())animations.push(el.animate([{transform:'translateY(6px)',opacity:.88},{transform:'translateY(0)',opacity:1}],{duration:300,delay:i*30,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));void Promise.allSettled(animations.map(a=>a.finished)).then(stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}form.dataset.m39Motion='gsap';ctx=g.context(()=>{g.timeline({onComplete:stop}).fromTo(targets,{y:6,opacity:.88},{y:0,opacity:1,duration:.3,stagger:.03,ease:'power3.out',overwrite:'auto'});},form);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
