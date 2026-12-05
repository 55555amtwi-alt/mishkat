import {useEffect,useRef} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import type {RecordedExamResult} from './MilestonePassed';
import {UiIcon} from './Ui';
import '../m83-milestone-failed.css';
export function isRecordedFailure(result:RecordedExamResult,cancelled:boolean){return result==='failed'&&!cancelled;}
export function MilestoneFailed({result,cancelled=false}:{result:RecordedExamResult;cancelled?:boolean}){
 const failed=isRecordedFailure(result,cancelled),previous=useRef(failed),cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{const changed=!previous.current&&failed;previous.current=failed;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[failed]);
 if(!failed)return null;
 return <div className="m83-failed" data-m83-failed="" role="status"><span className="m83-failed-cue" ref={cue} aria-hidden="true"><UiIcon name="book"/></span><span><strong>لم يجتز المرحلية</strong><small>نتيجة الاختبار المسجلة: راسب</small></span></div>;
}
