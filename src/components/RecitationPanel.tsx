import {DraftFeedback,DraftRestoreSurface} from './DraftFeedback';
import {NextAssignmentSurface} from './NextAssignmentSurface';
import {useSearchResultsMotion} from './useSearchResultsMotion';
import {RecitationSectionButton,RecitationKindButton} from './RecitationKindButton';
import {SurahSelect} from './SurahSelect';
import {RangeModeButton,AyahSelect,PageRangeInput} from './VersePageControls';
import {RecitationMetrics} from './RecitationMetrics';
import {GradeSelect} from './GradeSelect';
import {RecitationSaveButton,beginRecitationSave} from './RecitationSaveButton';
import {NextStudentCue,nextRecitationStudent} from './NextStudentCue';
import {draftKey,readDraft,writeDraft,clearDraft} from '../lib/drafts';
import {notifySuccess,notifyError} from '../lib/toasts';
import {measureRecitation,rangeForPages,pageForVerse,parseMushafPage} from '../lib/recitation-measure';
import {RecitationMushaf,verseLabel} from './RecitationMushaf';
import {normalizeDigits} from '../lib/normalize';
import {UiIcon} from './Ui';
import {useEffect,useRef,useState} from 'react';
import surahs from '../surahs.json';
import {listRecitations,listPreviousRecitations,saveRecitation} from '../lib/attendance.functions';
import {milestoneFor,rangeText,type MilestoneRange} from '../lib/milestone-ranges';
import {alphabeticalDescending} from '../lib/school';
import {useStudentSearch} from './useStudentSearch';
import {WorkloadEditor} from './WorkloadEditor';
import {StudentInfo} from './StudentInfo';
type Verse={surah:number;ayah:number};
type Kind='memorization'|'review';
const grades=['ممتاز','جيد جدًا','جيد','ضعيف'] as const;
type Grade=typeof grades[number];
type Entry=Awaited<ReturnType<typeof listRecitations>>[number];
type Previous=Awaited<ReturnType<typeof listPreviousRecitations>>[number];
function PreviousSummary({item,kind,failed=false}:{item?:Previous;kind:Kind;failed?:boolean}){return <div className="recitation-last"><b><UiIcon name="calendar"/> آخر {kind==='memorization'?'حفظ':'مراجعة'} مسجل</b>{failed?<small>تعذر تحميل التسميع السابق.</small>:item?<><small>{item.day} · {item.grade??'دون تقدير'} · {item.lines??'—'} سطرًا</small><small>من {verseLabel({surah:item.from_surah,ayah:item.from_ayah})} إلى {verseLabel({surah:item.to_surah,ayah:item.to_ayah})}</small></>:<small>لا يوجد تسميع سابق في هذه الحلقة قبل التاريخ المحدد.</small>}</div>;}

