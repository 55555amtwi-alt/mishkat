import {useEffect,useRef} from 'react';
import {bindRefreshFeedback,type RefreshPhase} from '../lib/statistics-refresh-motion';
import {UiIcon} from './Ui';
import '../m29-statistics-refresh.css';
export function StatisticsRefresh({busy,phase,onRefresh,active=true,disabled=false}:{busy:boolean;phase:RefreshPhase;onRefresh:()=>void;active?:boolean;disabled?:boolean}){
 const root=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{if(active&&root.current)return bindRefreshFeedback(root.current,phase);},[phase,active]);
 return <div className="m29-refresh" ref={root} data-phase={phase}>
  <button type="button" className="plain dashboard-refresh" disabled={busy||disabled} aria-busy={busy} onClick={onRefresh}><span data-m29-icon="" aria-hidden="true"><UiIcon name="refresh"/></span>{busy?'جارٍ التحديث…':'تحديث'}</button>
  <span className="m29-refresh-status" role="status">{phase==='pending'?'جارٍ جلب أحدث الإحصائيات…':phase==='success'?'تم تحديث الإحصائيات.':phase==='error'?'لم يكتمل التحديث.':''}</span>
 </div>;
}
