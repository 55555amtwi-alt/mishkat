import {useEffect,useRef} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import type {RecordedExamResult} from './MilestonePassed';
import {UiIcon} from './Ui';
import '../m84-milestone-absent.css';
export function isRecordedAbsence(result:RecordedExamResult,cancelled:boolean){return result==='absent'&&!cancelled;}
export function MilestoneAbsent({result,cancelled=false}:{result:RecordedExamResult;cancelled?:boolean}){
 const absent=isRecordedAbsence(result,cancelled),previous=useRef(absent),cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{const changed=!previous.current&&absent;previous.current=absent;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[absent]);
 if(!absent)return null;
 return <div className="m84-absent" data-m84-absent="" role="status"><span className="m84-absent-cue" ref={cue} aria-hidden="true"><UiIcon name="calendar"/></span><span><strong>لم يحضر اختبار المرحلية</strong><small>نتيجة الاختبار المسجلة: لم يحضر الاختبار</small></span></div>;
}
