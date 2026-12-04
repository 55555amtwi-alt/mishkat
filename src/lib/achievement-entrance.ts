import {motionAllowed} from './ui-motion';
import {animateDashboardCards} from './dashboard-card-motion';

// M30 uses M21's finite scoped GSAP stagger. Wait until the group is visible.
export function bindAchievementEntrance(root:HTMLElement){
 if(!motionAllowed()||!root.isConnected)return;
 let live=true,started=false,observer:IntersectionObserver|undefined,stop:(()=>void)|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const cleanup=()=>{if(!live)return;live=false;observer?.disconnect();stop?.();media.removeEventListener('change',reduce);};
 const reduce=()=>{if(media.matches)cleanup();};
 const start=()=>{
  if(!live||started)return;
  started=true;observer?.disconnect();
  if(motionAllowed()&&root.isConnected)stop=animateDashboardCards(root);
 };
 media.addEventListener('change',reduce);
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();});observer.observe(root);}
 else start();
 return cleanup;
}
