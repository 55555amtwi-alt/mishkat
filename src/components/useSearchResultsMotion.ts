import {useEffect,useLayoutEffect,useRef} from 'react';
import {captureSearchResults,sameSearchResults,bindSearchResults,type SearchSnapshot} from '../lib/search-results-motion';
import '../m33-search-results.css';
// No copied rows, query logging, or delayed business state. Scope changes reset history.
export function useSearchResultsMotion<T extends HTMLElement=HTMLDivElement>(query:string,scope:string){
 const root=useRef<T>(null),last=useRef<{query:string;scope:string;snapshot:SearchSnapshot}|null>(null),stop=useRef<(()=>void)|undefined>(undefined);
 useLayoutEffect(()=>{
  const el=root.current,prev=last.current,q=query.trim();
  if(!el){stop.current?.();stop.current=undefined;last.current=null;return;}
  const nodes=Array.from(el.querySelectorAll<HTMLElement>('[data-m33-result]'));
  const changed=!prev||prev.snapshot.root!==el||prev.scope!==scope||prev.snapshot.nodes.length!==nodes.length||prev.snapshot.nodes.some((n,i)=>n!==nodes[i]);
  if(!changed){if(!stop.current||!el.dataset.m33Motion)last.current={query:q,scope,snapshot:captureSearchResults(el)};else if(prev)last.current={...prev,query:q};return;}
  stop.current?.();stop.current=undefined;
  const snapshot=captureSearchResults(el),sameScope=prev?.scope===scope&&prev.snapshot.root===el;
  last.current={query:q,scope,snapshot};
  if((q||prev?.query)&&(!prev||sameScope)&&(!sameScope||!sameSearchResults(prev.snapshot,snapshot)))stop.current=bindSearchResults(sameScope?prev.snapshot:null,snapshot);
 });
 useEffect(()=>()=>{stop.current?.();stop.current=undefined;last.current=null;},[]);
 return root;
}
