import {useEffect,useRef,type ReactNode} from 'react';
import {bindAchievementEntrance} from '../lib/achievement-entrance';
import '../m59-record-history.css';

// Data and order belong to the caller. The existing M21/M30 entrance is bounded to visible cards.
export function HistoryRecordGroup({children,label,className='',revision}:{children:ReactNode;label:string;className?:string;revision:unknown}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindAchievementEntrance(root.current);},[revision]);
 return <div ref={root} className={'m59-record-group '+className} data-m59-history="" role="group" aria-label={label}>{children}</div>;
}
export function historyAttendanceTone(state:string|null|undefined){
 return state==='حاضر'?'present':state==='غائب'?'absent':state==='مستأذن'?'excused':state==='متأخر'?'late':'';
}
