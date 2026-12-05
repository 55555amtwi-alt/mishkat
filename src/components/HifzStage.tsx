import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m61-hifz-interface.css';

// Indicates the current interface, not completion of Quran memorization.
export function HifzStage({started,demo}:{started:boolean;demo:boolean}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(started);
 useEffect(()=>{
  const changed=previous.current!==started;previous.current=started;
  if(changed&&cue.current)return bindSelectionMotion(cue.current,'count');
 },[started]);
 return <div className="m61-hifz-stage" data-m61-stage={started?'study':'setup'} aria-label="مرحلة واجهة الحفظ">
  <div className="m61-hifz-stage-title"><span ref={cue} data-m61-cue="" aria-hidden="true"><UiIcon name="book"/></span><div><b>{started?'جلسة الحفظ والتلاوة':'إعداد خطة الحفظ'}</b><small>{started?'استمع واحفظ وراجع وفق النطاق الذي اخترته.':'حدد السورة والنطاق وطريقة الاستماع، ثم ابدأ الحفظ.'}</small></div>{demo&&<span className="m61-demo-label">معاينة تجريبية</span>}</div>
  <ol className="m61-hifz-steps"><li aria-current={!started?'step':undefined}><span aria-hidden="true">١</span>إعداد الخطة</li><li aria-current={started?'step':undefined}><span aria-hidden="true">٢</span>الحفظ والتلاوة</li></ol>
 </div>;
}
