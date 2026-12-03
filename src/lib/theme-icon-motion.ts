import {motionAllowed,preloadGSAP} from './ui-motion';

// M18: animate the incoming icon only; never mutate appearance or its persistence.
export function animateThemeIcon(glyph:HTMLElement,theme:'light'|'dark'){
 if(!glyph.isConnected||!motionAllowed())return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const cleanup=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);glyph.removeEventListener('animationend',end);context?.revert();delete glyph.dataset.m18Motion;delete glyph.dataset.m18Direction;};
 const reduce=()=>{if(media.matches)cleanup();};
 const end=(e:AnimationEvent)=>{if(e.target===glyph&&glyph.dataset.m18Motion==='css')cleanup();};
 media.addEventListener('change',reduce);glyph.addEventListener('animationend',end);
 glyph.dataset.m18Direction=theme==='dark'?'sun':'moon';
 glyph.dataset.m18Motion='css';
 void preloadGSAP().then(g=>{
  if(!live||!glyph.isConnected||!motionAllowed()){cleanup();return;}
  if(!g)return;
  glyph.dataset.m18Motion='gsap';
  const rotation=theme==='dark'?-32:32;
  context=g.context(()=>{
   g.timeline({onComplete:cleanup,defaults:{overwrite:'auto'}})
    .fromTo(glyph,{rotation,scale:.75,opacity:.55,transformOrigin:'50% 50%'},{rotation:-rotation*.12,scale:1.08,opacity:1,duration:.24,ease:'power2.out'})
    .to(glyph,{rotation:0,scale:1,duration:.22,ease:'back.out(1.2)'});
  },glyph);
 }).catch(()=>{/* CSS fallback stays authoritative. */});
 return cleanup;
}
