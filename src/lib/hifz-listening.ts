export type ListeningMode='single'|'sequence';
// An ended event first consumes the configured repetitions of the current ayah.
// Only continuous mode advances, and it must never exceed the selected range.
export function nextHifzAudio(mode:ListeningMode,ayah:number,end:number,remaining:number,repeat:number){
 if(![ayah,end,remaining,repeat].every(Number.isInteger)||ayah<1||ayah>end||remaining<1||repeat<1)return {action:'stop'} as const;
 if(remaining>1)return {action:'repeat',remaining:remaining-1} as const;
 if(mode==='sequence'&&ayah<end)return {action:'advance',ayah:ayah+1,remaining:repeat} as const;
 return {action:'stop'} as const;
}
