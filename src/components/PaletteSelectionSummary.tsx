import {useEffect,useRef,type ReactNode} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m89-palette-selection.css';
export function paletteSelectionState(selected:string,saved:string|undefined){return saved===undefined?'unknown':selected===saved?'saved':'draft';}
export function PaletteSelectionSummary({selected,saved,name,children}:{selected:string;saved:string|undefined;name:string;children:ReactNode}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(selected);
 const state=paletteSelectionState(selected,saved);
 useEffect(()=>{const changed=previous.current!==selected;previous.current=selected;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[selected]);
 return <div className="palette-selection-summary m89-palette-summary" data-m89-state={state}><header className="m89-palette-head"><span ref={cue} className="m89-palette-cue" aria-hidden="true"><UiIcon name="layers"/></span><div><strong>الهوية المختارة: {name}</strong><small role="status">{state==='saved'?'الهوية المحفوظة لهذا النطاق':state==='draft'?'معاينة فقط — لم تُحفظ بعد':'لم يُحدد اللون المحفوظ'}</small></div></header>{children}</div>;
}
