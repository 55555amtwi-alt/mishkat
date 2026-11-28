const options={timeZone:'Asia/Riyadh',day:'2-digit',month:'2-digit',year:'numeric'} as const;
const gregorian=new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-arab',options);
const hijri=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab',options);
const weekday=new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',timeZone:'Asia/Riyadh',weekday:'long'});
function numeric(format:Intl.DateTimeFormat,d:Date){const p=format.formatToParts(d);return ['day','month','year'].map(k=>p.find(x=>x.type===k)?.value??'').join('/');}
export function dualDate(value:Date|string){const d=typeof value==='string'?new Date(value+'T12:00:00+03:00'):value;if(!Number.isFinite(d.getTime()))return '';return numeric(hijri,d)+' هـ، الموافق '+numeric(gregorian,d)+' م';}
export function dualDay(value:string){const d=new Date(value+'T12:00:00+03:00');return Number.isFinite(d.getTime())?weekday.format(d)+'، '+dualDate(d):'';}
