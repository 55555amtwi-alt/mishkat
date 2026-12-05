import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {validHifzRange} from '../lib/hifz-range';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m67-ayah-navigation.css';
const fmt=(n:number)=>n.toLocaleString('ar-SA');
export function ayahPosition(verse:number,from:number,to:number,max:number){
 if(!validHifzRange(from,to,max)||!Number.isInteger(verse)||verse<from||verse>to)return null;
 return {position:verse-from+1,total:to-from+1};
}
// Reflect the current verse only; position is not memorization or listening progress.
export function HifzAyahPosition({surah,verse,from,to,max}:{surah:number;verse:number;from:number;to:number;max:number}){
 const position=ayahPosition(verse,from,to,max);
 const cue=useRef<HTMLSpanElement>(null),previous=useRef({surah,verse,from,to,max});
 useEffect(()=>{
  const old=previous.current;previous.current={surah,verse,from,to,max};
  if(position&&old.surah===surah&&old.from===from&&old.to===to&&old.max===max&&old.verse!==verse&&cue.current)return bindSelectionMotion(cue.current,'count');
 },[surah,verse,from,to,max]);
 return <article className="m67-ayah-position" data-m67-position={position?.position} data-m67-total={position?.total}>
  <small>الآية الحالية</small><div className="m67-ayah-number"><span ref={cue} data-m67-cue="" aria-hidden="true"><UiIcon name="book"/></span><strong>{position?fmt(verse):'—'}</strong></div>
  <small role="status" aria-atomic="true">{position?'موضع الآية: '+fmt(position.position)+' من '+fmt(position.total)+' في النطاق':'موضع الآية غير متاح'}</small>
 </article>;
}
