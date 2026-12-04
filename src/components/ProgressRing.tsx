import {useEffect,useRef,type ReactNode} from 'react';
import {normalizeProgress,bindProgressRing} from '../lib/progress-ring-motion';
import '../m23-progress-ring.css';

// The ring presents an existing ratio, not an independent achievement estimate.
export function ProgressRing({value,max,label,valueText,children}:{value:number;max:number;label:string;valueText:string;children:ReactNode}){
 const root=useRef<HTMLDivElement>(null),arc=useRef<SVGCircleElement>(null);
 const percent=normalizeProgress(value,max);
 useEffect(()=>{if(root.current&&arc.current&&percent!==null)return bindProgressRing(root.current,arc.current,percent);},[percent]);
 if(percent===null)return <>{children}</>;
 return <div ref={root} className="m23-progress-ring" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={valueText}>
  <svg className="m23-ring-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false"><circle className="m23-ring-track" cx="50" cy="50" r="43"/><circle ref={arc} className="m23-ring-arc" cx="50" cy="50" r="43" pathLength="100" strokeDasharray="100 100" strokeDashoffset={100-percent} strokeOpacity={percent===0?0:1} transform="rotate(-90 50 50)"/></svg>
  <span className="m23-ring-value" aria-hidden="true">{children}</span>
 </div>;
}
