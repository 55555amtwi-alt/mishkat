import {normalizeDigits} from './normalize';
export const milestoneRanges=[
 {number:1,start:114,end:67,startName:'الناس',endName:'الملك'},
 {number:2,start:66,end:52,startName:'التحريم',endName:'الطور'},
 {number:3,start:51,end:42,startName:'الذاريات',endName:'الشورى'},
 {number:4,start:41,end:36,startName:'فصلت',endName:'يس'},
 {number:5,start:35,end:29,startName:'فاطر',endName:'العنكبوت'},
 {number:6,start:28,end:24,startName:'القصص',endName:'النور'},
 {number:7,start:23,end:19,startName:'المؤمنون',endName:'مريم'},
 {number:8,start:18,end:15,startName:'الكهف',endName:'الحجر'},
 {number:9,start:14,end:11,startName:'إبراهيم',endName:'هود'},
 {number:10,start:10,end:8,startName:'يونس',endName:'الأنفال'},
 {number:11,start:7,end:7,startName:'الأعراف',endName:'الأعراف'},
 {number:12,start:6,end:5,startName:'الأنعام',endName:'المائدة'},
 {number:13,start:4,end:4,startName:'النساء',endName:'النساء'},
 {number:14,start:3,end:3,startName:'آل عمران',endName:'آل عمران'},
 {number:15,start:2,end:2,startName:'البقرة',endName:'البقرة'},
] as const;
export type MilestoneRange=typeof milestoneRanges[number];
export function milestoneFor(label:string|null|undefined){
 if(!label)return undefined;
 const m=normalizeDigits(label).match(/^المرحلية\s*(\d{1,2})$/);
 return m?milestoneRanges.find(r=>r.number===Number(m[1])):undefined;
}
export const rangeText=(r:MilestoneRange)=>r.start===r.end?'سورة '+r.startName+' كاملة':'من سورة '+r.startName+' إلى نهاية سورة '+r.endName;
