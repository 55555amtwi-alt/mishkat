import {useEffect,useRef,type ReactNode} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import type {Achievement} from '../lib/report-achievements';
import {UiIcon} from './Ui';
import '../m85-achievement-reports.css';
export function achievementReportSignature(start:string,end:string,values:Achievement){
 return JSON.stringify([start,end,values.memorizedPages,values.reviewedPages,values.testedMilestones,values.passedMilestones,values.examAttempts]);
}
export function AchievementReportFrame({start,end,values,individual=false,children}:{start:string;end:string;values:Achievement;individual?:boolean;children:ReactNode}){
 const cue=useRef<HTMLSpanElement>(null);
 const signature=achievementReportSignature(start,end,values);
 useEffect(()=>{
  const target=cue.current;if(!target||document.visibilityState==='hidden'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let live=true,observer:IntersectionObserver|undefined,stop:(()=>void)|undefined,started=false;
  const cleanup=()=>{if(!live)return;live=false;observer?.disconnect();stop?.();document.removeEventListener('visibilitychange',hidden);media.removeEventListener('change',reduce);};
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const hidden=()=>{if(document.visibilityState==='hidden')cleanup();},reduce=()=>{if(media.matches)cleanup();};
  const startCue=()=>{if(!live||started)return;started=true;observer?.disconnect();stop=bindSelectionMotion(target,'count');};
  document.addEventListener('visibilitychange',hidden);media.addEventListener('change',reduce);
  if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))startCue();});observer.observe(target);}else startCue();
  return cleanup;
 },[signature]);
 return <section className="m85-report" data-m85-report={individual?'individual':'summary'} aria-label={individual?'إنجازات الطالب':'تقرير إنجازات الفترة'}><header className="m85-report-head"><span ref={cue} className="m85-report-cue" aria-hidden="true"><UiIcon name="chart"/></span><div><h3>{individual?'إنجازات الطالب':'إنجازات الفترة'}</h3><small>من <bdi>{start}</bdi> إلى <bdi>{end}</bdi></small></div></header>{children}</section>;
}
