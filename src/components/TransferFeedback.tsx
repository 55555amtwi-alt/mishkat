import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindTransferMotion} from '../lib/student-transfer-motion';
import '../m42-student-transfer.css';
export type TransferPhase='idle'|'pending'|'success'|'refresh-error'|'error';
export function TransferRoute({from,to}:{from:string;to:string}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindTransferMotion(root.current);},[from,to]);
 return <div ref={root} className="m42-route" data-m42-route="" aria-label="مسار النقل المقترح">
  <div data-m42-reveal=""><small>الحلقة الحالية</small><b>{from}</b></div>
  <span data-m42-reveal="" className="m42-arrow" aria-hidden="true"><UiIcon name="chevron"/></span>
  <div data-m42-reveal=""><small>الحلقة الجديدة</small><b>{to}</b></div>
 </div>;
}
const messages:Record<Exclude<TransferPhase,'idle'>,string>={pending:'جارٍ نقل الطالب…',success:'تم تحديث حلقة الطالب بنجاح.', 'refresh-error':'تم النقل، لكن تعذر تحديث القائمة. حدّث الصفحة قبل إعادة المحاولة.',error:'تعذر تأكيد النقل. تحقق من القائمة والبيانات والصلاحيات قبل إعادة المحاولة.'};
export function TransferFeedback({phase}:{phase:TransferPhase}){
 const root=useRef<HTMLParagraphElement>(null);
 useEffect(()=>{if(phase!=='idle'&&root.current)return bindTransferMotion(root.current);},[phase]);
 if(phase==='idle')return null;
 return <p ref={root} role="status" className="m42-feedback" data-m42-feedback={phase}><span data-m42-reveal="" aria-hidden="true">{phase==='pending'?<span className="ui-spinner"/>:<UiIcon name={phase==='success'?'check':'shield'}/>}</span>{messages[phase]}</p>;
}
