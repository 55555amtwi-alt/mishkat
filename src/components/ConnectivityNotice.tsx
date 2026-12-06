import {useEffect,useRef,useState} from 'react';
import {watchConnectivity,type ConnectivityState} from '../lib/connectivity';
import {animateConnectivity} from '../lib/connectivity-motion';
import '../m98-connectivity.css';
export function ConnectivityNotice(){
 const [state,setState]=useState<ConnectivityState>('quiet');
 const cue=useRef<HTMLDivElement>(null);
 useEffect(()=>watchConnectivity(setState),[]);
 useEffect(()=>{if(state!=='quiet'&&cue.current)return animateConnectivity(cue.current);},[state]);
 return <div role="status" aria-live="polite" aria-atomic="true" className="m98-network-region" data-m98-state={state}>
 {state!=='quiet'&&<div className="m98-network-cue" ref={cue}>
 <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 15.5a5 5 0 0 1 6 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>{state==='offline'&&<path d="m3 3 18 18"/>}</svg>
 <div><strong>{state==='offline'?'لا يوجد اتصال بالشبكة':'عاد اتصال الجهاز بالشبكة'}</strong><span>{state==='offline'?'احتفظ بعملك وحاول مجددًا بعد عودة الاتصال.':'يمكنك إعادة محاولة العمليات المتعثرة. لم يتم التحقق من اتصال خادم مشكاة.'}</span></div>
 </div>}
 </div>;
}
