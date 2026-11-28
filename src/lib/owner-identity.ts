// Stable internal key: never replace it with a configurable login name.
export const ownerName='50505500';
export function resolveOwnerUsername(value:unknown):string|null{
 if(value===undefined)return ownerName;
 if(typeof value!=='string')return null;
 const name=value.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
 return /^[a-zA-Z0-9_.-]{1,60}$/.test(name)?name:null;
}
export function reservedOwnerUsername(username:string,configured:string|null){
 return username===ownerName||username===configured;
}
export function ownerLoginAllowed(username:string,configured:string|null,collision:boolean){
 return configured!==null&&username===configured&&!collision;
}
