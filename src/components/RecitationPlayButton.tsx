import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m64-play-button.css';

export function RecitationPlayButton({playing,starting,disabled,onClick}:{playing:boolean;starting:boolean;disabled:boolean;onClick:()=>void}){
 const cue=useRef<HTMLSpanElement>(null);
 const state=starting?'starting':playing?'playing':'idle';
 const previous=useRef(state);
 useEffect(()=>{
  const changed=previous.current!==state;previous.current=state;
  if(changed&&state!=='starting'&&cue.current)return bindSelectionMotion(cue.current,'check');
 },[state]);
 return <button type="button" className="primary m64-play-button" data-m64-play={state} disabled={disabled&&!starting&&!playing} aria-busy={starting} onClick={onClick}><span ref={cue} data-m64-cue="" aria-hidden="true"><UiIcon name={starting?'refresh':playing?'pause':'play'}/></span>{starting?'إلغاء بدء التلاوة':playing?'إيقاف التلاوة':'استمع للتلاوة'}</button>;
}
