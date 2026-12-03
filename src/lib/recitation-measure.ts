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

function fromIndex(i:number):Verse{const s=boundary(layout.surahFirst,i);return {surah:s+1,ayah:i-layout.surahFirst[s]+1};}
export function nextRange(last:Verse,pages:number,descending=false,limit?:{min:number;max:number}):Range|null{
 if(!Number.isInteger(pages)||pages<1||pages>604)return null;
 const first=verseIndex(last);let start=first+1;
 if(descending&&last.ayah===layout.surahCounts[last.surah-1]){if(last.surah<=1)return null;start=layout.surahFirst[last.surah-2];}
 if(start>=layout.ayahStarts.length)return null;const from=fromIndex(start);
 if(limit&&(from.surah<limit.min||from.surah>limit.max))return null;
 // A target of N faces means N consecutive physical pages from the first assigned verse.
 if(!descending){const target=Math.min(layout.pageStarts.length-1,boundary(layout.pageStarts,layout.ayahStarts[start])+pages-1);const endWord=layout.pageStarts[target+1]??layout.wordCount;let end=boundary(layout.ayahStarts,endWord-1);if(limit)end=Math.min(end,layout.surahFirst[limit.max-1]+layout.surahCounts[limit.max-1]-1);return {from,to:fromIndex(Math.max(start,end))};}
 // Reverse surah sequence, but verses within each surah remain in reading order.
 let remaining=pages,prevPage=-1,lastVerse=from;
 for(let n=from.surah;n>=(limit?.min??1);n--){let k=layout.surahFirst[n-1]+(n===from.surah?from.ayah-1:0),end=layout.surahFirst[n-1]+layout.surahCounts[n-1];for(;k<end;k++){const p=boundary(layout.pageStarts,layout.ayahStarts[k]);if(p!==prevPage){if(remaining===0)return {from,to:lastVerse};remaining--;prevPage=p;}lastVerse=fromIndex(k);}}
 return {from,to:lastVerse};
}

 // Count distinct physical Mushaf lines, not faces or screen wrapping. Keep complete verses;
 // a long boundary verse may exceed the target, and the final range may be shorter.
 export function nextRangeLines(last:Verse,lines:number,descending=false,limit?:{min:number;max:number}):Range|null{
 if(!Number.isInteger(lines)||lines<1||lines>9060)return null;
 let start=verseIndex(last)+1;
 if(descending&&last.ayah===layout.surahCounts[last.surah-1]){if(last.surah<=1)return null;start=layout.surahFirst[last.surah-2];}
 if(start>=layout.ayahStarts.length)return null;
 const from=fromIndex(start);if(limit&&(from.surah<limit.min||from.surah>limit.max))return null;
 const seen=new Set<number>();let to=from;
 const add=(i:number)=>{const [a,b]=wordInterval(i,i);for(let n=boundary(layout.lineStarts,a);n<=boundary(layout.lineStarts,b-1);n++)seen.add(n);to=fromIndex(i);return seen.size>=lines;};
 if(!descending){const end=limit?layout.surahFirst[limit.max-1]+layout.surahCounts[limit.max-1]:layout.ayahStarts.length;for(let i=start;i<end;i++)if(add(i))break;}
 else {outer:for(let surah=from.surah;surah>=(limit?.min??1);surah--){const first=layout.surahFirst[surah-1];for(let i=surah===from.surah?start:first;i<first+layout.surahCounts[surah-1];i++)if(add(i))break outer;}}
 return {from,to};
 }
 
export type QuranVerse={surah:number;ayah:number};
export type QuranRange={from:QuranVerse;to:QuranVerse};
export function pageForVerse(v:QuranVerse){return boundary(layout.pageStarts,layout.ayahStarts[verseIndex(v)])+1;}
export function rangeForPages(from:number,to:number):QuranRange|null{
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to>layout.pageStarts.length||from>to)return null;
 return {from:fromIndex(boundary(layout.ayahStarts,layout.pageStarts[from-1])),to:fromIndex(boundary(layout.ayahStarts,(layout.pageStarts[to]??layout.wordCount)-1))};
}
export function verseInRange(v:QuranVerse,r:QuranRange){
 const i=verseIndex(v),a=verseIndex(r.from),b=verseIndex(r.to);
 if(r.from.surah<=r.to.surah)return i>=a&&i<=b;
 return v.surah<=r.from.surah&&v.surah>=r.to.surah&&(v.surah!==r.from.surah||v.ayah>=r.from.ayah)&&(v.surah!==r.to.surah||v.ayah<=r.to.ayah);
}
export function normalizeQuranSearch(s:string,expandAlef=false){
 return (expandAlef?s.replace(/\u0670/g,'ا'):s).normalize('NFKD').replace(/[\p{M}\u0610-\u061A\u0640\u06D6-\u06ED\u08D3-\u08FF]/gu,'').replace(/[أإآٱ]/g,'ا').replace(/[ىی]/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
}

export function parseMushafPage(s:string){return /^\d{1,3}$/.test(s)&&Number(s)>=1&&Number(s)<=604?Number(s):NaN;}

export type LearningDirection='legacy'|'ascending'|'descending';
export function learningDirection(value:unknown):LearningDirection{return value==='ascending'||value==='descending'?value:'legacy';}
// A milestone keeps its existing reverse-surah sequence. Old accounts retain the previous inference until explicitly configured.
export function directionIsDescending(value:unknown,from:number,to:number,milestone=false){return milestone||learningDirection(value)==='descending'||(learningDirection(value)==='legacy'&&(from>to||to>=67));}
export function directionLabel(value:unknown){return learningDirection(value)==='ascending'?'من البقرة إلى الناس':learningDirection(value)==='descending'?'من الناس إلى البقرة':'غير محدد (السلوك السابق)';}
