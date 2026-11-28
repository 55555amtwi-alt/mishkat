import layout from '../quran-layout.json';
type Verse={surah:number;ayah:number};
type Range={from:Verse;to:Verse};
function boundary(a:number[],x:number){let lo=0,hi=a.length;while(lo<hi){const mid=(lo+hi)>>>1;if(a[mid]<=x)lo=mid+1;else hi=mid;}return lo-1;}
function verseIndex(v:Verse){if(!Number.isInteger(v.surah)||!Number.isInteger(v.ayah)||v.surah<1||v.surah>114||v.ayah<1||v.ayah>layout.surahCounts[v.surah-1])throw Error('Invalid verse');return layout.surahFirst[v.surah-1]+v.ayah-1;}
function wordInterval(first:number,last:number):[number,number]{return [layout.ayahStarts[first],layout.ayahStarts[last+1]??layout.wordCount];}
export function measureRecitation(range:Range){
 const f=verseIndex(range.from),t=verseIndex(range.to),intervals:[number,number][]=[];
 if(range.from.surah<=range.to.surah){if(f>t)throw Error('Invalid verse order');intervals.push(wordInterval(f,t));}
 else {for(let n=range.from.surah;n>=range.to.surah;n--){const first=layout.surahFirst[n-1],last=first+layout.surahCounts[n-1]-1;intervals.push(wordInterval(n===range.from.surah?f:first,n===range.to.surah?t:last));}}
 intervals.sort((a,b)=>a[0]-b[0]);const merged:[number,number][]=[];for(const pair of intervals){const last=merged[merged.length-1];if(last&&last[1]>=pair[0])last[1]=Math.max(last[1],pair[1]);else merged.push([...pair]);}
 const lines=new Set<number>();let pages=0;
 for(const [start,end] of merged){for(let line=boundary(layout.lineStarts,start);line<=boundary(layout.lineStarts,end-1);line++)lines.add(line);}
 for(let p=0;p<layout.pageStarts.length;p++){const start=layout.pageStarts[p],end=layout.pageStarts[p+1]??layout.wordCount;if(merged.some(r=>r[0]<=start&&r[1]>=end))pages++;}
 return {lines:lines.size,pages};
}
export function measuredEntry<T extends {from_surah:number|null;from_ayah:number|null;to_surah:number|null;to_ayah:number|null;lines:number|null;pages:number|null}>(row:T):T{
 if(row.from_surah==null||row.from_ayah==null||row.to_surah==null||row.to_ayah==null)return {...row,lines:null,pages:null};
 try{return {...row,...measureRecitation({from:{surah:row.from_surah,ayah:row.from_ayah},to:{surah:row.to_surah,ayah:row.to_ayah}})};}catch{return {...row,lines:null,pages:null};}
}
