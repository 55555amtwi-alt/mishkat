import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {bindToastDuration} from '../lib/toast-duration-motion';
import '../m78-toast-duration.css';
export function ToastDuration({started,expires}:{started:number;expires:number}){
 const track=useRef<HTMLElement>(null),[initialNow]=useState(()=>Date.now());
 const duration=Math.max(0,expires-started);
 useEffect(()=>{if(track.current)return bindToastDuration(track.current,started,expires);},[started,expires]);
 return <div className="toast-track" data-m78-duration="" aria-hidden="true"><i ref={track} style={{...({'--toast-duration':duration+'ms'} as CSSProperties),animationDuration:duration+'ms',animationDelay:-Math.max(0,Math.min(duration,initialNow-started))+'ms'}}/></div>;
}