function VerseInput({title,value,onChange,range}:{title:string;value:Verse;onChange:(v:Verse)=>void;range?:MilestoneRange}){
 return <div className="staff-toolbar"><SurahSelect title={title} value={value.surah} options={range?surahs.filter(s=>s.number>=range.end&&s.number<=range.start).slice().reverse():surahs} onChange={surah=>onChange({surah,ayah:1})}/><AyahSelect title={title} value={value.ayah} options={Array.from({length:surahs[value.surah-1].count},(_,i)=>i+1)} onChange={ayah=>onChange({...value,ayah})}/></div>;
}
function EntryForm({circle,date,student,kind,entry,onSaved,range,draftScope,autoNext=false}:{autoNext?:boolean;draftScope:string[];circle:string;date:string;student:string;kind:Kind;entry?:Entry;range?:MilestoneRange;onSaved:(e:Entry)=>void}){
 const saveLock=useRef(false);
 const valid=(n:number|null|undefined)=>n!=null&&(!range||(n>=range.end&&n<=range.start));
 const [none,setNone]=useState(!!entry&&entry.from_surah==null),[from,setFrom]=useState<Verse>({surah:valid(entry?.from_surah)?entry!.from_surah!:range?.start??114,ayah:valid(entry?.from_surah)?entry?.from_ayah??1:1}),[to,setTo]=useState<Verse>({surah:valid(entry?.to_surah)?entry!.to_surah!:range?.end??114,ayah:valid(entry?.to_surah)?entry?.to_ayah??1:surahs[(range?.end??114)-1].count}),[busy,setBusy]=useState(false),[note,setNote]=useState(entry?'مسجل سابقًا':''),[grade,setGrade]=useState<Grade|''>(grades.includes(entry?.grade as Grade)?entry!.grade as Grade:'');
 const [mode,setMode]=useState<'verses'|'pages'>('verses'),[startPage,setStartPage]=useState(String(pageForVerse(from))),[endPage,setEndPage]=useState(String(pageForVerse(to))),[showMushaf,setShowMushaf]=useState(true);
 const key=draftKey(...draftScope,'recitation',circle,date,student,kind),baseline=JSON.stringify([entry?.from_surah??null,entry?.from_ayah??null,entry?.to_surah??null,entry?.to_ayah??null,entry?.grade??null,!!entry,range?.start??null,range?.end??null]);
 type Draft={none:boolean;from:Verse;to:Verse;grade:Grade|''};
 const validVerse=(v:unknown):v is Verse=>{if(!v||typeof v!=='object')return false;const a=v as Verse;return Number.isInteger(a.surah)&&a.surah>=1&&a.surah<=114&&valid(a.surah)&&Number.isInteger(a.ayah)&&a.ayah>=1&&a.ayah<=surahs[a.surah-1].count;};
 const [pending,setPending]=useState<Draft|null>(()=>readDraft(key,baseline,(v):v is Draft=>{if(!v||typeof v!=='object')return false;const d=v as Draft;return typeof d.none==='boolean'&&validVerse(d.from)&&validVerse(d.to)&&(d.grade===''||grades.includes(d.grade));}));
 function change(next:Draft){setNone(next.none);setFrom(next.from);setTo(next.to);setGrade(next.grade);setPending(null);setNote(writeDraft(key,baseline,next)?'مسودة محفوظة على هذا الجهاز، لم تُعتمد.':'تعذر حفظ المسودة محليًا.');}
 
 const pageRange=mode==='pages'?rangeForPages(parseMushafPage(startPage),parseMushafPage(endPage)):null;
 const chosen=mode==='pages'?pageRange:{from,to};
 let amount:{lines:number;pages:number}|null=null;
 if(!none&&chosen&&valid(chosen.from.surah)&&valid(chosen.to.surah)){try{amount=measureRecitation(chosen);}catch{}}
 function setPages(a:string,b:string){setStartPage(a);setEndPage(b);const r=rangeForPages(parseMushafPage(a),parseMushafPage(b));if(r&&valid(r.from.surah)&&valid(r.to.surah))change({none,from:r.from,to:r.to,grade});}
 function switchMode(next:'verses'|'pages'){if(next==='pages'){const a=pageForVerse(from),b=pageForVerse(to);setPages(String(Math.min(a,b)),String(Math.max(a,b)));}setMode(next);}
 function choose(v:Verse,end:'from'|'to'){const base=chosen??{from,to};setMode('verses');change({none:false,from:end==='from'?v:base.from,to:end==='to'?v:base.to,grade});}

 return <form className="staff-form" onSubmit={async e=>{e.preventDefault();if(!none&&(!amount||!grade||!chosen))return;const release=beginRecitationSave(saveLock);if(!release)return;setBusy(true);try{const saved=await saveRecitation({data:{circle,day:date,student,kind,range:none?null:chosen,assessment:none?null:{grade:grade as Grade}}});clearDraft(key);notifySuccess('تم حفظ رصد التسميع.',5000,!autoNext);onSaved({student_id:student,kind,from_surah:none?null:chosen!.from.surah,from_ayah:none?null:chosen!.from.ayah,to_surah:none?null:chosen!.to.surah,to_ayah:none?null:chosen!.to.ayah,lines:saved.lines,pages:saved.pages,grade:none?null:grade});}catch{(setNote('تعذر الحفظ.'),notifyError('تعذر الحفظ.'));}finally{release();setBusy(false);}}}><h3>{kind==='memorization'?'الحفظ':'المراجعة'}</h3><fieldset className="m55-save-fields" disabled={busy}>{pending&&<DraftRestoreSurface title="توجد مسودة تسميع غير معتمدة"><button type="button" className="plain" onClick={()=>change(pending)}>استرجاع مسودة التسميع</button><button type="button" className="plain" onClick={()=>{clearDraft(key);setPending(null);}}>تجاهل المسودة</button></DraftRestoreSurface>}<label className="staff-check switch-control"><input role="switch" type="checkbox" checked={none} onChange={e=>{change({none:e.target.checked,from,to,grade});}}/>لم يسمع</label>{!none&&<>
 <div className="recitation-mode" role="group" aria-label="طريقة تحديد نطاق الرصد"><RangeModeButton mode="verses" selected={mode==='verses'} onClick={()=>switchMode('verses')}/><RangeModeButton mode="pages" selected={mode==='pages'} onClick={()=>switchMode('pages')}/></div>
 {mode==='verses'?<><VerseInput range={range} title="من" value={from} onChange={v=>change({none,from:v,to,grade})}/><VerseInput range={range} title="إلى" value={to} onChange={v=>change({none,from,to:v,grade})}/></>:<><div className="recitation-page-range"><PageRangeInput title="من" value={startPage} placeholder="561" validRange={!!amount} onChange={v=>setPages(normalizeDigits(v),endPage)}/><PageRangeInput title="إلى" value={endPage} placeholder="570" validRange={!!amount} onChange={v=>setPages(startPage,normalizeDigits(v))}/></div><small>تُحدد الآيات تلقائيًا من أول الصفحة الأولى إلى آخر الصفحة الأخيرة.</small></>}
 {chosen&&amount&&<div className="recitation-selection-summary"><b>النطاق قبل الاعتماد</b><small>من {verseLabel(chosen.from)} · صفحة {pageForVerse(chosen.from)}</small><small>إلى {verseLabel(chosen.to)} · صفحة {pageForVerse(chosen.to)}</small></div>}
 <RecitationMetrics amount={amount}/>{!amount&&<p className="notice">تحقق من ترتيب الآيات أو الصفحات (١–٦٠٤) ومن حدود المرحلية.</p>}<button type="button" className="plain" aria-expanded={showMushaf} onClick={()=>setShowMushaf(v=>!v)}><UiIcon name="book"/>{showMushaf?'طي المصحف والبحث':'عرض المصحف والبحث'}</button>{showMushaf&&<RecitationMushaf selection={amount?chosen:null} initialPage={chosen?pageForVerse(chosen.from):1} limit={range?{min:range.end,max:range.start}:undefined} onChoose={choose}/>}<GradeSelect kind={kind} value={grade} options={grades} onChange={grade=>change({none,from,to,grade})}/><small className="muted">يحسب الموقع كل سطر تشملُه الآيات المحددة مرة واحدة، والوجه عند اكتمال آياته. لا تُحسب عناوين السور ضمن الأسطر.</small></>}</fieldset><RecitationSaveButton busy={busy} disabled={busy||(!none&&(!amount||!grade))}/>{note&&<DraftFeedback message={note}/>}</form>;
}
export function RecitationPanel({circle,date,rows,query,canWorkload=false,canDetails=false,draftScope}:{draftScope:string[];circle:string;date:string;rows:{id:string;full_name:string;state:string|null;milestone:string|null;memorization_lines:number|null;review_lines:number|null}[];query:string;canWorkload?:boolean;canDetails?:boolean}){
 const [previous,setPrevious]=useState<Previous[]|null>(null),[previousError,setPreviousError]=useState(false);
 const [records,setRecords]=useState<Entry[]|null>(null),[error,setError]=useState(false),[active,setActive]=useState<{id:string;kind:Kind;autoAdvanced?:boolean}|null>(null),[section,setSection]=useState<'all'|Kind>('all'),[notice,setNotice]=useState(''),[autoNext,setAutoNext]=useState(false);
 useEffect(()=>{let live=true;setRecords(null);setPrevious(null);setPreviousError(false);setError(false);setActive(null);setNotice('');if(circle)listRecitations({data:{circle,day:date}}).then(r=>{if(live)setRecords(r);}).catch(()=>{if(live)setError(true);});if(circle)listPreviousRecitations({data:{circle,day:date}}).then(r=>{if(live)setPrevious(r);}).catch(()=>{if(live)setPreviousError(true);});return()=>{live=false;};},[circle,date]);
 const matches=useStudentSearch(query);
 const searchResults=useSearchResultsMotion(query,circle+':'+date+':'+section);
 if(!circle)return <p className="empty">اختر حلقة.</p>;
 if(error)return <p className="notice">تعذر تحميل التسميع.</p>;
 if(!records)return <p>جارٍ التحميل...</p>;
 return <><h2>طلاب الحلقة</h2><label className="staff-check"><input type="checkbox" checked={autoNext} onChange={e=>setAutoNext(e.target.checked)}/> الانتقال للطالب التالي بعد نجاح الحفظ</label><p className="muted">التكليف الافتراضي: ٣٠ سطرًا للحفظ · ٣٠ سطرًا للمراجعة. اضغط على الحفظ أو المراجعة لرصد الطالب أو تعديل رصده في مكانه.</p><div className="actions" role="group" aria-label="قسم التسميع">{([{id:'all',label:'الكل'},{id:'memorization',label:'الحفظ'},{id:'review',label:'المراجعة'}] as const).map(v=><RecitationSectionButton key={v.id} section={v.id} selected={section===v.id} onClick={()=>{setSection(v.id);setActive(null);}}/>)}</div>{notice&&<p role="status" className="notice">{notice}</p>}<div className="attendance-list" ref={searchResults}>{alphabeticalDescending(rows.filter(matches)).map(r=>{
 const open=active?.id===r.id?active.kind:null;
 const defaultKind:Kind=section==='review'||r.milestone?'review':'memorization';
 const status=section==='memorization'&&r.milestone?'milestone':section!=='all'&&records.some(v=>v.student_id===r.id&&v.kind===section)?'recorded':'';
 function toggle(k:Kind){setNotice('');setActive(v=>v?.id===r.id&&v.kind===k?null:{id:r.id,kind:k});}
 return <div className={'staff-person recitation-person '+status+(open?' recitation-expanded':'')} data-m33-result="" data-m56-next={open&&active?.autoAdvanced?true:undefined} key={r.id}><button type="button" className={'plain expand-button student-name '+(open?'selected':'')} aria-expanded={!!open} onClick={()=>open?setActive(null):toggle(defaultKind)}><UiIcon name="book"/><b>{r.full_name}</b>{open&&active?.autoAdvanced&&<NextStudentCue/>}<span className="expand-icon">{open?'إغلاق':'رصد'} <UiIcon name="chevron"/></span></button>
 <div className="recitation-state-grid three-status"><span className={'recitation-state attendance-state '+(r.state==='حاضر'?'present':r.state==='غائب'?'absent':r.state==='متأخر'?'late':r.state==='مستأذن'?'excused':'pending')}><UiIcon name="calendar"/>الحضور · {r.state||'لم يرصد'}</span>{(['memorization','review'] as const).map(k=>{const item=records.find(v=>v.student_id===r.id&&v.kind===k),blocked=k==='memorization'&&!!r.milestone;return <RecitationKindButton key={k} kind={k} expanded={open===k} blocked={blocked} recorded={!!item} noRecitation={!!item&&item.from_surah==null} onClick={()=>toggle(k)}/>;})}</div>
 <NextAssignmentSurface animate={!!open} revision={JSON.stringify([r.milestone,r.memorization_lines,r.review_lines])}>{r.milestone?<span className="status-pill excused">{r.milestone} · مراجعة فقط</span>:<small>تكليف الحفظ: {r.memorization_lines??30} سطرًا</small>}<small>تكليف المراجعة: {r.review_lines??30} سطرًا</small>{r.milestone&&milestoneFor(r.milestone)&&<small>{rangeText(milestoneFor(r.milestone)!)}</small>}</NextAssignmentSurface>
 <div className="recitation-page-range">{previous===null&&!previousError?<small role="status">جارٍ تحميل آخر تسميع…</small>:<><PreviousSummary kind="memorization" item={previous?.find(v=>v.student_id===r.id&&v.kind==='memorization')} failed={previousError}/><PreviousSummary kind="review" item={previous?.find(v=>v.student_id===r.id&&v.kind==='review')} failed={previousError}/></>}</div>{canDetails&&<StudentInfo student={r.id} name={r.full_name}/>}
 {canWorkload&&<WorkloadEditor student={r.id}/>}
 {open&&(!r.milestone||open==='review')&&<>{['غائب','مستأذن'].includes(r.state||'')&&<p className="muted">الطالب غير حاضر.</p>}<EntryForm autoNext={autoNext} key={circle+date+r.id+open} draftScope={draftScope} circle={circle} date={date} student={r.id} kind={open} range={milestoneFor(r.milestone)} entry={records.find(v=>v.student_id===r.id&&v.kind===open)} onSaved={entry=>{setRecords(old=>[...(old||[]).filter(v=>v.student_id!==entry.student_id||v.kind!==entry.kind),entry]);setActive(v=>{if(v?.id!==r.id||v.kind!==open)return v;if(!autoNext)return null;const ordered=alphabeticalDescending(rows.filter(matches));const next=nextRecitationStudent(ordered,r.id,open,records);return next?{id:next.id,kind:open,autoAdvanced:true}:null;});setNotice('تم حفظ رصد '+(entry.kind==='memorization'?'الحفظ':'المراجعة')+' للطالب '+r.full_name);}}/></>}</div>;})}{!rows.filter(matches).length&&<p className="empty">لا يوجد طلاب مطابقون.</p>}</div></>;
}
