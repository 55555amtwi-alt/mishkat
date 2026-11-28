import {notifySuccess} from '../lib/toasts';
import {useEffect,useState} from 'react';
import {getMessageSwitches,saveMessageSwitch} from '../lib/message-templates.functions';
import {messageKinds,messageLabels} from '../lib/message-templates';
export function MessageSwitches(){const [data,setData]=useState<Awaited<ReturnType<typeof getMessageSwitches>>|null>(null),[busy,setBusy]=useState(false),[note,setNote]=useState('');
 useEffect(()=>{getMessageSwitches().then(setData).catch(()=>setNote('تعذر التحميل.'));},[]);
 return <section className="staff-form"><h2>تشغيل وإيقاف الرسائل</h2><p className="muted">{data?.owner?'إيقاف المالك يسري على جميع الحسابات.':'يمكنك إيقاف الرسائل من حسابك دون التأثير في المشرفين الآخرين؛ لا يمكنك تجاوز إيقاف المالك.'}</p>{data&&messageKinds.map(k=><label className="staff-check switch-control" key={k}><input type="checkbox" role="switch" checked={data.global[k]&&data.personal[k]} disabled={busy||(!data.owner&&!data.global[k])} onChange={async e=>{setBusy(true);try{await saveMessageSwitch({data:{kind:k,enabled:e.target.checked}});setData(await getMessageSwitches());setNote('تم حفظ الإعداد.');notifySuccess('تم حفظ الإعداد.');}catch{setNote('تعذر الحفظ.');}finally{setBusy(false);}}}/>{messageLabels[k]}{!data.owner&&!data.global[k]?' (أوقفها المالك)':''}</label>)}{note&&<p role="status">{note}</p>}</section>;}
