import {motionAllowed,preloadGSAP} from './ui-motion';

// M12: scoped spring on the glyph wrapper; CSS owns the three independent lines.
export function animateDrawerToggle(dialog:HTMLDialogElement){
 const glyph=dialog.querySelector<HTMLElement>('.m12-close-glyph');
 if(!glyph||!motionAllowed())return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',onReduce);context?.revert();delete glyph.dataset.m12Motion;};
 const onReduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',onReduce);
 void preloadGSAP().then(g=>{
  if(!live||!g||!dialog.open||!glyph.isConnected||!motionAllowed()){stop();return;}
  glyph.dataset.m12Motion='gsap';
  context=g.context(()=>{g.fromTo(glyph,{scale:.88},{scale:1,duration:.42,ease:'back.out(1.35)',overwrite:'auto',onComplete:stop});},glyph);
 }).catch(stop);
 return stop;
}
