import {useEffect,useState,useRef,useId} from 'react';
import {animateInstallCue} from '../lib/install-motion';
import '../m99-install-app.css';
import {buildVersion} from '../lib/build-version.generated';
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
let deferred:InstallEvent|null=null;
let installPending=false,installConfirmed=false,installAccepted=false;
const publishInstall=()=>window.dispatchEvent(new Event('mishkat-install-available'));
export function PwaRegistration(){const [available,setAvailable]=useState(false),[dismissed,setDismissed]=useState(false);useEffect(()=>{const handler=(e:Event)=>{e.preventDefault();deferred=e as InstallEvent;window.dispatchEvent(new Event('mishkat-install-available'));};const installed=()=>{installConfirmed=true;deferred=null;window.dispatchEvent(new Event('mishkat-install-available'));};window.addEventListener('beforeinstallprompt',handler);window.addEventListener('appinstalled',installed);let stopped=false,checking=false;const check=async()=>{if(stopped||checking||document.visibilityState==='hidden')return;checking=true;try{const response=await fetch('/app-version.json',{cache:'no-store'});if(response.ok){const data=await response.json();if(!stopped&&typeof data.version==='string'&&data.version!==buildVersion)setAvailable(true);}if('serviceWorker' in navigator){const reg=await navigator.serviceWorker.getRegistration();await reg?.update();}}catch{}finally{checking=false;}};if('serviceWorker' in navigator)void navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});void check();const timer=window.setInterval(check,60000);document.addEventListener('visibilitychange',check);window.addEventListener('focus',check);return()=>{stopped=true;window.clearInterval(timer);document.removeEventListener('visibilitychange',check);window.removeEventListener('focus',check);window.removeEventListener('beforeinstallprompt',handler);window.removeEventListener('appinstalled',installed);};},[]);return available&&!dismissed?<div className="pwa-update" role="status"><strong>يتوفر تحديث جديد لمشكاة</strong><span>احفظ عملك أولًا، ثم حدّث التطبيق.</span><button type="button" onClick={()=>window.location.reload()}>تحديث الآن</button><button type="button" onClick={()=>setDismissed(true)}>لاحقًا</button></div>:null;}
export function InstallApp(){
 const [state,setState]=useState<'manual'|'ready'|'pending'|'accepted'|'installed'>('manual'),[show,setShow]=useState(false);
 const cue=useRef<HTMLDivElement>(null),guideId=useId();
 useEffect(()=>{const media=window.matchMedia('(display-mode: standalone)');
  const update=()=>{setState(installConfirmed||media.matches||!!(navigator as Navigator&{standalone?:boolean}).standalone?'installed':installPending?'pending':deferred?'ready':installAccepted?'accepted':'manual');};
  update();window.addEventListener('mishkat-install-available',update);media.addEventListener('change',update);
  return()=>{window.removeEventListener('mishkat-install-available',update);media.removeEventListener('change',update);};
 },[]);
 useEffect(()=>{if(cue.current&&(show||state==='accepted'||state==='installed'))return animateInstallCue(cue.current);},[state,show]);
 const activate=async()=>{if(installPending||installConfirmed||state==='installed')return;
  if(!deferred){setShow(v=>!v);return;}
  const event=deferred;deferred=null;installPending=true;publishInstall();
  try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted')installAccepted=true;else setShow(true);}
  catch{setShow(true);}finally{installPending=false;publishInstall();}
 };
 return <section className="install-app m99-install" aria-label="تطبيق مشكاة">
  <div className="m99-install-heading"><img src="/assets/mishkat-mark.png" alt="" width="44" height="44"/><div><strong>تطبيق مشكاة</strong><small>الوصول من الشاشة الرئيسية</small></div></div>
  <div ref={cue} className="m99-install-status" role="status" aria-live="polite">{state==='installed'?'مشكاة يعمل كتطبيق مستقل أو تم تأكيد تثبيته.':state==='accepted'?'تم قبول طلب التثبيت؛ بانتظار تأكيد المتصفح.':state==='pending'?'بانتظار اختيارك في نافذة المتصفح.':state==='ready'?'التثبيت المباشر متاح من هذا المتصفح.':'يمكنك اتباع خطوات الإضافة حسب جهازك.'}</div>
  {state!=='installed'&&<button type="button" className="plain m99-install-button" disabled={state==='pending'} aria-busy={state==='pending'} aria-expanded={show} aria-controls={guideId} onClick={()=>void activate()}>{state==='pending'?'جارٍ انتظار اختيارك…':state==='ready'?'تثبيت تطبيق مشكاة':show?'إخفاء خطوات الإضافة':'إضافة مشكاة إلى الشاشة الرئيسية'}</button>}
  <div id={guideId} hidden={!show||state==='installed'} className="m99-install-guide"><strong>خطوات الإضافة</strong><p><b>Android / Chrome:</b> افتح قائمة المتصفح واختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية إذا كان الخيار متاحًا.</p><p><b>iPhone / Safari:</b> افتح قائمة المشاركة ثم اختر إضافة إلى الشاشة الرئيسية.</p><small>يحتاج التطبيق إلى اتصال للوصول إلى الحسابات.</small></div>
 </section>;
}
