import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {validHifzRepeat} from '../lib/hifz-listening';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m66-repeat-progress.css';

// Display only committed counts. Never estimate progress from time or playback state.
export function HifzRepeatProgress({completed,repeat,verseKey}:{completed:number;repeat:number;verseKey:string}){
 const valid=validHifzRepeat(repeat)&&Number.isInteger(completed)&&completed>=0&&completed<=repeat;
 const cue=useRef<HTMLSpanElement>(null),previous=useRef({completed,repeat,verseKey});
 useEffect(()=>{
  const old=previous.current;previous.current={completed,repeat,verseKey};
  if(valid&&old.verseKey===verseKey&&old.repeat===repeat&&completed===old.completed+1&&cue.current)return bindSelectionMotion(cue.current,'count');
 },[completed,repeat,verseKey,valid]);
 return <div className="hifz-repeat-progress m66-repeat-progress" data-m66-repeat="">
  <div><small>التكرارات المكتملة للآية الحالية</small><span className="m66-count"><span ref={cue} data-m66-cue="" aria-hidden="true"><UiIcon name="refresh"/></span><b dir="ltr" data-completed-repeats={valid?completed:undefined} role="status" aria-atomic="true">{valid?completed+' / '+repeat:'—'}</b></span></div>
  {valid?<><progress aria-label="التكرارات المكتملة للآية الحالية" value={completed} max={repeat}/><div className="m66-repeat-segments" aria-hidden="true">{Array.from({length:repeat},(_,i)=><span key={i} data-m66-segment={i<completed?'done':'remaining'}/>)}</div><small>{completed===repeat?'اكتملت تكرارات الاستماع لهذه الآية.':'المتبقي: '+(repeat-completed)+' مرة'}</small></>:<small>عدد التكرارات غير متاح.</small>}
  <small>تقدم الاستماع فقط، وليس اعتماد الحفظ.</small>
 </div>;
}
