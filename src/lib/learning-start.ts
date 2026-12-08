import surahs from '../surahs.json';
export type LearningStart={surah:number;ayah:number};
export const learningStartSurahs=surahs;
export function validLearningStart(value:unknown):value is LearningStart{
 if(!value||typeof value!=='object')return false;
 const v=value as LearningStart;
 return Number.isInteger(v.surah)&&v.surah>=1&&v.surah<=114&&Number.isInteger(v.ayah)&&v.ayah>=1&&v.ayah<=surahs[v.surah-1].count;
}
// Keep the existing display-compatible text storage; no migration of historical strings.
export function formatLearningStart(value:LearningStart):string{
 if(!validLearningStart(value))throw Error('Invalid learning start');
 return surahs[value.surah-1].name+'، الآية '+value.ayah;
}
export function parseLearningStart(value:string):LearningStart|null{
 const match=/^(.+)، الآية ([1-9][0-9]{0,2})$/.exec(value);
 if(!match)return null;
 const surah=surahs.find(s=>s.name===match[1]);
 if(!surah)return null;
 const v={surah:surah.number,ayah:Number(match[2])};
 return validLearningStart(v)&&formatLearningStart(v)===value?v:null;
}
export function learningStartSelection(surah:number,ayah:number):string{
 const v={surah,ayah};return validLearningStart(v)?formatLearningStart(v):'';
}
