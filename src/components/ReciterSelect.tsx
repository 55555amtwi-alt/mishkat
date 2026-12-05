import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m63-reciter-select.css';

type Reciter={id:string;name:string};
// Selection changes preferences only; playback is exclusively owned by HifzReader.
export function ReciterSelect({value,options,onChange}:{value:string;options:readonly Reciter[];onChange:(id:string)=>void}){
 const cue=useRef<HTMLSpanElement>(null),requested=useRef<string|null>(null);
 useEffect(()=>{
  const direct=requested.current===value;requested.current=null;
  if(direct&&cue.current)return bindSelectionMotion(cue.current,'check');
 },[value]);
 return <div className="m63-reciter" data-m63-reciter=""><label><span className="m63-reciter-label"><span ref={cue} data-m63-cue="" aria-hidden="true"><UiIcon name="play"/></span>القارئ</span><select value={value} onChange={e=>{const next=e.target.value;if(next===value||!options.some(r=>r.id===next))return;requested.current=next;onChange(next);}}>{options.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><small>اختيار القارئ لا يشغّل التلاوة تلقائيًا.</small></div>;
}
