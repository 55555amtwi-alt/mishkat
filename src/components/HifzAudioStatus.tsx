import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import type {AudioPhase} from '../lib/hifz-audio-state';
import '../m65-audio-state.css';
const labels:Record<AudioPhase,{title:string;detail:string}>={
 idle:{title:'جاهز للاستماع',detail:'ابدأ التلاوة عند استعدادك.'},
 loading:{title:'جارٍ بدء التلاوة…',detail:'بانتظار جاهزية الصوت.'},
 playing:{title:'التلاوة قيد التشغيل',detail:'يتم الاستماع إلى الآية الحالية.'},
 buffering:{title:'جارٍ انتظار بيانات الصوت…',detail:'التلاوة بانتظار البيانات، ويمكنك إيقافها.'},
 interrupted:{title:'توقف الصوت مؤقتًا',detail:'يمكنك إيقاف الجلسة ثم بدء التلاوة مجددًا.'},
 error:{title:'تعذر تشغيل التلاوة',detail:'تحقق من الاتصال أو حاول مجددًا.'},
 completed:{title:'اكتمل الاستماع',detail:'انتهت دورة الاستماع المحددة، وليس اعتماد الحفظ.'},
};
export function HifzAudioStatus({phase}:{phase:AudioPhase}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(phase);
 useEffect(()=>{const changed=previous.current!==phase;previous.current=phase;if(changed&&phase==='playing'&&cue.current)return bindSelectionMotion(cue.current,'count');},[phase]);
 const {title,detail}=labels[phase];
 return <div className="m65-audio-status" data-m65-audio={phase}><span ref={cue} data-m65-cue="" aria-hidden="true"><UiIcon name={phase==='playing'?'play':phase==='loading'||phase==='buffering'?'refresh':phase==='error'?'alert':phase==='interrupted'?'pause':'book'}/></span><div role="status" aria-atomic="true"><b>{title}</b><small>{detail}</small></div></div>;
}
