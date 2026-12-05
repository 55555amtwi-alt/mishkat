import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m68-ayah-visibility.css';

// This placeholder receives no verse text, markup, or verse-specific hints.
export function HiddenAyahPlaceholder(){
 return <div className="m68-hidden-card" data-m68-hidden="" role="status"><div aria-hidden="true" className="m68-hidden-icon"><UiIcon name="eyeOff"/></div><b>الآية مخفية للتسميع</b><small>سمّع من حفظك، ثم أظهر الآية للتحقق.</small></div>;
}
export function AyahVisibilityButton({hidden,controls,onToggle}:{hidden:boolean;controls:string;onToggle:()=>void}){
 const cue=useRef<HTMLSpanElement>(null),requested=useRef<boolean|null>(null);
 useEffect(()=>{const direct=requested.current===hidden;requested.current=null;if(direct&&cue.current)return bindSelectionMotion(cue.current,'check');},[hidden]);
 return <button type="button" className="plain m68-visibility-button" data-m68-visibility={hidden?'hidden':'visible'} aria-controls={controls} aria-expanded={!hidden} onClick={()=>{requested.current=!hidden;onToggle();}}><span ref={cue} data-m68-cue="" aria-hidden="true"><UiIcon name={hidden?'eye':'eyeOff'}/></span>{hidden?'إظهار الآية':'إخفاء للتسميع'}</button>;
}
