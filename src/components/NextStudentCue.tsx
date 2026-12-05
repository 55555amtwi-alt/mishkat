import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m56-next-student.css';

type Kind='memorization'|'review';
type Student={id:string;state:string|null;milestone:string|null};
type Recorded={student_id:string;kind:string};
// The caller supplies the existing filtered, alphabetically ordered roster.
export function nextRecitationStudent<T extends Student>(ordered:readonly T[],id:string,kind:Kind,records:readonly Recorded[]){
 const at=ordered.findIndex(x=>x.id===id);
 return ordered.slice(at+1).find(x=>(kind==='review'||!x.milestone)&&!['غائب','مستأذن'].includes(x.state??'')&&!records.some(e=>e.student_id===x.id&&e.kind===kind));
}
// Mounted only for the next student selected by a confirmed save, never manual opening.
export function NextStudentCue(){
 const marker=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const el=marker.current,header=el?.closest('button');
  if(!el||!header||!header.isConnected)return;
  const bounds=header.getBoundingClientRect();
  if(bounds.top<0||bounds.bottom>window.innerHeight)header.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  return bindSelectionMotion(el,'check');
 },[]);
 return <span ref={marker} data-m56-next-cue="" className="m56-next-cue"><UiIcon name="chevron"/>الطالب التالي</span>;
}
