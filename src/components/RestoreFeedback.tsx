import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindBulkReviewMotion} from '../lib/bulk-review-motion';
import type {RestoreOutcome} from '../lib/trash-restore-flow';
import '../m44-account-restore.css';
const messages:Record<RestoreOutcome,string>={
 success:'تم الاسترجاع. راجع التعيينات والصلاحيات.',
 'refresh-error':'تم الاسترجاع، لكن تعذر تحديث السلة. حدّثها قبل أي إجراء آخر.',
 unavailable:'انتهت مدة الاسترجاع أو سبق استرجاع العنصر.',
 'unavailable-refresh-error':'انتهت مدة الاسترجاع أو سبق استرجاع العنصر، وتعذر تحديث السلة. حدّثها قبل أي إجراء آخر.',
 error:'تعذر تأكيد الاسترجاع؛ قد يكون اسم المستخدم أو رقم الهوية أو سجل آخر مستخدمًا بالفعل. حدّث السلة قبل إعادة المحاولة.'
};
export function RestoreFeedback({outcome}:{outcome:RestoreOutcome}){
 const root=useRef<HTMLParagraphElement>(null);
 useEffect(()=>{if(root.current)return bindBulkReviewMotion(root.current,'result');},[outcome]);
 return <p ref={root} role="status" className="m44-result" data-m44-result={outcome}><UiIcon name={outcome==='success'?'check':'shield'}/>{messages[outcome]}</p>;
}
export function RestorePending(){return <span className="m44-pending"><span className="ui-spinner" aria-hidden="true"/>جارٍ الاسترجاع…</span>;}
