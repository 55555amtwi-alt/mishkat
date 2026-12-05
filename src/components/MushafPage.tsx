import {useEffect,useRef,useState} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m69-mushaf-open.css';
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
export function MushafPage({page}:{page:number}){return <PageView key={page} page={page}/>;}
