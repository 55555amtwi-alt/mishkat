import {motionAllowed,preloadGSAP} from './ui-motion';
export function freshMilestoneIds(previous:ReadonlySet<string>|null,ids:readonly string[]){return ids.filter(id=>!previous?.has(id));}
// Animate a bounded set of visible new cards only. Existing cards are never replayed on polling.
export function animateMilestoneCards(root:HTMLElement,ids:readonly string[]){
 if(!root.isConnected||!motionAllowed()||document.visibilityState==='hidden')return;
 const wanted=new Set(ids);
 const cards=Array.from(root.querySelectorAll<HTMLElement>('[data-m81-id]')).filter(el=>{const r=el.getBoundingClientRect();return wanted.has(el.dataset.m81Id??'')&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&!el.contains(document.activeElement);}).slice(0,6);
 if(!cards.length)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,ctx:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const animations:Animation[]=[];
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',visibility);root.removeEventListener('focusin',stop);ctx?.revert();animations.forEach(a=>a.cancel());cards.forEach(el=>delete el.dataset.m81Motion);};
 const reduce=()=>{if(media.matches)stop();},visibility=()=>{if(document.visibilityState==='hidden')stop();};
 const usable=()=>live&&root.isConnected&&cards.every(el=>el.isConnected)&&motionAllowed()&&document.visibilityState!=='hidden';
 media.addEventListener('change',reduce);document.addEventListener('visibilitychange',visibility);root.addEventListener('focusin',stop);
 const fallback=()=>{if(!usable()||cards.some(el=>typeof el.animate!=='function')){stop();return;}try{cards.forEach((el,i)=>{el.dataset.m81Motion='native';animations.push(el.animate([{opacity:.8,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,delay:Math.min(i*30,120),easing:'ease-out',fill:'backwards'}));});void Promise.all(animations.map(a=>a.finished)).then(stop,stop);}catch{stop();}};
 void preloadGSAP().then(g=>{if(!usable()){stop();return;}if(!g){fallback();return;}cards.forEach(el=>el.dataset.m81Motion='gsap');ctx=g.context(()=>{g.fromTo(cards,{opacity:.8,y:6},{opacity:1,y:0,duration:.26,stagger:{amount:Math.min(.12,(cards.length-1)*.03)},ease:'power2.out',overwrite:'auto',onComplete:stop});},root);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
