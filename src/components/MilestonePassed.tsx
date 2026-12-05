import {useEffect,useRef} from 'react';
import {animateSuccessToast} from '../lib/success-toast-motion';
import {UiIcon} from './Ui';
import '../m82-milestone-passed.css';
export type RecordedExamResult='passed'|'failed'|'absent'|null;
export function isRecordedPass(result:RecordedExamResult,cancelled:boolean){return result==='passed'&&!cancelled;}
export function MilestonePassed({result,cancelled=false}:{result:RecordedExamResult;cancelled?:boolean}){
 const passed=isRecordedPass(result,cancelled),previous=useRef(passed),cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{const changed=!previous.current&&passed;previous.current=passed;if(changed&&cue.current){const r=cue.current.getBoundingClientRect();if(r.width&&r.height&&r.bottom>0&&r.top<innerHeight)return animateSuccessToast(cue.current);}},[passed]);
 if(!passed)return null;
 return <div className="m82-passed" data-m82-passed="" role="status"><span className="m82-passed-cue" ref={cue} aria-hidden="true"><UiIcon name="check"/></span><span><strong>اجتاز المرحلية</strong><small>نتيجة الاختبار المسجلة: ناجح</small></span></div>;
}
