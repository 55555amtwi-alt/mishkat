// Only a true server response confirms restoration; refresh failure is separate.
export type RestoreOutcome='success'|'refresh-error'|'unavailable'|'unavailable-refresh-error'|'error';
export async function runTrashRestore<T>(restore:()=>Promise<boolean>,reload:()=>Promise<T>):Promise<{outcome:RestoreOutcome;rows?:T}>{
 let confirmed:boolean;
 try{confirmed=await restore();if(confirmed!==true&&confirmed!==false)return {outcome:'error'};}catch{return {outcome:'error'};}
 try{return {outcome:confirmed?'success':'unavailable',rows:await reload()};}
 catch{return {outcome:confirmed?'refresh-error':'unavailable-refresh-error'};}
}
