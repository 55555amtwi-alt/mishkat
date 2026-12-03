// Existing approved sources only. Do not accept arbitrary audio URLs or silently substitute a reciter.
export const HIFZ_RECITERS=[
 {id:'ar.husary',name:'محمود خليل الحصري',description:'مرتل',bitrate:64},
 {id:'ar.alafasy',name:'مشاري راشد العفاسي',description:'مرتل',bitrate:128},
] as const;
export type HifzReciterId=typeof HIFZ_RECITERS[number]['id'];
export const DEFAULT_HIFZ_RECITER:HifzReciterId='ar.husary';
export function getHifzReciter(id:string){return HIFZ_RECITERS.find(r=>r.id===id);}
export function hifzAudioUrl(id:string,ayah:number):string|null{
 const reciter=getHifzReciter(id);
 if(!reciter||!Number.isInteger(ayah)||ayah<1||ayah>6236)return null;
 return 'https://cdn.islamic.network/quran/audio/'+reciter.bitrate+'/'+reciter.id+'/'+ayah+'.mp3';
}
