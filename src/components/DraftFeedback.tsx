import {useEffect,useRef,type ReactNode} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m58-draft-feedback.css';

// Local storage results are distinct from server-confirmed record saves.
export function draftFeedbackKind(message:string){
 if(message==='مسودة محفوظة على هذا الجهاز، لم تُعتمد.'||message==='تم حفظ مسودة الحضور على هذا الجهاز، ولم تُعتمد بعد.')return 'local';
 if(message==='تعذر حفظ المسودة محليًا.')return 'error';
 if(message==='تم تجاهل المسودة.')return 'discarded';
 return 'neutral';
}
export function DraftFeedback({message}:{message:string}){
 const marker=useRef<HTMLSpanElement>(null),kind=draftFeedbackKind(message);
 useEffect(()=>{if(kind==='local'&&marker.current)return bindSelectionMotion(marker.current,'count');},[kind,message]);
 return <small role="status" className="m58-feedback" data-m58-draft={kind}><span ref={marker} data-m58-cue="" aria-hidden="true"><UiIcon name={kind==='error'?'alert':kind==='discarded'?'trash':kind==='local'?'save':'edit'}/></span>{message}</small>;
}
export function DraftRestoreSurface({children,title}:{children:ReactNode;title:string}){
 const marker=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(marker.current)return bindSelectionMotion(marker.current,'count');},[]);
 return <div className="m58-restore" data-m58-restore="" role="group" aria-label={title}><div className="m58-restore-heading"><span ref={marker} data-m58-cue="" aria-hidden="true"><UiIcon name="edit"/></span><b>{title}</b></div><small>استرجع المسودة أو تجاهلها. لا يتم اعتماد الرصد تلقائيًا.</small><div className="actions">{children}</div></div>;
}
