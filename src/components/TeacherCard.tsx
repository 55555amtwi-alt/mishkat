import {useEffect,useRef,type ReactNode} from 'react';
import {UiIcon} from './Ui';
import {bindStudentCardMotion} from '../lib/student-card-motion';
import '../m35-teacher-card.css';

export function TeacherCardName({name}:{name:string}){
 return <span className="m35-teacher-name"><span className="m35-teacher-symbol" aria-hidden="true"><UiIcon name="book"/></span><b>{name}</b></span>;
}
// Caller retains all existing authorization and data gates.
export function TeacherCardDetails({children}:{children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindStudentCardMotion(root.current);},[]);
 return <div className="m35-teacher-details" data-m35-details="" ref={root}>
  <h3 data-m34-reveal=""><UiIcon name="book"/>بيانات الشيخ</h3>
  {children}
 </div>;
}
