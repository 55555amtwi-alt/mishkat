import {useEffect,useRef,type ReactNode} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m57-next-assignment.css';

// Presentation only: callers retain the actual workload, milestone and plan text.
export function NextAssignmentSurface({children,animate=false,revision='',variant='compact'}:{children:ReactNode;animate?:boolean;revision?:string;variant?:'compact'|'family'|'workload'}){
 const marker=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const el=marker.current;if(!animate||!el)return;
  let observer:IntersectionObserver|undefined,stop:(()=>void)|undefined,live=true;
  const play=()=>{if(!live)return;observer?.disconnect();stop=bindSelectionMotion(el,'count');};
  const r=el.getBoundingClientRect();
  if(r.width&&r.height&&r.bottom>0&&r.top<window.innerHeight)play();
  else if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))play();});observer.observe(el);}
  return()=>{live=false;observer?.disconnect();stop?.();};
 },[animate,revision]);
 return <div className="m57-assignment" data-m57-assignment={variant} role="group" aria-label="مقدار التكليف القادم"><div className="m57-assignment-heading"><span ref={marker} data-m57-cue="" aria-hidden="true"><UiIcon name="book"/></span><b>مقدار التكليف</b></div><div className="m57-assignment-body">{children}</div></div>;
}
