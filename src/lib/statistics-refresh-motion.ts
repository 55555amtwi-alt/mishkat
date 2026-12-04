import {motionAllowed,preloadGSAP} from './ui-motion';
export type RefreshPhase='idle'|'pending'|'success'|'error';
// Finite visual feedback only. Request lifetime never depends on animation.
export function bindRefreshFeedback(root:HTMLElement,phase:RefreshPhase){
 const icon=root.querySelector<HTMLElement>('[data-m29-icon]');
 if(!icon||!root.isConnected||root.closest('[hidden]')||!motionAllowed()||(phase!=='pending'&&phase!=='success'))return;
 let live=true,ctx:{revert:()=>void}|undefined,animation:Animation|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animation?.cancel();delete root.dataset.m29Motion;};
 const reduce=()=>{if(media.matches)stop();};media.addEventListener('change',reduce);
 const usable=()=>live&&root.isConnected&&!root.closest('[hidden]')&&motionAllowed();
 const fallback=()=>{if(!live)return;if(!usable()||typeof icon.animate!=='function'){stop();return;}
  try{root.dataset.m29Motion='native';animation=icon.animate(phase==='pending'?[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}]:[{transform:'scale(.72)'},{transform:'scale(1)'}],{duration:phase==='pending'?650:320,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'});void animation.finished.then(stop,stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}
  root.dataset.m29Motion='gsap';ctx=g.context(()=>{g.fromTo(icon,phase==='pending'?{rotation:0}:{scale:.72},phase==='pending'?{rotation:360,duration:.65,ease:'power2.out',onComplete:stop}:{scale:1,duration:.32,ease:'power3.out',onComplete:stop});},root);
 }).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
