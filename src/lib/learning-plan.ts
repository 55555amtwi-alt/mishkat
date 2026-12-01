import surahs from '../surahs.json';
import {nextRange,rangeFromStart} from './recitation-measure';
type Verse={surah:number;ayah:number};
type Limit={min:number;max:number};
export function parseLearningStart(raw:string|null|undefined):Verse|null{
 if(!raw)return null;
 const normalize=(v:string)=>v.normalize('NFKD').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).trim();
 const value=normalize(raw);const match=value.match(/^(?:سورة\s+)?(.+?)[،,:\s]+(?:الاية\s*)?(\d+)$/);
 if(!match)return null;const name=match[1].trim(),ayah=Number(match[2]);
 const s=surahs.find(s=>normalize(s.name).replace(/^سورة\s+/,'')===name.replace(/^سورة\s+/,'')||String(s.number)===name);
 return s&&Number.isInteger(ayah)&&ayah>=1&&ayah<=s.count?{surah:s.number,ayah}:null;
}
export function plannedRange(last:{from:number;to:number;ayah:number}|null,start:Verse|null,pages:number,direction:string|null|undefined,limit?:Limit){
 const descending=!!limit||(direction==='descending'?true:direction==='ascending'?false:last?last.from>last.to||last.to>=67:false);
 return last?nextRange({surah:last.to,ayah:last.ayah},pages,descending,limit):start?rangeFromStart(start,pages,descending,limit):null;
}
