import {normalizeDigits} from './normalize';
import {saudiToday} from './school';
const hijri=new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura-nu-latn',{timeZone:'Asia/Riyadh',year:'numeric',month:'numeric',day:'numeric'});
const weekday=new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',timeZone:'Asia/Riyadh',weekday:'long'});
const arabic=(n:number)=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)]);
export function examPlusDays(n:number,today=saudiToday()){const d=new Date(today+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function examHijriParts(day:string){const parts=hijri.formatToParts(new Date(day+'T12:00:00+03:00'));const part=(k:string)=>Number(parts.find(p=>p.type===k)?.value);return {day:part('day'),month:part('month'),year:part('year')};}
export function examDateLabel(day:string,today=saudiToday()){if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return '';const d=new Date(day+'T12:00:00+03:00');if(!Number.isFinite(d.getTime()))return '';const h=examHijriParts(day),w=weekday.format(d),prefix=day===today?'اليوم ':day===examPlusDays(1,today)?'غدًا ':'يوم ';return prefix+w+'، الموافق '+arabic(h.day)+'/'+arabic(h.month)+'/'+arabic(h.year)+' هـ';}
export function examHijriToDay(text:string,today=saudiToday()){const value=normalizeDigits(text).replace(/هـ/g,'').trim(),m=value.match(/^(\d{1,2})[\s/.-]+(\d{1,2})(?:[\s/.-]+(\d{4}))?$/);if(!m)return null;const day=Number(m[1]),month=Number(m[2]),year=m[3]?Number(m[3]):null;if(day<1||day>30||month<1||month>12)return null;for(let i=0;i<=730;i++){const date=examPlusDays(i,today),h=examHijriParts(date);if(h.day===day&&h.month===month&&(!year||h.year===year))return date;}return null;}
