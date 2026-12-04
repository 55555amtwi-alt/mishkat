import {useEffect,useRef} from 'react';
import {AnimatedMetric} from './AnimatedMetric';
import {bindChartReveal,chartWidths} from '../lib/chart-reveal-motion';
import '../m24-chart-reveal.css';
import '../m25-weekly-comparison.css';

export function WeeklyComparisonCard({label,current,previous}:{label:string;current:number;previous:number}){
 const root=useRef<HTMLElement|null>(null);
 const widths=chartWidths([current,previous]);
 const valid=widths.every(v=>v!==null);
 const difference=valid?current-previous:null;
 const direction=difference===null?'unknown':difference>0?'up':difference<0?'down':'flat';
 useEffect(()=>{if(root.current&&valid)return bindChartReveal(root.current);},[current,previous,valid]);
 return <article className="m25-week-card" ref={root} data-m25-card="">
  <h3>{label}</h3>
  <div className="m25-week-pair">
   <div className="m25-week-row"><div className="m25-week-label"><span>آخر ٧ أيام مكتملة</span><AnimatedMetric value={widths[0]===null?'—':current}/></div><div className="m24-chart-track" aria-hidden="true">{widths[0]!==null&&<i data-m24-bar="" data-m25-period="recent" style={{width:widths[0]+'%'}}/>}</div></div>
   <div className="m25-week-row"><div className="m25-week-label"><span>السبعة أيام السابقة</span><strong>{widths[1]===null?'—':previous}</strong></div><div className="m24-chart-track" aria-hidden="true">{widths[1]!==null&&<i data-m24-bar="" data-m25-period="previous" style={{width:widths[1]+'%'}}/>}</div></div>
  </div>
  <div className="m25-week-delta" data-direction={direction}><span aria-hidden="true">{direction==='up'?'↑':direction==='down'?'↓':direction==='flat'?'↔':'—'}</span><span>{direction==='up'?'ارتفاع':direction==='down'?'انخفاض':direction==='flat'?'ثبات':'المقارنة غير متاحة'}{difference!==null&&<> · الفرق: <bdi>{difference>0?'+':''}<AnimatedMetric inline value={difference}/></bdi></>}</span></div>
 </article>;
}
