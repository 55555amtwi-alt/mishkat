
import {useEffect,useMemo,useRef,useState} from 'react';
import surahs from '../surahs.json';
import {MushafPage} from './MushafPage';
import {UiIcon,SearchField} from './Ui';
import {pageForVerse,verseInRange,normalizeQuranSearch,type QuranVerse,type QuranRange} from '../lib/recitation-measure';
import {normalizeDigits} from '../lib/normalize';
import './recitation-mushaf.css';
type TextVerse=QuranVerse&{text:string};
let corpus:Promise<TextVerse[]>|undefined;
function loadQuran(){
 if(!corpus)corpus=fetch('/assets/quran-search.json').then(async r=>{
 if(!r.ok)throw Error('Quran asset unavailable');const data=await r.json();
 if(!Array.isArray(data)||data.length!==6236)throw Error('Invalid Quran asset');
 let i=0;for(const s of surahs)for(let a=1;a<=s.count;a++){const v=data[i++];if(v?.surah!==s.number||v.ayah!==a||typeof v.text!=='string'||!v.text.trim())throw Error('Invalid Quran verse');}
 return data as TextVerse[];
 }).catch(e=>{corpus=undefined;throw e;});
 return corpus;
}
export function verseLabel(v:QuranVerse){return 'سورة '+surahs[v.surah-1].name+' · آية '+v.ayah;}
export function RecitationMushaf({selection,initialPage,limit,onChoose}:{selection:QuranRange|null;initialPage:number;limit?:{min:number;max:number};onChoose:(v:QuranVerse,end:'from'|'to')=>void}){
 const [page,setPage]=useState(initialPage),[query,setQuery]=useState(''),[text,setText]=useState<TextVerse[]|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[focused,setFocused]=useState<QuranVerse|null>(null),[more,setMore]=useState(20);
 useEffect(()=>{let active=true;setFailed(false);loadQuran().then(v=>{if(active)setText(v);}).catch(()=>{if(active)setFailed(true);});return()=>{active=false;};},[retry]);
 useEffect(()=>{setPage(initialPage);},[initialPage]);
 const focusedElement=useRef<HTMLElement|null>(null);
 useEffect(()=>{if(focused&&focusedElement.current)focusedElement.current.scrollIntoView({block:'nearest',behavior:'auto'});},[focused,page,text]);
 const indexed=useMemo(()=>text?.map(v=>({v,normalized:normalizeQuranSearch(v.text),expanded:normalizeQuranSearch(v.text,true),page:pageForVerse(v)}))??[],[text]);
 const numeric=normalizeDigits(query),isPage=/^\d+$/.test(numeric),needle=normalizeQuranSearch(query);
 const results=useMemo(()=>!isPage&&needle.length>=2?indexed.filter(x=>(x.normalized.includes(needle)||x.expanded.includes(needle))):[],[indexed,needle,isPage]);
 const visible=indexed.filter(x=>x.page===page);
 function go(p:number){if(Number.isInteger(p)&&p>=1&&p<=604){setPage(p);setFocused(null);}}
 function focus(v:QuranVerse){setFocused(v);setPage(pageForVerse(v));}
 function allowed(v:QuranVerse){return !limit||(v.surah>=limit.min&&v.surah<=limit.max);}
 const choice=(v:QuranVerse,end:'from'|'to')=>{if(allowed(v)){focus(v);onChoose(v,end);}};
 const hit=(v:QuranVerse)=>focused?.surah===v.surah&&focused.ayah===v.ayah;
 return <section className="recitation-mushaf" aria-label="مصحف الرصد والبحث"><div className="recitation-mushaf-head"><div><b><UiIcon name="book"/> المصحف والبحث عن الآيات</b><small>ابحث برقم صفحة أو بكلمات من القرآن، ثم اختر بداية الرصد أو نهايته.</small></div><span className="status-pill">٦٠٤ صفحات</span></div>
 <SearchField value={query} onChange={v=>{setQuery(v);setMore(20);setFocused(null);const n=normalizeDigits(v);if(/^\d+$/.test(n))go(Number(n));}} placeholder="مثال: ٥٦١ أو تبارك الذي بيده الملك"/>
 {isPage&&!(Number(numeric)>=1&&Number(numeric)<=604)&&<small role="alert">أدخل رقم صفحة من ١ إلى ٦٠٤.</small>}
 {!isPage&&needle.length>=2&&<div className="recitation-search-results" aria-live="polite"><b>{failed?'تعذر تحميل نص المصحف':!text?'جارٍ تحميل نص المصحف…':'نتائج البحث: '+results.length}</b>{results.slice(0,more).map(({v,page:p})=><button type="button" key={v.surah+':'+v.ayah} className={'recitation-search-result '+(hit(v)?'selected':'')} onClick={()=>focus(v)}><small>{verseLabel(v)} · صفحة {p}</small><mark>{v.text}</mark></button>)}{text&&!results.length&&<small>لا توجد آية مطابقة. جرّب كلمات أقل.</small>}{results.length>more&&<button type="button" className="plain" onClick={()=>setMore(n=>n+20)}>عرض نتائج أخرى</button>}</div>}
 <div className="recitation-page-nav"><button type="button" className="plain" disabled={page===1} onClick={()=>go(page-1)}>الصفحة السابقة</button><label>الصفحة<select aria-label="صفحة المصحف" value={page} onChange={e=>go(Number(e.target.value))}>{Array.from({length:604},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label><button type="button" className="plain" disabled={page===604} onClick={()=>go(page+1)}>الصفحة التالية</button></div>
 {selection&&<div className="actions"><button type="button" className="plain" onClick={()=>go(pageForVerse(selection.from))}>صفحة بداية الرصد ({pageForVerse(selection.from)})</button><button type="button" className="plain" onClick={()=>go(pageForVerse(selection.to))}>صفحة نهاية الرصد ({pageForVerse(selection.to)})</button></div>}<div className="recitation-mushaf-grid"><div className={isPage&&Number(numeric)===page?'recitation-page-hit':''}><MushafPage key={page} page={page}/></div><div className="recitation-page-verses"><div className="recitation-mushaf-head"><b>آيات الصفحة {page}</b><small>الأصفر: البحث · الأخضر: نطاق الرصد</small></div>{failed?<p role="alert">تعذر تحميل النص. <button type="button" className="plain" onClick={()=>setRetry(n=>n+1)}>إعادة المحاولة</button></p>:!text?<p>جارٍ تحميل الآيات…</p>:visible.map(({v,normalized,expanded})=>{const matched=hit(v)||(!isPage&&needle.length>=2&&(normalized.includes(needle)||expanded.includes(needle))),selected=!!selection&&verseInRange(v,selection);return <article ref={hit(v)?focusedElement:undefined} key={v.surah+':'+v.ayah} className={'recitation-verse '+(selected?'in-range ':'')+(matched?'search-hit':'')}><small>{verseLabel(v)}</small><p dir="rtl">{matched?<mark>{v.text}</mark>:v.text}</p><div className="actions"><button type="button" className="plain" disabled={!allowed(v)} onClick={()=>choice(v,'from')}>من هذه الآية</button><button type="button" className="plain" disabled={!allowed(v)} onClick={()=>choice(v,'to')}>إلى هذه الآية</button></div></article>})}</div></div>
 </section>;
}
