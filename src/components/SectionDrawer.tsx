import {createPortal} from 'react-dom';
import {SupportLink} from './SupportContact';
import {useEffect,useId,useRef,useState,type ReactNode,type MouseEvent} from 'react';
import {animateDrawerToggle} from '../lib/drawer-toggle-motion';
import '../m12-drawer-toggle.css';
import {animateDrawerRows,animateSectionCards} from '../lib/ui-motion';

// Native modal dialog provides focus trapping, Escape and focus restoration on every device.
export function SectionDrawer({children,activeLabel,disabled=false,headerHost=null}:{children:ReactNode;activeLabel?:string;disabled?:boolean;headerHost?:HTMLElement|null}){
 const id=useId(),dialog=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false);
 const rowsMotion=useRef<(()=>void)|undefined>(undefined),glyphMotion=useRef<(()=>void)|undefined>(undefined);
 useEffect(()=>()=>{rowsMotion.current?.();glyphMotion.current?.();},[]);
 function show(){const el=dialog.current;if(disabled||!el||el.open)return;el.showModal();setOpen(true);rowsMotion.current?.();rowsMotion.current=animateDrawerRows(el);glyphMotion.current?.();glyphMotion.current=animateDrawerToggle(el);}
 function close(){glyphMotion.current?.();glyphMotion.current=undefined;rowsMotion.current?.();rowsMotion.current=undefined;dialog.current?.close();setOpen(false);}
 function handleClick(e:MouseEvent<HTMLDialogElement>){
  const el=e.currentTarget;
  if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return;}
  const button=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button.staff-tab'):null;
  if(button&&!button.disabled&&el.contains(button))close();
 }
 const trigger=<button type="button" className="plain staff-drawer-trigger" disabled={disabled} aria-label="الأقسام" aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={show}><span className="staff-hamburger" aria-hidden="true"><i/><i/><i/></span><span className="staff-drawer-label">الأقسام</span></button>;
 return <>{headerHost&&createPortal(trigger,headerHost)}<div className={"staff-section-toolbar"+(headerHost?" staff-section-toolbar-header":"")}>{!headerHost&&trigger}<span className="staff-section-current" aria-live="polite"><small>القسم الحالي</small><b>{activeLabel||'اختر قسمًا من القائمة'}</b></span></div>
 <dialog id={id} ref={dialog} className="staff-section-drawer" aria-labelledby={id+'-title'} onCancel={e=>{e.preventDefault();close();}} onClose={()=>{glyphMotion.current?.();glyphMotion.current=undefined;rowsMotion.current?.();rowsMotion.current=undefined;setOpen(false);}} onClick={handleClick}>
  <div className="staff-drawer-header"><div className="staff-drawer-brand"><img src="/assets/mishkat-mark.png" alt=""/><div><small>مِشْكَاة</small><h2 id={id+'-title'}>أقسام الإدارة</h2></div></div><button type="button" className="plain staff-drawer-close" aria-label="إغلاق قائمة الأقسام" onClick={close}><span className="staff-hamburger m12-close-glyph" aria-hidden="true"><i/><i/><i/></span></button></div>
  <div className="staff-drawer-scroll" role="navigation" aria-label="الأقسام المتاحة">{children}</div>
  <footer className="staff-drawer-footer">رحلتك مع القرآن تبدأ بآية<SupportLink compact/></footer>
 </dialog></>;
}

// Animate only visible, newly shown cards on section entry; never animate data changes or form typing.
export function revealSectionCards(root:HTMLElement){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const gsapCleanup=animateSectionCards(root);if(gsapCleanup)return gsapCleanup;
 const candidates=Array.from(root.querySelectorAll<HTMLElement>(':scope > .staff-form, :scope > section, .stats > article, .dashboard-metrics > article, .staff-person, .dashboard-circle'));
 const visible=candidates.filter(el=>el.getClientRects().length>0).slice(0,12);
 const cards=visible.filter(el=>!visible.some(parent=>parent!==el&&parent.contains(el)));
 const animations=cards.map((el,index)=>typeof el.animate==='function'?el.animate([{opacity:.25,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:460,delay:Math.min(index,5)*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}):null);
 return ()=>animations.forEach(a=>a?.cancel());
}
