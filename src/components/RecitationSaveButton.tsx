import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m55-recitation-save.css';

// Acquire synchronously, before React commits the disabled state.
export function beginRecitationSave(lock:{current:boolean}){
 if(lock.current)return null;
 lock.current=true;
 let active=true;
 return ()=>{if(active){active=false;lock.current=false;}};
}
export function RecitationSaveButton({busy,disabled}:{busy:boolean;disabled:boolean}){
 const icon=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(busy&&icon.current)return bindSelectionMotion(icon.current,'check');},[busy]);
 return <button type="submit" className="primary save-motion-button" data-m55-save="" disabled={disabled||busy} aria-busy={busy}><span ref={icon} data-m55-feedback="" aria-hidden="true"><UiIcon name={busy?'refresh':'save'}/></span>{busy?'جارٍ حفظ الرصد…':'حفظ الرصد'}</button>;
}
