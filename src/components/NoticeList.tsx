import {useEffect,useRef} from 'react';
import {dualDate} from '../lib/message-dates';
import {animateNoticeCards,freshNoticeIds} from '../lib/notification-center-motion';
import {UiIcon} from './Ui';
import '../m75-notification-center.css';
export type CenterNotice={id:string;title:string;body:string;at:number;read:boolean};
export function NoticeList({items,busy,onRead}:{items:CenterNotice[];busy:boolean;onRead:(id:string)=>void}){
 const root=useRef<HTMLDivElement>(null),previous=useRef<ReadonlySet<string>|null>(null);
 // Stable ID signature prevents a read-only change or reordered polling from replaying motion.
 const signature=JSON.stringify(items.map(n=>n.id).sort());
 useEffect(()=>{const ids=JSON.parse(signature) as string[],fresh=freshNoticeIds(previous.current,ids);previous.current=new Set(ids);if(root.current&&fresh.length)return animateNoticeCards(root.current,fresh);},[signature]);
 return <div ref={root} className="m75-list" data-m75-list="" aria-label="قائمة الإشعارات">{items.map(n=><article className={'dashboard-group m75-card '+(!n.read?'unread-notice':'')} data-m75-id={n.id} data-m75-read={String(n.read)} key={n.id}><div className="m75-card-heading"><b>{n.title}</b><span className="m75-state">{n.read?'مقروء':'جديد'}</span></div><p className="monitor-text">{n.body}</p><small>{dualDate(new Date(n.at))}</small>{!n.read&&<button type="button" className="plain" disabled={busy} onClick={()=>onRead(n.id)}><UiIcon name="check"/>تحديد كمقروء</button>}</article>)}{!items.length&&<p className="empty">لا توجد إشعارات.</p>}</div>;
}
