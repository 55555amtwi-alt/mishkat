import {UiIcon} from './Ui';
import type {ReactNode} from 'react';
export function AccountInfoButton({expanded,onClick,disabled=false,regionId}:{expanded:boolean;onClick:()=>void;disabled?:boolean;regionId:string}){
 return <button type="button" className="plain account-expand-button account-info-button" disabled={disabled} aria-expanded={expanded} aria-controls={expanded?regionId:undefined} onClick={onClick}><UiIcon name="eye"/>{expanded?'إخفاء المعلومات':'عرض المعلومات'}<span className="expand-icon"><UiIcon name="chevron"/></span></button>;
}
export function AccountInfoRegion({id,children}:{id:string;children:ReactNode}){
 return <div id={id} className="account-inline-expand account-info-region" role="region" aria-label="معلومات الحساب">{children}</div>;
}

export function AccountEditButton({expanded,onClick,disabled=false,regionId}:{expanded:boolean;onClick:()=>void;disabled?:boolean;regionId:string}){
 return <button type="button" className="plain account-expand-button account-edit-button" disabled={disabled} aria-expanded={expanded} aria-controls={expanded?regionId:undefined} onClick={onClick}><UiIcon name="edit"/>{expanded?'إغلاق تعديل الحساب':'تعديل الحساب'}<span className="expand-icon"><UiIcon name="chevron"/></span></button>;
}
export function AccountEditRegion({id,children}:{id:string;children:ReactNode}){
 return <div id={id} className="account-inline-expand account-edit-region" role="region" aria-label="تعديل الحساب">{children}</div>;
}

export function CircleEditButton({expanded,onClick,disabled=false,regionId}:{expanded:boolean;onClick:()=>void;disabled?:boolean;regionId:string}){
 return <button type="button" className="plain account-expand-button circle-edit-button" disabled={disabled} aria-expanded={expanded} aria-controls={expanded?regionId:undefined} onClick={onClick}><UiIcon name="edit"/>{expanded?'إغلاق تعديل الحلقة':'تعديل الحلقة'}<span className="expand-icon"><UiIcon name="chevron"/></span></button>;
}
export function CircleEditRegion({id,children}:{id:string;children:ReactNode}){
 return <div id={id} className="account-inline-expand account-edit-region circle-edit-region" role="region" aria-label="تعديل الحلقة">{children}</div>;
}
