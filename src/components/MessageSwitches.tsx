import {SettingsSwitch} from './SettingsSwitch';
import {notifySuccess} from '../lib/toasts';
import {useEffect,useRef,useState} from 'react';
import {getMessageSwitches,saveMessageSwitch} from '../lib/message-templates.functions';
import {messageKinds,messageLabels} from '../lib/message-templates';
export function MessageSwitches(){const [data,setData]=useState<Awaited<ReturnType<typeof getMessageSwitches>>|null>(null),[busy,setBusy]=useState(false),[note,setNote]=useState('');
 const locked=useRef(false);
 useEffect(()=>{getMessageSwitches().then(setData).catch(()=>setNote('تعذر التحميل.'));},[]);
 return <section className="staff-form"><h2>تشغيل وإيقاف الرسائل</h2><p className="muted">{data?.owner?'إيقاف المالك يسري على جميع الحسابات.':'يمكنك إيقاف الرسائل من حسابك دون التأثير في المشرفين الآخرين؛ لا يمكنك تجاوز إيقاف المالك.'}</p>{data&&messageKinds.map(k=><SettingsSwitch key={k} checked={data.global[k]&&data.personal[k]} disabled={!data.owner&&!data.global[k]} busy={busy} label={messageLabels[k]+(!data.owner&&!data.global[k]?' (أوقفها المالك)':'')} onChange={async enabled=>{if(locked.current||busy||(!data.owner&&!data.global[k]))return;locked.current=true;setBusy(true);try{await saveMessageSwitch({data:{kind:k,enabled}});setData(await getMessageSwitches());setNote('تم حفظ الإعداد.');notifySuccess('تم حفظ الإعداد.');}catch{setNote('تعذر الحفظ.');}finally{locked.current=false;setBusy(false);}}}/>)}{note&&<p role="status">{note}</p>}</section>;}
