// M26: dates are calendar days in the existing Saudi-date convention.
// UTC arithmetic on a date-only string avoids host timezone and DST shifts.
export type PeriodChoice={id:'today'|'yesterday'|'month';label:string;start:string;end:string};
export function periodChoices(today:string):PeriodChoice[]{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(today))return [];
 const d=new Date(today+'T00:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==today)return [];
 d.setUTCDate(d.getUTCDate()-1);
 const yesterday=d.toISOString().slice(0,10);
 return [{id:'today',label:'اليوم',start:today,end:today},{id:'yesterday',label:'أمس',start:yesterday,end:yesterday},{id:'month',label:'الشهر الميلادي الحالي',start:today.slice(0,7)+'-01',end:today}];
}
