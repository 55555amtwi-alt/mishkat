import {useEffect,useRef} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m91-security-privacy.css';
export type SecurityRecordState='loading'|'ready'|'error';
export function securityRecordLabel(state:SecurityRecordState,hasRecords:boolean){
 return state==='loading'?'جارٍ تحميل سجلات الخصوصية والموافقات والعمليات…':state==='ready'?'تم تحميل سجلات الخصوصية والموافقات والعمليات.':hasRecords?'تعذر التحديث؛ السجلات المعروضة من آخر تحميل ناجح.':'تعذر تحميل السجلات.';
}
export function SecurityPanelHeader({state,hasRecords,mfaEnabled}:{state:SecurityRecordState;hasRecords:boolean;mfaEnabled:boolean}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(state);
 useEffect(()=>{const ready=previous.current!=='ready'&&state==='ready';previous.current=state;if(!ready||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[state]);
 return <header className="m91-security-head" data-m91-state={state}><div className="m91-security-title"><span ref={cue} className="m91-security-cue" aria-hidden="true"><UiIcon name="shield"/></span><h2>الأمان والخصوصية</h2></div><p className="m91-mfa">التحقق بخطوتين للمالك: <strong>{mfaEnabled?'مفعّل':'بانتظار إعداد مفتاح المصادقة في Cloudflare'}</strong></p><p role="status" className="m91-security-status">{securityRecordLabel(state,hasRecords)}</p></header>;
}
