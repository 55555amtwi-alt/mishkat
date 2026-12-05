import {useEffect,useRef} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import type {SiteLayout} from '../lib/site-layouts';
import '../m90-layout-selection.css';
export function layoutSelectionState(selected:SiteLayout,saved:SiteLayout|undefined){return saved===undefined?'unknown':selected===saved?'saved':'draft';}
export function LayoutMotionPreview({id,selected}:{id:SiteLayout;selected:boolean}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(selected);
 useEffect(()=>{const changed=!previous.current&&selected;previous.current=selected;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[selected]);
 return <span ref={cue} className={'layout-preview layout-'+id+' m90-layout-cue'} data-m90-selected={selected?'yes':'no'} aria-hidden="true"><i/><span><b/><b/><b/><b/></span><i/></span>;
}
export function LayoutSelectionStatus({selected,saved,all=false}:{selected:SiteLayout;saved:SiteLayout|undefined;all?:boolean}){
 const state=layoutSelectionState(selected,saved);
 return <small className="m90-layout-status" data-m90-state={state} role="status">{state==='draft'?'معاينة فقط — لم يُحفظ الشكل بعد':state==='saved'?(all?'مطابق للشكل الافتراضي العام؛ قد توجد تخصيصات للجهات':'مطابق للشكل المحفوظ للجهة'):'لم يُحدد الشكل المحفوظ'}</small>;
}
