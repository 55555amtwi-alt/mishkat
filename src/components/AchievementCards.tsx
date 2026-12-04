import {useEffect,useRef,type ReactNode} from 'react';
import {AnimatedMetric} from './AnimatedMetric';
import {UiIcon,type IconName} from './Ui';
import {bindAchievementEntrance} from '../lib/achievement-entrance';
import type {Achievement} from '../lib/report-achievements';
import '../m21-dashboard-cards.css';
import '../m30-achievement-cards.css';

export function AchievementCardGroup({children,variant='summary',label}:{children:ReactNode;variant?:'summary'|'records';label:string}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindAchievementEntrance(root.current);},[]);
 return <div ref={root} role="group" aria-label={label} className={variant==='summary'?'dashboard-metrics m30-achievement-grid':'m30-achievement-records'} data-m30-grid="" data-m21-grid="">{children}</div>;
}
export function AchievementCards({values,individual=false}:{values:Pick<Achievement,'memorizedPages'|'reviewedPages'|'testedMilestones'|'passedMilestones'>;individual?:boolean}){
 const cards:{key:string;label:string;value:number;icon:IconName;unit:string}[]=[
  {key:'memorization',label:individual?'صفحات الحفظ':'صفحات الحفظ المكتملة',value:values.memorizedPages,icon:'book',unit:'صفحة'},
  {key:'review',label:individual?'صفحات المراجعة':'صفحات المراجعة المكتملة',value:values.reviewedPages,icon:'layers',unit:'صفحة'},
  {key:'tested',label:'المرحليات المختبرة',value:values.testedMilestones,icon:'chart',unit:'مرحلية'},
  {key:'passed',label:individual?'المرحليات المجتازة':'المرحليات المجتازة بنجاح',value:values.passedMilestones,icon:'check',unit:'مرحلية'}
 ];
 return <AchievementCardGroup label="إنجازات الفترة">{cards.map(c=><article key={c.key} className="m30-achievement-card" data-kind={c.key}>
  <div className="m30-achievement-head"><small>{c.label}</small><span className="m30-achievement-icon" aria-hidden="true"><UiIcon name={c.icon}/></span></div>
  <div className="m30-achievement-value"><AnimatedMetric value={Number.isFinite(c.value)&&c.value>=0?c.value:'—'}/><small>{c.unit}</small></div>
 </article>)}</AchievementCardGroup>;
}
