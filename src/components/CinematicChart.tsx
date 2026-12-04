import {useEffect,useRef} from 'react';
import {bindChartReveal,chartWidths} from '../lib/chart-reveal-motion';
import '../m24-chart-reveal.css';

type Bar={label:string;value:number;tone?:'present'|'absent'|'late'|'excused'|'accent'|'success'};
export function CinematicChart({title,bars,note,active=true}:{title:string;bars:readonly Bar[];note?:string;active?:boolean}){
 const root=useRef<HTMLElement|null>(null);
 const signature=JSON.stringify(bars.map(b=>[b.label,b.value,b.tone]));
 const widths=chartWidths(bars.map(b=>b.value));
 useEffect(()=>{if(active&&root.current)return bindChartReveal(root.current);},[active,signature]);
 return <figure className="m24-chart" ref={root} aria-label={title}>
  <figcaption><b>{title}</b>{note&&<small>{note}</small>}</figcaption>
  <ul>{bars.map((bar,i)=><li key={bar.label}><div className="m24-chart-label"><span>{bar.label}</span><strong>{widths[i]===null?'—':bar.value.toLocaleString('ar-SA')}</strong></div><div className="m24-chart-track" aria-hidden="true">{widths[i]!==null&&<i data-m24-bar="" data-tone={bar.tone??'accent'} style={{width:widths[i]+'%'}}/>}</div></li>)}</ul>
 </figure>;
}
