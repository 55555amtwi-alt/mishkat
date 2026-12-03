export type ListeningMode='single'|'sequence';
export const MIN_HIFZ_REPEAT=1,MAX_HIFZ_REPEAT=20;
export const HIFZ_REPEAT_PRESETS=[1,2,3,5,7,10] as const;
export function validHifzRepeat(value:number){return Number.isInteger(value)&&value>=MIN_HIFZ_REPEAT&&value<=MAX_HIFZ_REPEAT;}
export function boundedHifzRepeat(value:number){return Number.isFinite(value)?Math.min(MAX_HIFZ_REPEAT,Math.max(MIN_HIFZ_REPEAT,Math.round(value))):3;}

// An ended event first consumes the configured repetitions of the current ayah.
// Only continuous mode advances, and it must never exceed the selected range.
export function nextHifzAudio(mode:ListeningMode,ayah:number,end:number,remaining:number,repeat:number){
 if(![ayah,end,remaining,repeat].every(Number.isInteger)||ayah<1||ayah>end||remaining<1||!validHifzRepeat(repeat)||remaining>repeat)return {action:'stop'} as const;
 if(remaining>1)return {action:'repeat',remaining:remaining-1} as const;
 if(mode==='sequence'&&ayah<end)return {action:'advance',ayah:ayah+1,remaining:repeat} as const;
 return {action:'stop'} as const;
}
