import {useEffect,useRef} from 'react';
import {bindAccountCreateMotion} from '../lib/account-create-motion';
import '../m39-account-create.css';
export function useAccountCreateMotion(active:boolean,role:string,scope:string){
 const root=useRef<HTMLFormElement>(null),previous=useRef<{role:string;scope:string}|null>(null);
 useEffect(()=>{
  if(!active||!root.current){previous.current=null;return;}
  const changed=previous.current?.scope===scope&&previous.current.role!==role;
  previous.current={role,scope};
  return bindAccountCreateMotion(root.current,changed);
 },[active,role,scope]);
 return root;
}
