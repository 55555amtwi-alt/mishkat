import {useEffect,useRef,type ReactNode} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m88-settings-switch.css';
export function SettingsSwitch({checked,disabled=false,busy=false,label,onChange}:{checked:boolean;disabled?:boolean;busy?:boolean;label:ReactNode;onChange:(checked:boolean)=>void}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(checked);
 useEffect(()=>{const changed=previous.current!==checked;previous.current=checked;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[checked]);
 return <label className="staff-check switch-control m88-setting-switch" data-m88-state={checked?'on':'off'}><span ref={cue} className="m88-switch-cue"><input type="checkbox" role="switch" checked={checked} disabled={disabled||busy} aria-busy={busy} onChange={e=>{if(!disabled&&!busy)onChange(e.currentTarget.checked);}}/></span><span className="m88-switch-label">{label}</span><small className="m88-switch-state" aria-hidden="true">{busy?'جارٍ الحفظ…':checked?'مفعّل':'متوقف'}</small></label>;
}
