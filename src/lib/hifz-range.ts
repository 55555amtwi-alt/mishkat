// Range validation uses the count of the selected surah, not a global maximum.
export function validHifzRange(from:number,to:number,count:number){return Number.isInteger(count)&&count>0&&Number.isInteger(from)&&Number.isInteger(to)&&from>=1&&from<=to&&to<=count;}
export function initialHifzRange(surah:number,ayah:number,counts:number[]){
 const safeSurah=Number.isInteger(surah)&&surah>=1&&surah<=counts.length?surah:1;
 const max=counts[safeSurah-1];
 const from=validHifzRange(ayah,ayah,max)?ayah:1;
 return {surah:safeSurah,from,to:max};
}
