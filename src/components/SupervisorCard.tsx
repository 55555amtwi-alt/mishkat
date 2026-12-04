import {useEffect,useRef,type ReactNode} from 'react';
import {UiIcon} from './Ui';
import {bindStudentCardMotion} from '../lib/student-card-motion';
import '../m36-supervisor-card.css';

export type SupervisorKind='supervisor'|'director'|'deputy';
export function supervisorKind(deputy:boolean,director:boolean):SupervisorKind{
 return deputy?'deputy':director?'director':'supervisor';
}
const labels:Record<SupervisorKind,string>={supervisor:'مشرف',director:'المدير',deputy:'نائب المالك'};
export function SupervisorCardName({name}:{name:string}){
 return <span className="m36-supervisor-name"><span className="m36-supervisor-symbol" aria-hidden="true"><UiIcon name="shield"/></span><b>{name}</b></span>;
}
export function SupervisorRoleLabel({kind,ordinaryLabel=labels.supervisor}:{kind:SupervisorKind;ordinaryLabel?:string}){
 return <span className="m36-supervisor-role" data-kind={kind}>{kind==='supervisor'?ordinaryLabel:labels[kind]}</span>;
}
// Display only details already authorized and supplied by the caller.
export function SupervisorCardDetails({children}:{children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindStudentCardMotion(root.current);},[]);
 return <div className="m36-supervisor-details" data-m36-details="" ref={root}><h3 data-m34-reveal=""><UiIcon name="shield"/>البيانات الإدارية</h3>{children}</div>;
}
