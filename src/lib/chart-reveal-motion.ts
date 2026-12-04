import {motionAllowed,preloadGSAP} from './ui-motion';

// M24: visual-only, finite reveal; exact values remain rendered throughout.
export function chartWidths(values:readonly number[]){
 const valid=values.map(v=>Number.isFinite(v)&&v>=0?v:null);
 const max=Math.max(1,...valid.filter((v):v is number=>v!==null));
 return valid.map(v=>v===null?null:100*v/max);
}
export function bindChartReveal(root:HTMLElement){
 let live=true,started=false,observer:IntersectionObserver|undefined,ctx:{revert:()=>void}|undefined;
 let animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const finish=()=>{
  if(!live)return;
  live=false;observer?.disconnect();media.removeEventListener('change',reduce);
  ctx?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m24Motion;
 };
 const reduce=()=>{if(media.matches)finish();};
 const start=()=>{
  if(!live||started)return;
  started=true;observer?.disconnect();
  if(!motionAllowed()||!root.isConnected){finish();return;}
  const bars=Array.from(root.querySelectorAll<HTMLElement>('[data-m24-bar]')).slice(0,8);
  if(!bars.length){finish();return;}
  const fallback=()=>{
   if(!live)return;
   if(!motionAllowed()||typeof bars[0].animate!=='function'){finish();return;}
   root.dataset.m24Motion='native';
   try{
    for(const [i,bar] of bars.entries())animations.push(bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:640,delay:i*70,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));
    void Promise.allSettled(animations.map(a=>a.finished)).then(finish);
   }catch{finish();}
  };
  void preloadGSAP().then(g=>{
   if(!live)return;
   if(!motionAllowed()||!root.isConnected){finish();return;}
   if(!g){fallback();return;}
   root.dataset.m24Motion='gsap';
   ctx=g.context(()=>{
    const tl=g.timeline({onComplete:finish});
    tl.fromTo(bars,{scaleX:0},{scaleX:1,duration:.64,stagger:.07,ease:'power3.out',overwrite:'auto'});
   },root);
  }).catch(()=>{if(ctx){finish();return;}fallback();});
 };
 if(!motionAllowed())return finish;
 media.addEventListener('change',reduce);
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();});observer.observe(root);}else start();
 return finish;
}
