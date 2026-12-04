import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m43-account-freeze.css';

export function FreezeStatus({frozen}:{frozen:boolean}){
 const icon=useRef<HTMLSpanElement>(null),previous=useRef(frozen);
 useEffect(()=>{const changed=previous.current!==frozen;previous.current=frozen;if(changed&&icon.current)return bindSelectionMotion(icon.current,'check');},[frozen]);
 return <span className="m43-status" data-m43-status={frozen?'frozen':'active'}><span ref={icon} data-m43-icon="" aria-hidden="true"><UiIcon name={frozen?'pause':'play'}/></span>{frozen?'مجمّد':'نشط'}</span>;
}
export function FreezePending({freezing}:{freezing:boolean}){
 return <span className="m43-pending" role="status"><span className="ui-spinner" aria-hidden="true"/>{freezing?'جارٍ التجميد…':'جارٍ فك التجميد…'}</span>;
}
