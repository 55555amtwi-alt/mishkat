import {useEffect,useRef,useState,type ReactNode} from 'react';
import {bindSearchFieldMotion} from '../lib/search-field-motion';
import '../m32-search-field.css';
export type IconName='user'|'lock'|'search'|'close'|'check'|'users'|'userPlus'|'book'|'calendar'|'chart'|'shield'|'layers'|'home'|'sun'|'moon'|'logout'|'eye'|'eyeOff'|'save'|'trash'|'edit'|'download'|'print'|'chevron'|'plus'|'refresh'|'play'|'pause'|'more'|'alert';
const paths:Record<IconName,ReactNode>={
 user:<><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
 lock:<><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></>,
 alert:<><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></>,
 search:<><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>,
 close:<path d="m6 6 12 12M18 6 6 18"/>,
 check:<path d="m5 12 4 4L19 6"/>,
 users:<><circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5v2"/></>,
 userPlus:<><circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M19 8v8m-4-4h8"/></>,
 book:<><path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2v15"/></>,
 calendar:<><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/></>,
 chart:<path d="M4 3v17h17M9 16v-4m5 4V8m5 8V5"/>,
 shield:<><path d="M12 2 3 6v6c0 6 5 9 9 10 4-1 9-4 9-10V6z"/><path d="M12 8v5m0 3h.01"/></>,
 layers:<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>,
 home:<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>,
 sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>,
 moon:<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>,
 logout:<path d="M10 4H4v16h6m4-12 4 4-4 4m-6-4h12"/>,
 eye:<><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
 eyeOff:<path d="m3 3 18 18M10 6a10 10 0 0 1 12 6 14 14 0 0 1-3 3M6 6a14 14 0 0 0-4 6s4 6 10 6a10 10 0 0 0 4-1"/>,
 save:<><path d="M4 3h13l4 4v14H3V3zM7 3v6h10V3M7 21v-8h10v8"/></>,
 trash:<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>,
 edit:<path d="m4 16 12-12 4 4L8 20H4zM14 6l4 4"/>,
 download:<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>,
 print:<><path d="M7 8V3h10v5M7 17H3V8h18v9h-4"/><rect x="7" y="14" width="10" height="7"/></>,
 chevron:<path d="m6 9 6 6 6-6"/>,
 plus:<path d="M12 5v14M5 12h14"/>,
 refresh:<path d="M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 14-3l1 7M4 12l1 7a8 8 0 0 0 14-3"/>,
 play:<path d="m8 4 13 8-13 8z"/>,
 pause:<path d="M9 4v16M15 4v16"/>,
 more:<><circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="19" r="1.3" fill="currentColor"/></>
};
export function UiIcon({name}:{name:IconName}){return <svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>;}
export function SearchField({value,onChange,placeholder='ابحث بالاسم',count}:{value:string;onChange:(v:string)=>void;placeholder?:string;count?:number}){
 const root=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),[focused,setFocused]=useState(false);
 const hasValue=!!value;
 useEffect(()=>{if(focused&&root.current)return bindSearchFieldMotion(root.current,'focus');},[focused]);
 useEffect(()=>{if(hasValue&&root.current)return bindSearchFieldMotion(root.current,'clear');},[hasValue]);
 return <div ref={root} className="smart-search" data-m32-search="" data-search-state={value.trim()?'filled':'empty'}><div className="search-shell" onFocus={()=>setFocused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}><span data-m32-search-icon="" aria-hidden="true"><UiIcon name="search"/></span><input ref={input} type="search" inputMode="search" dir="rtl" maxLength={120} aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)} autoComplete="off"/>{value&&<button type="button" className="search-clear" data-m32-clear="" aria-label="مسح البحث" title="مسح البحث" onClick={()=>{onChange('');input.current?.focus({preventScroll:true});}}><UiIcon name="close"/></button>}</div>{count!==undefined&&<small className="search-count" aria-live="polite">{value.trim()?'نتائج البحث: ':'العدد: '}{count.toLocaleString('ar-SA')}</small>}</div>;
}
