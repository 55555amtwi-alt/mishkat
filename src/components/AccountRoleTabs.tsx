import {UiIcon,SearchField} from './Ui';
export type AccountRole='student'|'teacher'|'supervisor';
export const DEFAULT_ACCOUNT_ROLE:AccountRole='student';
export function AccountRoleTabs({value,onChange,counts,disabled=false}:{value:AccountRole;onChange:(role:AccountRole)=>void;counts:Record<AccountRole,number>;disabled?:boolean}){
 return <div className="account-role-tabs" role="group" aria-label="نوع الحساب">{([['student','الطلاب'],['teacher','الشيوخ'],['supervisor','المشرفون']] as const).map(([role,label])=><button type="button" className={'plain '+(value===role?'selected':'')} aria-pressed={value===role} key={role} disabled={disabled} onClick={()=>onChange(role)}><UiIcon name={role==='student'?'users':role==='teacher'?'book':'shield'}/><span>{label}</span><small>{counts[role]}</small></button>)}</div>;
}

const roleSearchLabels:Record<AccountRole,string>={student:'بحث في حسابات الطلاب',teacher:'بحث في حسابات الشيوخ',supervisor:'بحث في حسابات المشرفين'};
export function AccountRoleSearch({role,value,onChange,count,demo=false}:{role:AccountRole;value:string;onChange:(value:string)=>void;count:number;demo?:boolean}){
 return <div className="account-type-search" data-account-search-role={role}><strong>{roleSearchLabels[role]}</strong><SearchField value={value} onChange={onChange} placeholder={demo?'ابحث بالاسم التجريبي':'الاسم أو الهوية / الجواز أو الجوال'} count={count}/></div>;
}
