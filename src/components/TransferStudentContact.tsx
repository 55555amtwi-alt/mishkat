import {useEffect,useState} from 'react';
import {transferStudentContact} from '../lib/transfer-contact.functions';
import {TransferContactFields,type TransferContact} from './TransferContactFields';
export function TransferStudentContact({student}:{student:string}){
 const [contact,setContact]=useState<TransferContact|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{let live=true;setContact(null);setError(false);transferStudentContact({data:{id:student}}).then(v=>{if(live)setContact(v);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[student,retry]);
 return <div className="transfer-contact-panel">{error?<><small role="alert">تعذر تحميل بيانات التحقق.</small><button type="button" className="plain" onClick={()=>setRetry(n=>n+1)}>إعادة المحاولة</button></>:contact?<TransferContactFields contact={contact}/>:<small role="status">جارٍ تحميل بيانات التحقق…</small>}</div>;
}
