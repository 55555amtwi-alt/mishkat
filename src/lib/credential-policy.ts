import {normalizeDigits} from './normalize';
export function numericCode(value:string){return normalizeDigits(value);}
export function phoneLoginCode(phone:string){return numericCode(phone).replace(/^\+/,'');}
export function validLoginCode(role:string,value:string){return (role==='teacher'||role==='supervisor'||role==='deputyOwner'?/^[A-Za-z0-9]{10,128}$/:/^[0-9]{10,128}$/).test(value);}
