import {useId,useRef,useState,type ReactNode,type MouseEvent} from 'react';
import {UiIcon} from './Ui';

// Native modal dialog provides focus trapping, Escape and focus restoration on every device.
export function SectionDrawer({children,activeLabel,disabled=false}:{children:ReactNode;activeLabel?:string;disabled?:boolean}){
 const id=useId(),dialog=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false);
 function show(){const el=dialog.current;if(disabled||!el||el.open)return;el.showModal();setOpen(true);}
 function close(){dialog.current?.close();setOpen(false);}
 function handleClick(e:MouseEvent<HTMLDialogElement>){
  const el=e.currentTarget;
  if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return;}
  const button=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button.staff-tab'):null;
  if(button&&!button.disabled&&el.contains(button))close();
 }
 return <><div className="staff-section-toolbar"><button type="button" className="plain staff-drawer-trigger" disabled={disabled} aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={show}><span className="staff-hamburger" aria-hidden="true"><i/><i/><i/></span><span>الأقسام</span></button><span className="staff-section-current" aria-live="polite"><small>القسم الحالي</small><b>{activeLabel||'اختر قسمًا من القائمة'}</b></span></div>
 <dialog id={id} ref={dialog} className="staff-section-drawer" aria-labelledby={id+'-title'} onCancel={e=>{e.preventDefault();close();}} onClose={()=>setOpen(false)} onClick={handleClick}>
  <div className="staff-drawer-header"><div className="staff-drawer-brand"><img src="/assets/mishkat-mark.png" alt=""/><div><small>مِشْكَاة</small><h2 id={id+'-title'}>أقسام الإدارة</h2></div></div><button type="button" className="plain staff-drawer-close" aria-label="إغلاق قائمة الأقسام" onClick={close}><UiIcon name="close"/></button></div>
  <div className="staff-drawer-scroll" role="navigation" aria-label="الأقسام المتاحة">{children}</div>
  <footer className="staff-drawer-footer">رحلتك مع القرآن تبدأ بآية</footer>
 </dialog></>;
}
