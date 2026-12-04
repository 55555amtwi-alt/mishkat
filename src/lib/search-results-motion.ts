import {motionAllowed,preloadGSAP} from './ui-motion';
type Point={x:number;y:number};
export type SearchSnapshot={root:HTMLElement;nodes:HTMLElement[];positions:Map<HTMLElement,Point>;width:number};
export function captureSearchResults(root:HTMLElement):SearchSnapshot{
 const nodes=Array.from(root.querySelectorAll<HTMLElement>('[data-m33-result]'));
 const positions=new Map<HTMLElement,Point>(),bounds=root.getBoundingClientRect();
 for(const el of nodes){const r=el.getBoundingClientRect();if(r.width&&r.height&&r.bottom>0&&r.top<innerHeight){positions.set(el,{x:r.left-bounds.left,y:r.top-bounds.top});if(positions.size>=6)break;}}
 return {root,nodes,positions,width:root.clientWidth};
}
export function sameSearchResults(a:SearchSnapshot,b:SearchSnapshot){return a.nodes.length===b.nodes.length&&a.nodes.every((el,i)=>el===b.nodes[i]);}
export function bindSearchResults(before:SearchSnapshot|null,after:SearchSnapshot){
 const root=after.root;if(!motionAllowed()||!root.isConnected||root.closest('[hidden]')||root.dataset.m31Motion)return;
 if(before&&before.width!==after.width)before=null;
 const known=new Set(before?.nodes??[]);
 const targets=Array.from(after.positions).flatMap(([el,p])=>{
  if(el.contains(document.activeElement))return [];
  const old=before?.positions.get(el),enter=!known.has(el);
  const clamp=(v:number)=>Math.max(-32,Math.min(32,v));
  const x=old?clamp(old.x-p.x):0,y=old?clamp(old.y-p.y):enter?6:0;
  return enter||x||y?[{el,x,y,opacity:enter?.86:1}]:[];
 });
 if(!targets.length)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m33Motion;};
 const reduce=()=>{if(media.matches)stop();};media.addEventListener('change',reduce);
 const usable=()=>live&&root.isConnected&&!root.closest('[hidden]')&&!root.dataset.m31Motion&&motionAllowed()&&targets.every(t=>root.contains(t.el));
 const fallback=()=>{if(!live)return;if(!usable()||!targets.every(t=>typeof t.el.animate==='function')){stop();return;}
  root.dataset.m33Motion='native';try{for(const [i,t] of targets.entries())animations.push(t.el.animate([{transform:'translate('+t.x+'px,'+t.y+'px)',opacity:t.opacity},{transform:'translate(0,0)',opacity:1}],{duration:250,delay:i*22,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));void Promise.allSettled(animations.map(a=>a.finished)).then(stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}
  root.dataset.m33Motion='gsap';ctx=g.context(()=>{const tl=g.timeline({onComplete:stop});for(const [i,t] of targets.entries())tl.fromTo(t.el,{x:t.x,y:t.y,opacity:t.opacity},{x:0,y:0,opacity:1,duration:.25,ease:'power3.out',overwrite:'auto'},i*.022);},root);
 }).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
