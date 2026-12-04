import {bindAccountEditMotion} from '../lib/account-edit-motion';
import '../m38-account-edit.css';
import {UiIcon} from './Ui';
import {useEffect,useRef,type ReactNode} from 'react';
import {bindAccountInfoMotion} from '../lib/account-info-motion';
import '../m37-account-info.css';
export function AccountInfoButton({expanded,onClick,disabled=false,regionId}:{expanded:boolean;onClick:()=>void;disabled?:boolean;regionId:string}){
 const root=useRef<HTMLButtonElement>(null),previous=useRef(expanded);
 useEffect(()=>{const changed=previous.current!==expanded;previous.current=expanded;if(changed&&root.current)return bindAccountInfoMotion(root.current,'toggle');},[expanded]);
 return <button ref={root} type="button" className="plain account-expand-button account-info-button" data-m37-toggle="" disabled={disabled} aria-expanded={expanded} aria-controls={expanded?regionId:undefined} onClick={onClick}><span data-m37-eye="" aria-hidden="true"><UiIcon name="eye"/></span>{expanded?'إخفاء المعلومات':'عرض المعلومات'}<span className="expand-icon"><UiIcon name="chevron"/></span></button>;
}
export function AccountInfoRegion({id,children}:{id:string;children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindAccountInfoMotion(root.current,'details');},[id]);
 return <div ref={root} id={id} className="account-inline-expand account-info-region" data-m37-region="" role="region" aria-label="معلومات الحساب">{children}</div>;
}

export function AccountEditButton({expanded,onClick,disabled=false,regionId}:{expanded:boolean;onClick:()=>void;disabled?:boolean;regionId:string}){
 const root=useRef<HTMLButtonElement>(null),previous=useRef(expanded);
 useEffect(()=>{const changed=previous.current!==expanded;previous.current=expanded;if(changed&&root.current)return bindAccountEditMotion(root.current,'toggle');},[expanded]);
 return <button ref={root} type="button" className="plain account-expand-button account-edit-button" data-m38-toggle="" disabled={disabled} aria-expanded={expanded} aria-controls={expanded?regionId:undefined} onClick={onClick}><span data-m38-icon="" aria-hidden="true"><UiIcon name="edit"/></span>{expanded?'إغلاق تعديل الحساب':'تعديل الحساب'}<span className="expand-icon"><UiIcon name="chevron"/></span></button>;
}
export function AccountEditRegion({id,children}:{id:string;children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindAccountEditMotion(root.current,'form');},[id]);
 return <div ref={root} id={id} className="account-inline-expand account-edit-region" data-m38-region="" role="region" aria-label="تعديل الحساب">{children}</div>;
}


export function CircleEditButton({expanded,onClick,disabled=false,regionId}:{expanded:boolean;onClick:()=>void;disabled?:boolean;regionId:string}){
 const root=useRef<HTMLButtonElement>(null),previous=useRef(expanded);
 useEffect(()=>{const changed=previous.current!==expanded;previous.current=expanded;if(changed&&root.current)return bindAccountEditMotion(root.current,'toggle');},[expanded]);
 return <button ref={root} type="button" className="plain account-expand-button circle-edit-button" data-m45-toggle="" disabled={disabled} aria-expanded={expanded} aria-controls={expanded?regionId:undefined} onClick={onClick}><span data-m38-icon="" aria-hidden="true"><UiIcon name="edit"/></span>{expanded?'إغلاق تعديل الحلقة':'تعديل الحلقة'}<span className="expand-icon"><UiIcon name="chevron"/></span></button>;
}
export function CircleEditRegion({id,children}:{id:string;children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindAccountEditMotion(root.current,'form');},[id]);
 return <div ref={root} id={id} className="account-inline-expand account-edit-region circle-edit-region" data-m45-region="" role="region" aria-label="تعديل الحلقة">{children}</div>;
}
