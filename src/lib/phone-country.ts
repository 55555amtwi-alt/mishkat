// Phone-country defaults are scoped to the current complex. No existing record is rewritten.
export const PHONE_COUNTRIES=[
 ['SA','السعودية','966'],['AE','الإمارات','971'],['KW','الكويت','965'],['QA','قطر','974'],['BH','البحرين','973'],['OM','عُمان','968'],['YE','اليمن','967'],['EG','مصر','20'],['JO','الأردن','962'],['PS','فلسطين','970'],['IQ','العراق','964'],['SY','سوريا','963'],['LB','لبنان','961'],['TR','تركيا','90'],['IR','إيران','98'],['IL','إسرائيل','972'],['CY','قبرص','357'],['SD','السودان','249'],['LY','ليبيا','218'],['TN','تونس','216'],['DZ','الجزائر','213'],['MA','المغرب','212']
] as const;
export type PhoneCountry=typeof PHONE_COUNTRIES[number][0];
export function phoneCountry(value:unknown):PhoneCountry|null{return PHONE_COUNTRIES.find(c=>c[0]===value)?.[0]??null;}
function digits(value:string){return value.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).trim().replace(/[\s()-]/g,'');}
export function inferPhoneCountry(value:string):PhoneCountry|null{
 const v=digits(value);if(/^05\d{8}$/.test(v))return 'SA';
 const explicit=v.startsWith('+')||v.startsWith('00'),n=v.replace(/^\+|^00/,'');
 if(!/^\d{10,15}$/.test(n))return null;
 if(!explicit&&!/^9665\d{8}$/.test(n))return null;
 return [...PHONE_COUNTRIES].sort((a,b)=>b[2].length-a[2].length).find(c=>n.startsWith(c[2]))?.[0]??null;
}
export function normalizeAccountPhone(value:string,country:PhoneCountry):string|null{
 const code=PHONE_COUNTRIES.find(c=>c[0]===country)?.[2];if(!code)return null;
 let n=digits(value);if(!/^\+?\d+$/.test(n))return null;
 if(n.startsWith('+')||n.startsWith('00')){n=n.replace(/^\+|^00/,'');if(!n.startsWith(code))return null;n=n.slice(code.length);}
 else if(country==='SA'&&/^9665\d{8}$/.test(n))n=n.slice(3);
 else if(country!=='SA'&&n.startsWith(code)&&n.length>=10)return null; // use + for an explicitly international pasted number
 if(n.startsWith('0'))n=n.slice(1);
 if(country==='SA')return /^5\d{8}$/.test(n)?'0'+n:null; // preserve Saudi local login-code convention
 if(!/^[1-9]\d{5,13}$/.test(n)||code.length+n.length<10||code.length+n.length>15)return null;
 return '+'+code+n;
}
