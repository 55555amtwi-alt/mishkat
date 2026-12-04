import {motionAllowed,preloadGSAP} from './ui-motion';

export function moveCardOrder<T>(order:T[],key:T,delta:number){
 const at=order.indexOf(key),to=at+delta;
 if(at<0||to<0||to>=order.length)return order;
 const next=[...order];[next[at],next[to]]=[next[to],next[at]];return next;
}
type Position={x:number;y:number};
export type CardOrderSnapshot={width:number;positions:Map<string,Position>};
export function captureCardOrder(root:HTMLElement):CardOrderSnapshot{
 const positions=new Map<string,Position>();
 for(const el of root.querySelectorAll<HTMLElement>('[data-m28-key]')){
  if(el.dataset.m28Key)positions.set(el.dataset.m28Key,{x:el.offsetLeft,y:el.offsetTop});
 }
 return {width:root.clientWidth,positions};
}
function bind(root:HTMLElement,targets:{el:HTMLElement;x:number;y:number}[],confirmation=false){
 if(!root.isConnected||root.closest('[hidden]')||!motionAllowed()||!targets.length)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m28Motion;};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 const usable=()=>live&&root.isConnected&&!root.closest('[hidden]')&&motionAllowed();
 const fallback=()=>{
  if(!live)return;
  if(!usable()||!targets.every(t=>typeof t.el.animate==='function')){stop();return;}
  root.dataset.m28Motion='native';
  try{
   for(const {el,x,y} of targets)animations.push(el.animate(confirmation?[{transform:'scale(.7)'},{transform:'scale(1)'}]:[{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(0,0)'}],{duration:340,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));
   void Promise.allSettled(animations.map(a=>a.finished)).then(stop);
  }catch{stop();}
 };
 void preloadGSAP().then(g=>{
  if(!live)return;
  if(!usable()){stop();return;}
  if(!g){fallback();return;}
  root.dataset.m28Motion='gsap';
  ctx=g.context(()=>{
   const tl=g.timeline({onComplete:stop});
   for(const {el,x,y} of targets)tl.fromTo(el,confirmation?{scale:.7}:{x,y},confirmation?{scale:1,duration:.34,ease:'power3.out'}:{x:0,y:0,duration:.34,ease:'power3.out'},0);
  },root);
 }).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
export function bindCardOrderMotion(root:HTMLElement,before:CardOrderSnapshot){
 if(before.width!==root.clientWidth)return;
 const targets=Array.from(root.querySelectorAll<HTMLElement>('[data-m28-key]')).flatMap(el=>{
  const p=before.positions.get(el.dataset.m28Key??'');if(!p)return [];
  const x=p.x-el.offsetLeft,y=p.y-el.offsetTop,r=el.getBoundingClientRect();
  return (x||y)&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight?[{el,x,y}]:[];
 }).slice(0,8);
 return bind(root,targets);
}
export function bindOrderConfirmation(root:HTMLElement){
 const el=root.querySelector<HTMLElement>('[data-m28-confirm-icon]');
 if(el)return bind(root,[{el,x:0,y:0}],true);
}
