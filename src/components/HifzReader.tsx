import {useEffect,useId,useRef,useState} from 'react';
import surahs from '../surahs.json';
import pages from '../quran-pages.json';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m71-tajweed-guide.css';
import {HifzMarkActions,type MarkFeedback} from './HifzMarkActions';
import {MushafPage} from './MushafPage';
import {MushafDisclosure} from './MushafDisclosure';
import {UiIcon} from './Ui';
import {initialHifzRange,validHifzRange} from '../lib/hifz-range';
import {useHifzMotion} from './useHifzMotion';
import {HifzStage} from './HifzStage';
import {HifzRangeSummary} from './HifzRangeSummary';
import {ReciterSelect} from './ReciterSelect';
import {RecitationPlayButton} from './RecitationPlayButton';
import {HifzAudioStatus} from './HifzAudioStatus';
import {HifzRepeatProgress} from './HifzRepeatProgress';
import {HifzAyahPosition} from './HifzAyahPosition';
import {AyahVisibilityButton,HiddenAyahPlaceholder} from './AyahVisibility';
import {nextAudioPhase,currentAudioSource,type AudioPhase,type AudioSignal} from '../lib/hifz-audio-state';
import {motionAllowed,preloadGSAP} from '../lib/ui-motion';
import {nextHifzAudio,validHifzRepeat,boundedHifzRepeat,MIN_HIFZ_REPEAT,MAX_HIFZ_REPEAT,HIFZ_REPEAT_PRESETS,type ListeningMode} from '../lib/hifz-listening';
type Verse={number:number;numberInSurah:number;text:string};
type Mark='memorized'|'review'|'none';
const fmt=(n:number)=>n.toLocaleString('ar-SA');
const rules:Record<string,{name:string;description:string;color:string}>={
 g:{name:'الغنة',description:'صوت من الخيشوم بمقدار حركتين في مواضع الغنة المشددة.',color:'orange'},
 a:{name:'الإدغام بغنة',description:'إدخال النون الساكنة أو التنوين في الحرف التالي مع الغنة.',color:'green'},
 u:{name:'الإدغام بغير غنة',description:'إدغام النون الساكنة أو التنوين في اللام أو الراء.',color:'olive'},
 f:{name:'الإخفاء الحقيقي',description:'النطق بالنون الساكنة أو التنوين بين الإظهار والإدغام مع الغنة.',color:'purple'},
 q:{name:'القلقلة',description:'اضطراب صوت الحرف الساكن من حروف قطب جد دون إضافة حركة.',color:'red'},
 i:{name:'الإقلاب',description:'قلب النون الساكنة أو التنوين ميمًا مخفاة عند الباء مع الغنة.',color:'cyan'},
 n:{name:'المد الطبيعي',description:'مد بمقدار حركتين.',color:'blue'},
 p:{name:'المد الجائز بحسب موضعه',description:'قد يختلف المقدار بحسب نوع المد والوصل والوقف.',color:'blue'},
 m:{name:'المد اللازم',description:'مد بمقدار ست حركات.',color:'navy'},
 o:{name:'المد الواجب',description:'المد المتصل عند اجتماع حرف المد والهمز في كلمة؛ يضبط الشيخ مقدار الأداء.',color:'navy'},
 h:{name:'همزة الوصل',description:'تثبت في الابتداء وتسقط في الوصل.',color:'gray'},
 s:{name:'حرف لا ينطق في هذا الموضع',description:'يراعى الرسم العثماني ووجه الأداء.',color:'gray'},
 l:{name:'اللام الشمسية',description:'تدغم اللام في الحرف الشمسي التالي.',color:'gray'},
 c:{name:'الإخفاء الشفوي',description:'إخفاء الميم الساكنة عند الباء مع الغنة.',color:'purple'},
 w:{name:'الإدغام الشفوي',description:'إدغام الميم الساكنة في الميم التالية مع الغنة.',color:'green'},
 d:{name:'إدغام المتجانسين',description:'إدغام الحرفين المتجانسين في مواضعه المروية.',color:'gray'},
 b:{name:'إدغام المتقاربين',description:'إدغام الحرفين المتقاربين في مواضعه المروية.',color:'gray'},
};
type Part={text:string;rule?:string};
const RECITERS=[
 {id:'ar.husary',name:'محمود خليل الحصري — مرتل (حفص عن عاصم)'},
 {id:'minshawi-muallim',name:'محمد صديق المنشاوي — المصحف المعلم (حفص عن عاصم)'},
] as const;
function hifzAudioUrl(reciter:string,surah:number,ayah:number,global:number){
 if(!Number.isInteger(surah)||surah<1||surah>114||!Number.isInteger(ayah)||ayah<1||ayah>286||!Number.isInteger(global)||global<1||global>6236)return null;
 if(reciter==='ar.husary')return 'https://cdn.islamic.network/quran/audio/64/ar.husary/'+global+'.mp3';
 if(reciter==='minshawi-muallim')return 'https://everyayah.com/data/Minshawy_Teacher_128kbps/'+String(surah).padStart(3,'0')+String(ayah).padStart(3,'0')+'.mp3';
 return null;
}
function verifiedAnnotations(data:unknown,surah:number,counts:readonly number[]):Record<number,string>{
 if(!Number.isInteger(surah)||surah<1||surah>counts.length||!data||typeof data!=='object')return {};
 const d=data as {number?:unknown;ayahs?:unknown;edition?:{identifier?:string}};
 if(d.number!==surah||d.edition?.identifier!=='quran-tajweed'||!Array.isArray(d.ayahs)||d.ayahs.length!==counts[surah-1])return {};
 const offset=counts.slice(0,surah-1).reduce((sum,n)=>sum+n,0);
 if(!d.ayahs.every((v,i)=>v&&v.numberInSurah===i+1&&v.number===offset+i+1&&typeof v.text==='string'))return {};
 return Object.fromEntries(d.ayahs.map(v=>[v.numberInSurah,v.text]));
}
// Decode only documented provider tags. Never insert HTML or alter canonical text.
export function parseTajweed(markup:string,canonical:string):Part[]|null{
 const parts:Part[]=[];const re=/\[([a-z])(?::\d+)?\[([^\[\]]+)\]/g;let end=0;
 for(const m of markup.matchAll(re)){const at=m.index!;if(at>end)parts.push({text:markup.slice(end,at)});parts.push({text:m[2],rule:m[1]});end=at+m[0].length;}
 if(end<markup.length)parts.push({text:markup.slice(end)});
 if(parts.some(p=>/[\[\]]/.test(p.text)||(p.rule!==undefined&&!Object.hasOwn(rules,p.rule)))||parts.map(p=>p.text).join('')!==canonical)return null;
 return parts;
}
export function HifzReader({initialSurah=1,initialAyah=1,onMark,onDemoMark,demo=false}:{initialSurah?:number;initialAyah?:number;onMark?:(s:number,a:number,state:Mark)=>Promise<void>;onDemoMark?:(s:number,a:number,state:Mark)=>Promise<void>;demo?:boolean}){
 const ayahTextId=useId();
 const initial=initialHifzRange(initialSurah,initialAyah,surahs.map(s=>s.count));
 const [surah,setSurah]=useState(initial.surah),[from,setFrom]=useState(initial.from),[to,setTo]=useState(initial.to),[verse,setVerse]=useState(initial.from),[started,setStarted]=useState(false),[kind,setKind]=useState<ListeningMode>('single'),[repeat,setRepeat]=useState(3),[completedRepeats,setCompletedRepeats]=useState(0),[reciter,setReciter]=useState('ar.husary'),[verses,setVerses]=useState<Verse[]>([]),[loadedSurah,setLoadedSurah]=useState<number|null>(null),[loadRetry,setLoadRetry]=useState(0),[annotations,setAnnotations]=useState<Record<number,string>>({}),[showRules,setShowRules]=useState(true),[hidden,setHidden]=useState(false),[mushaf,setMushaf]=useState(false),[playing,setPlaying]=useState(false),[starting,setStarting]=useState(false),[listeningNotice,setListeningNotice]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false),[notice,setNotice]=useState('');
 const [markFeedback,setMarkFeedback]=useState<MarkFeedback|null>(null);
 const root=useRef<HTMLElement|null>(null);useHifzMotion(root,started,kind,repeat);
 const audio=useRef<HTMLAudioElement|null>(null),run=useRef(0),activeRun=useRef<number|null>(null),remaining=useRef(0),index=useRef(initial.from),busy=useRef(false),live=useRef(true);
 const [audioPhase,setPhase]=useState<AudioPhase>('idle'),phaseRef=useRef<AudioPhase>('idle'),expectedSource=useRef<string|null>(null);
 function setAudioPhase(phase:AudioPhase){phaseRef.current=phase;setPhase(phase);}
 function syncAudio(a:HTMLAudioElement,signal:AudioSignal,token=run.current){
  const active=live.current&&a===audio.current&&activeRun.current===token&&run.current===token;
  const next=nextAudioPhase(signal,a,phaseRef.current,active,expectedSource.current);if(next&&next!==phaseRef.current)setAudioPhase(next);
 }
 const max=surahs[surah-1].count,ready=loadedSurah===surah&&verses.length===max,rangeValid=validHifzRange(from,to,max),current=ready?verses[verse-1]:undefined;
 const parts=current&&annotations[verse]?parseTajweed(annotations[verse],current.text):null;
 const selectedReciter=RECITERS.find(r=>r.id===reciter)??RECITERS[0];
 function stop(){run.current++;activeRun.current=null;expectedSource.current=null;setAudioPhase('idle');audio.current?.pause();setStarting(false);setPlaying(false);setCompletedRepeats(0);setListeningNotice('');}
 function chooseRepeat(n:number){if(!validHifzRepeat(n))return;stop();setRepeat(n);}
 useEffect(()=>{live.current=true;const player=audio.current;return()=>{live.current=false;run.current++;activeRun.current=null;player?.pause();};},[]);
 useEffect(()=>{let valid=true;const controller=new AbortController();setLoadedSurah(null);setVerses([]);setAnnotations({});setError('');fetch('/assets/surah-'+surah+'.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(valid&&d.number===surah&&Array.isArray(d.ayahs)&&d.ayahs.length===max&&d.ayahs.every((v:Verse,i:number)=>v.numberInSurah===i+1&&v.number===surahs.slice(0,surah-1).reduce((sum,s)=>sum+s.count,0)+i+1&&typeof v.text==='string'&&v.text.length>0)){setVerses(d.ayahs);setLoadedSurah(surah);}else if(valid)setError('تعذر التحقق من السورة.');}).catch(()=>{if(valid)setError('تعذر تحميل السورة.');});
 fetch('https://api.alquran.cloud/v1/surah/'+surah+'/quran-tajweed',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(r=>{if(valid)setAnnotations(verifiedAnnotations(r.data,surah,surahs.map(s=>s.count)));}).catch(()=>{});
 return()=>{valid=false;controller.abort();};},[surah,max,loadRetry]);
 function chooseSurah(n:number){if(!Number.isInteger(n)||!surahs[n-1]||n===surah)return;stop();setLoadedSurah(null);setStarted(false);setSurah(n);setFrom(1);setTo(surahs[n-1].count);setVerse(1);index.current=1;setHidden(false);setNotice('');}
 function move(n:number){if(!validHifzRange(n,n,max)||n<from||n>to)return;stop();setVerse(n);index.current=n;setHidden(false);setNotice('');}
 async function playAt(n:number,token:number){
  const a=audio.current,v=verses[n-1];if(!a||!v||!ready||n<from||n>to||token!==run.current||activeRun.current!==token)return;
  const url=hifzAudioUrl(reciter,surah,n,v.number);if(!url){stop();setAudioPhase('error');setError('مصدر التلاوة غير متاح لهذه الآية.');return;}
  index.current=n;setVerse(n);expectedSource.current=url;setAudioPhase('loading');setStarting(true);setPlaying(false);a.src=url;
  try{await a.play();if(token===run.current&&live.current&&activeRun.current===token){setStarting(false);setPlaying(true);}syncAudio(a,'resolved',token);}catch{if(token===run.current&&live.current&&activeRun.current===token){stop();setAudioPhase('error');setError('تعذر تشغيل التلاوة. تحقق من الاتصال أو اختر قارئًا آخر.');}}
 }
 function play(){if(activeRun.current!==null){stop();return;}if(!current||!ready||!rangeValid||!validHifzRepeat(repeat))return;setError('');setListeningNotice('');setCompletedRepeats(0);remaining.current=repeat;const token=++run.current;activeRun.current=token;void playAt(verse,token);}
 function ended(){
  const a=audio.current,token=activeRun.current;if(!a||token===null||token!==run.current||!live.current||!a.ended||!currentAudioSource(a,expectedSource.current))return;
  const next=nextHifzAudio(kind,index.current,to,remaining.current,repeat);
  if(next.action==='repeat'){remaining.current=next.remaining;setCompletedRepeats(repeat-next.remaining);a.currentTime=0;setAudioPhase('loading');setStarting(true);setPlaying(false);void a.play().then(()=>{if(token===run.current&&live.current&&activeRun.current===token){setStarting(false);setPlaying(true);}syncAudio(a,'resolved',token);}).catch(()=>{if(token===run.current&&live.current&&activeRun.current===token){stop();setAudioPhase('error');setError('تعذر تكرار التلاوة.');}});return;}
  if(next.action==='advance'){remaining.current=next.remaining;setCompletedRepeats(0);void playAt(next.ayah,token);return;}
  activeRun.current=null;run.current++;expectedSource.current=null;setAudioPhase('completed');setStarting(false);setPlaying(false);setCompletedRepeats(repeat);setListeningNotice(kind==='sequence'?'اكتمل الاستماع إلى النطاق المحدد.':'اكتمل الاستماع إلى الآية الحالية.');
 }
 async function mark(state:Mark){if(busy.current||!current)return;const key=surah+':'+verse;busy.current=true;setSaving(true);setNotice('');setMarkFeedback({key,action:state,phase:'pending'});try{const writer=demo?onDemoMark:onMark;if(!writer)throw Error('No progress writer');await writer(surah,verse,state);if(live.current){setMarkFeedback({key,action:state,phase:'success'});setNotice(demo?'تمت المحاكاة فقط — لم يحفظ أي سجل.':'تم حفظ تقدم الآية.');}}catch{if(live.current){setMarkFeedback({key,action:state,phase:'error'});setNotice('تعذر حفظ التقدم.');}}finally{busy.current=false;if(live.current)setSaving(false);}}
 const options=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=><option key={a+i} value={a+i}>{fmt(a+i)}</option>);
 return <section ref={root} className="hifz-study" data-m61-interface="" data-hifz-mode={demo?'demo':'account'}><div className="dashboard-heading"><h1>الحفظ والتجويد</h1>{started&&<button type="button" className="plain" onClick={()=>{stop();setStarted(false);}}>تعديل خطة الحفظ</button>}</div><HifzStage started={started} demo={demo}/>{!started?<form className="staff-form" onSubmit={e=>{e.preventDefault();if(ready&&rangeValid){move(from);setStarted(true);}}}><h2>اختر مقدار الحفظ</h2><div className="hifz-range-card" data-m62-range="" role="group" aria-label="اختيار السورة ونطاق الآيات"><label>السورة<select aria-label="السورة" value={surah} onChange={e=>chooseSurah(Number(e.target.value))}>{surahs.map(s=><option key={s.number} value={s.number}>{s.name}</option>)}</select></label><div className="hifz-range"><label>من آية<select aria-label="من آية" value={from} onChange={e=>{const n=Number(e.target.value);if(!validHifzRange(n,n,max))return;setFrom(n);setTo(t=>Math.max(n,t));}}>{options(1,max)}</select></label><label>إلى آية<select aria-label="إلى آية" value={to} onChange={e=>{const n=Number(e.target.value);if(validHifzRange(from,n,max))setTo(n);}}>{options(from,max)}</select></label></div><HifzRangeSummary surah={surah} from={from} to={to} max={max}/><div className="actions hifz-range-shortcuts"><button type="button" className="plain" aria-pressed={rangeValid&&from===to} onClick={()=>setTo(from)}>آية واحدة</button><button type="button" className="plain" aria-pressed={rangeValid&&from===1&&to===max} onClick={()=>{setFrom(1);setTo(max);}}>السورة كاملة</button></div>{!ready&&<small role="status">{error?'تعذر تحميل السورة المحددة.':'جارٍ تحميل السورة المحددة…'}</small>}{!ready&&error&&<button type="button" className="plain" onClick={()=>setLoadRetry(n=>n+1)}><UiIcon name="refresh"/>إعادة تحميل السورة</button>}</div><fieldset className="hifz-listening-mode"><legend>طريقة الاستماع</legend><div className="hifz-listening-options">{([{value:'single',title:'آية آية',description:'استمع إلى الآية الحالية ثم انتقل بنفسك.',icon:'book'},{value:'sequence',title:'استماع متتابع',description:'تنتقل التلاوة تلقائيًا إلى نهاية النطاق.',icon:'play'}] as const).map(option=><label className={'hifz-listening-option'+(kind===option.value?' selected':'')} key={option.value}><input type="radio" name="hifz-listening-mode" aria-label={option.title} checked={kind===option.value} onChange={()=>{stop();setKind(option.value);}}/><UiIcon name={option.icon}/><span><b>{option.title}</b><small>{option.description}</small></span></label>)}</div></fieldset><ReciterSelect value={reciter} options={RECITERS} onChange={id=>{stop();setError('');setReciter(id);}}/><fieldset className="hifz-repeat-card" data-m66-repeat-setup=""><legend>تكرار كل آية</legend><div className="hifz-repeat-stepper"><button type="button" className="plain" aria-label="تقليل عدد مرات التكرار" disabled={repeat<=MIN_HIFZ_REPEAT} onClick={()=>chooseRepeat(boundedHifzRepeat(repeat-1))}>−</button><div className="hifz-repeat-value" role="status"><strong dir="ltr" data-repeat-value={repeat}>{repeat}</strong><small>مرة لكل آية</small></div><button type="button" className="plain" aria-label="زيادة عدد مرات التكرار" disabled={repeat>=MAX_HIFZ_REPEAT} onClick={()=>chooseRepeat(boundedHifzRepeat(repeat+1))}>+</button></div><div className="hifz-repeat-presets" role="group" aria-label="اختصارات التكرار">{HIFZ_REPEAT_PRESETS.map(n=><button type="button" className={'plain'+(repeat===n?' selected':'')} aria-pressed={repeat===n} aria-label={'تكرار '+n+' مرات'} key={n} onClick={()=>chooseRepeat(n)}>{n}</button>)}</div><small className="muted">من 1 إلى 20 مرة لكل آية، في الاستماع آية آية أو الاستماع المتتابع.</small></fieldset><button className="primary" disabled={!ready||!rangeValid}><UiIcon name="book"/>ابدأ الحفظ ({fmt(to-from+1)} آية)</button></form>:<><div className="stats"><HifzAyahPosition surah={surah} verse={verse} from={from} to={to} max={max}/><article><small>النطاق</small><strong>{fmt(from)} – {fmt(to)}</strong></article></div><section className="reader"><p>{surahs[surah-1].name} · الآية {fmt(verse)}</p><div id={ayahTextId} className="quran-text" data-m68-text={hidden?'hidden':'visible'}>{!current?'جارٍ تحميل الآية…':hidden?<HiddenAyahPlaceholder/>:showRules&&parts?parts.map((p,i)=>p.rule?<span key={i} className={'tajweed-'+rules[p.rule].color} title={rules[p.rule].name}>{p.text}</span>:<span key={i}>{p.text}</span>):current.text}</div>{showRules&&!parts&&!hidden&&<small>تعذر التحقق من تطابق بيانات التجويد لهذه الآية؛ يعرض النص الأصلي دون تلوين.</small>}<div className="actions" data-m67-navigation=""><button className="plain" disabled={verse<=from} onClick={()=>move(verse-1)}>السابقة</button><AyahVisibilityButton hidden={hidden} controls={ayahTextId} onToggle={()=>setHidden(v=>!v)}/><button className="plain" disabled={verse>=to} onClick={()=>move(verse+1)}>التالية</button></div><div className="actions"><RecitationPlayButton playing={playing} starting={starting} disabled={!current} onClick={play}/><button className="plain" onClick={()=>{stop();setVerse(from);index.current=from;}}>إعادة النطاق من البداية</button></div><HifzAudioStatus phase={audioPhase}/><p className="muted">{selectedReciter.name} · {fmt(repeat)} مرات لكل آية · {kind==='single'?'آية آية':'استماع متتابع'}</p><HifzRepeatProgress completed={completedRepeats} repeat={repeat} verseKey={surah+':'+verse}/>{listeningNotice&&<p className="hifz-listening-status" role="status">{listeningNotice}</p>}<HifzMarkActions verseKey={surah+':'+verse} saving={saving} disabled={!current} feedback={markFeedback} notice={notice} demo={demo} onMark={state=>void mark(state)}/></section><MushafDisclosure checked={mushaf} hidden={hidden} onChange={setMushaf}/>{mushaf&&!hidden&&<MushafPage key={pages[surah-1][verse-1]||1} page={pages[surah-1][verse-1]||1}/>}<label className="staff-check"><input type="checkbox" checked={showRules} onChange={e=>setShowRules(e.target.checked)}/> ألوان التجويد</label><TajweedGuide parts={parts} showRules={showRules} hidden={hidden}/></>}{error&&<p role="alert">{error}</p>}<audio ref={audio} onEnded={ended} onPlaying={e=>syncAudio(e.currentTarget,'playing')} onWaiting={e=>syncAudio(e.currentTarget,'waiting')} onStalled={e=>syncAudio(e.currentTarget,'stalled')} onPause={e=>syncAudio(e.currentTarget,'pause')} onError={e=>{if(live.current&&activeRun.current!==null&&e.currentTarget.error&&currentAudioSource(e.currentTarget,expectedSource.current)){stop();setAudioPhase('error');setError('تعذر تحميل التلاوة.');}}}/><p className="muted">التلاوة والتلوين: <a href="https://alquran.cloud/terms-and-conditions" target="_blank" rel="noreferrer">Al Quran Cloud / Islamic Network</a>، ، وتلاوة المنشاوي التعليمية عبر <a href="https://everyayah.com/" target="_blank" rel="noopener noreferrer">EveryAyah</a>، وتبقى حقوق التسجيلات لأصحابها.</p></section>;
}

function TajweedGuide({parts,showRules,hidden}:{parts:Part[]|null;showRules:boolean;hidden:boolean}){
 const [open,setOpen]=useState(false);
 const guide=useRef<HTMLDetailsElement|null>(null);
 const cue=useRef<HTMLSpanElement>(null),previousOpen=useRef(false);
 useEffect(()=>{const changed=previousOpen.current!==open;previousOpen.current=open;if(changed&&cue.current)return bindSelectionMotion(cue.current,'count');},[open]);
 const ids=showRules&&!hidden&&parts?Array.from(new Set(parts.flatMap(p=>p.rule&&Object.hasOwn(rules,p.rule)?[p.rule]:[]))):[];
 useEffect(()=>{
  const el=guide.current;if(!open||!el||!motionAllowed())return;
  let cancelled=false,stop:(()=>void)|undefined;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const cleanup=()=>{cancelled=true;stop?.();};
  const reduce=()=>{if(media.matches)cleanup();};media.addEventListener('change',reduce);
  void preloadGSAP().then(g=>{if(!g||cancelled||!el.isConnected||!el.open||!motionAllowed())return;
   const nodes=Array.from(el.querySelectorAll<HTMLElement>('.hifz-tajweed-rule')).filter(n=>{const r=n.getBoundingClientRect();return r.bottom>0&&r.top<window.innerHeight;}).slice(0,4);
   if(!nodes.length)return;
   const ctx=g.context(()=>{g.fromTo(nodes,{y:6,opacity:.75},{y:0,opacity:1,duration:.32,stagger:.045,ease:'power2.out',overwrite:'auto'});},el);stop=()=>ctx.revert();
  }).catch(()=>{});
  return()=>{media.removeEventListener('change',reduce);cleanup();};
 },[open]);
 return <details ref={guide} className="staff-form hifz-tajweed-guide" data-m71-guide="" onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary><span>دليل ألوان التجويد</span><span className="m71-guide-meta"><small>{Object.keys(rules).length} حكمًا</small><span ref={cue} data-m71-cue="" aria-hidden="true"><span className="m71-chevron">⌄</span></span></span></summary>
  <p className="muted">الألوان وسائل تعليمية؛ اسم الحكم وشرحه متاحان أيضًا دون الاعتماد على اللون.</p>
  {showRules&&!hidden&&parts?<section aria-label="أحكام الآية الحالية" data-m71-current=""><b>الأحكام المميزة في الآية الحالية</b>{ids.length?<ul className="hifz-tajweed-current">{ids.map(id=><li key={id}><span className={'tajweed-'+rules[id].color}>●</span> {rules[id].name}</li>)}</ul>:<p className="muted">لا توجد علامات ملونة في بيانات هذه الآية.</p>}</section>:<p className="muted">{hidden?'أُخفيت أحكام الآية مع النص للتسميع.':!showRules?'فعّل ألوان التجويد لإظهار أحكام الآية الحالية.':'لم تتوفر علامات موثقة للآية الحالية؛ يبقى النص القرآني كما هو.'}</p>}
  <ul className="hifz-tajweed-grid" aria-label="شرح جميع ألوان التجويد">{Object.entries(rules).map(([id,r])=><li key={id} className="hifz-tajweed-rule" data-m71-rule={id}><span aria-hidden="true" className={'hifz-tajweed-swatch tajweed-'+r.color}/><div><b>{r.name}</b><small>{r.description}</small></div></li>)}</ul>
  <small>الأحكام للمساعدة في التعلم، ويضبط الأداء مع الشيخ.</small>
 </details>;
}
