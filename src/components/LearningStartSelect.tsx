import {useEffect,useRef,useState} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {learningStartSurahs,parseLearningStart,learningStartSelection} from '../lib/learning-start';
import '../learning-start.css';

// A draft surah is not a saved starting point until a verse is explicitly chosen.
export function LearningStartSelect({title,value,onChange,direction='legacy'}:{title:string;value:string;onChange:(value:string)=>void;direction?:'legacy'|'ascending'|'descending'}){
 const selected=parseLearningStart(value);
 const [draftSurah,setDraftSurah]=useState(0);
 const feedback=useRef<HTMLSpanElement>(null),requested=useRef<string|null>(null);
 const surah=selected?.surah??draftSurah,ayah=selected?.ayah??0;
 const count=learningStartSurahs[surah-1]?.count??0;
 const options=direction==='descending'?[...learningStartSurahs].reverse():learningStartSurahs;
 useEffect(()=>{
  const direct=requested.current===value&&!!value;requested.current=null;
  if(direct&&feedback.current)return bindSelectionMotion(feedback.current,'check');
 },[value]);
 // External reset clears a previously committed pair; a user changing surah must retain the new draft.
 const previous=useRef(value),pendingSurah=useRef(false);
 useEffect(()=>{if(previous.current!==value&&!value&&!pendingSurah.current)setDraftSurah(0);previous.current=value;pendingSurah.current=false;},[value]);
 function changeSurah(next:number){
  setDraftSurah(next);requested.current=null;
  if(value){pendingSurah.current=true;onChange('');}
 }
 function changeAyah(next:number){
  const result=learningStartSelection(surah,next);setDraftSurah(surah);if(!result&&value)pendingSurah.current=true;requested.current=result||null;onChange(result);
 }
 return <fieldset className="learning-start" data-learning-start="">
  <legend><span className="learning-start-heading"><span ref={feedback} className="learning-start-cue" aria-hidden="true"><UiIcon name="book"/></span>{title}</span></legend>
  <div className="learning-start-fields">
   <label>السورة<select required value={surah||''} onChange={e=>changeSurah(Number(e.target.value))}><option value="">اختر السورة</option>{options.map(s=><option key={s.number} value={s.number}>{s.name}</option>)}</select></label>
   <label>الآية<select required disabled={!surah} value={ayah||''} onChange={e=>changeAyah(Number(e.target.value))}><option value="">اختر الآية</option>{Array.from({length:count},(_,i)=><option key={i+1} value={i+1}>{(i+1).toLocaleString('ar-SA',{useGrouping:false})}</option>)}</select></label>
  </div>
  <small className="learning-start-status" aria-live="polite">{selected?value:surah?'اختر رقم الآية لتحديد البداية.':'حدد السورة ثم رقم الآية.'}</small>
 </fieldset>;
}
