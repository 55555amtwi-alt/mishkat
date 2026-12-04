import {useEffect,useRef,type ReactNode} from 'react';
import {bindBulkReviewMotion} from '../lib/bulk-review-motion';
import '../m41-bulk-delete.css';
export function BulkReview({running,children}:{running:boolean;children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindBulkReviewMotion(root.current,'review');},[]);
 return <div ref={root} className="staff-form bulk-delete-review" data-m41-review="" role="group" aria-label="مراجعة الحسابات المحددة" aria-busy={running}>{children}</div>;
}
export function BulkPending(){
 return <p role="status" className="m41-pending"><span className="ui-spinner" aria-hidden="true"/>جارٍ تنفيذ العملية. لا تغلق الصفحة حتى تظهر النتيجة.</p>;
}
export function BulkResult({message}:{message:string}){
 const root=useRef<HTMLParagraphElement>(null);
 useEffect(()=>{if(message&&root.current)return bindBulkReviewMotion(root.current,'result');},[message]);
 return <p ref={root} role="status" className="bulk-account-result m41-result" data-m41-result="">{message}</p>;
}
