import {useEffect,useRef,useState} from 'react';
import type {RefreshPhase} from '../lib/statistics-refresh-motion';

// The existing authorized fetcher is unchanged. The token rejects late results.
export function useStatisticsRefresh<T>(fetcher:()=>Promise<T>,{active=true,clearOnError=true,timeoutMs=0}:{active?:boolean;clearOnError?:boolean;timeoutMs?:number}={}){
 const [data,setData]=useState<T|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false),[phase,setPhase]=useState<RefreshPhase>('idle');
 const generation=useRef(0),lock=useRef(false);
 async function load(manual=false){
  if(!active||lock.current)return;
  lock.current=true;const seq=++generation.current;setBusy(true);setError(false);setPhase(manual?'pending':'idle');
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
   const request=fetcher();
   const result=timeoutMs?await Promise.race([request,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error('Timeout')),timeoutMs);})]):await request;
   if(seq===generation.current){setData(result);if(manual)setPhase('success');}
  }catch{
   if(seq===generation.current){if(clearOnError)setData(null);setError(true);if(manual)setPhase('error');}
  }finally{if(timer)clearTimeout(timer);if(seq===generation.current){lock.current=false;setBusy(false);}}
 }
 useEffect(()=>{if(active)void load();return()=>{generation.current++;lock.current=false;};},[active,fetcher,clearOnError,timeoutMs]);
 return {data,busy,error,phase,refresh:()=>void load(true)};
}
