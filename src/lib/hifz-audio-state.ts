// Read-only media status: never starts, seeks, repeats or marks a verse.
export type AudioPhase='idle'|'loading'|'playing'|'buffering'|'interrupted'|'error'|'completed';
export type AudioSignal='playing'|'waiting'|'stalled'|'pause'|'resolved';
type MediaSnapshot={paused:boolean;ended:boolean;readyState:number;src:string;currentSrc:string};
export function currentAudioSource(media:Pick<MediaSnapshot,'src'|'currentSrc'>,expected:string|null){
 return !!expected&&media.src===expected&&(!media.currentSrc||media.currentSrc===expected);
}
export function nextAudioPhase(signal:AudioSignal,media:MediaSnapshot,previous:AudioPhase,active:boolean,expected:string|null):AudioPhase|null{
 if(!active||!currentAudioSource(media,expected)||media.ended)return null;
 if(signal==='pause')return media.paused&&['playing','buffering','interrupted'].includes(previous)?'interrupted':null;
 if(signal==='waiting'||signal==='stalled'){
  if(media.paused||media.readyState>=3)return null;
  return previous==='loading'?'loading':'buffering';
 }
 if(signal==='resolved'&&media.paused)return 'interrupted';
 if(media.paused)return null;
 return media.readyState>=3?'playing':signal==='resolved'?'buffering':null;
}
