import {useEffect,useRef,useState} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m69-mushaf-open.css';
import '../m70-mushaf-navigation.css';
const source='https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/';
type PageState='loading'|'ready'|'error';

export function mushafImageState(image:Pick<HTMLImageElement,'complete'|'naturalWidth'>):PageState{
 return !image.complete?'loading':image.naturalWidth>0?'ready':'error';
}
function PageAttempt({url,page,onRetry}:{url:string;page:number;onRetry:()=>void}){
 const [state,setState]=useState<PageState>('loading');
 const image=useRef<HTMLImageElement>(null),cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(image.current)setState(mushafImageState(image.current));},[]);
 useEffect(()=>{if(state==='ready'&&cue.current)return bindSelectionMotion(cue.current,'check');},[state]);
 return <div className="m69-page-content" data-m69-page-state={state} aria-busy={state==='loading'}>
  <div className="m69-page-status" role="status"><span ref={cue} data-m69-page-cue="" aria-hidden="true"><UiIcon name={state==='ready'?'check':state==='error'?'alert':'refresh'}/></span>{state==='ready'?'صفحة المصحف جاهزة':state==='error'?'تعذر تحميل الصفحة.':'جارٍ تحميل صفحة المصحف…'}</div>
  {state!=='error'?<img ref={image} loading="lazy" referrerPolicy="no-referrer" src={url} alt={'صفحة المصحف رقم '+page} onLoad={e=>setState(mushafImageState(e.currentTarget))} onError={()=>setState('error')}/>:<div className="m69-page-recovery"><button type="button" className="plain" onClick={onRetry}><UiIcon name="refresh"/>إعادة تحميل الصفحة</button><a href={url} target="_blank" rel="noreferrer">فتح الصورة</a></div>}
 </div>;
}
function PageView({page}:{page:number}){
 const [attempt,setAttempt]=useState(0);
 const url=source+String(page).padStart(3,'0')+'.svg';
 return <figure className="mushaf-page" data-m69-page={page}><figcaption>صفحة {page} · مصحف المدينة النبوية، رواية حفص عن عاصم</figcaption><PageAttempt key={attempt} url={url} page={page} onRetry={()=>setAttempt(n=>n+1)}/><small>طبعة مجمع الملك فهد لطباعة المصحف الشريف — الصور المتجهية من Quranpedia / Quran.ws.</small><a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noreferrer">المصدر الرسمي للطبعة</a></figure>;
}

// Browse independently from the current ayah, without modifying its audio or marks.
export const MUSHAF_PAGE_COUNT=604;
export function validMushafPage(page:number){return Number.isInteger(page)&&page>=1&&page<=MUSHAF_PAGE_COUNT;}
export function stepMushafPage(page:number,direction:-1|1){
 if(!validMushafPage(page)||(direction!==-1&&direction!==1))return page;
 return Math.max(1,Math.min(MUSHAF_PAGE_COUNT,page+direction));
}
export function MushafNavigation({page,anchor,onStep,onReturn}:{page:number;anchor:number;onStep:(direction:-1|1)=>void;onReturn:()=>void}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(page);
 useEffect(()=>{const changed=previous.current!==page;previous.current=page;if(changed&&cue.current)return bindSelectionMotion(cue.current,'count');},[page]);
 return <nav className="m70-navigation" aria-label="التنقل بين صفحات المصحف" data-m70-navigation="">
  <div className="m70-page-number" role="status" aria-atomic="true"><span ref={cue} data-m70-cue="" aria-hidden="true"><UiIcon name="book"/></span><b>الصفحة <span dir="ltr" data-m70-current={page}>{page} / {MUSHAF_PAGE_COUNT}</span></b></div>
  <div className="m70-page-actions"><button type="button" className="plain" disabled={page<=1} onClick={()=>onStep(-1)}>الصفحة السابقة</button><button type="button" className="plain" disabled={page>=MUSHAF_PAGE_COUNT} onClick={()=>onStep(1)}>الصفحة التالية</button></div>
  <small>صفحة الآية الحالية: {anchor}. تصفح الصفحات لا يغيّر الآية أو التلاوة.</small>
  <button type="button" className="plain" disabled={page===anchor} onClick={onReturn}>العودة إلى صفحة الآية</button>
 </nav>;
}
function MushafBrowser({anchor}:{anchor:number}){
 const [page,setPage]=useState(anchor);
 return <div className="m70-mushaf-browser" data-m70-anchor={anchor}><MushafNavigation page={page} anchor={anchor} onStep={direction=>setPage(p=>stepMushafPage(p,direction))} onReturn={()=>setPage(anchor)}/><PageView key={page} page={page}/></div>;
}
export function MushafPage({page}:{page:number}){
 return validMushafPage(page)?<MushafBrowser key={page} anchor={page}/>:<p role="status">رقم صفحة المصحف غير صالح.</p>;
}

