import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const encoded=[1,2,3].map(n=>readFileSync(new URL('../data/quran-part-0'+n+'.b64',import.meta.url),'utf8').trim()).join('');
const bytes=Buffer.from(encoded,'base64');
const surahs=JSON.parse(gunzipSync(bytes).toString('utf8'));
if(surahs.length!==114||surahs.reduce((n,s)=>n+s.ayahs.length,0)!==6236)throw Error('Invalid Quran data');
const folder=new URL('../public/assets/',import.meta.url);
mkdirSync(folder,{recursive:true});
for(const s of surahs)writeFileSync(new URL('surah-'+s.number+'.json',folder),JSON.stringify(s));
console.log('Prepared 114 surahs / 6236 ayahs');

// Generate exact square install icons from the existing Mishkat brand mark.
import {PNG} from 'pngjs';
const mark=PNG.sync.read(readFileSync(new URL('../public/assets/mishkat-mark.png',import.meta.url)));
for(const size of [192,512]){const out=new PNG({width:size,height:size});const factor=Math.min(size*.82/mark.width,size*.82/mark.height),w=Math.max(1,Math.round(mark.width*factor)),h=Math.max(1,Math.round(mark.height*factor)),left=Math.floor((size-w)/2),top=Math.floor((size-h)/2);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const j=(y*size+x)*4;out.data[j]=16;out.data[j+1]=39;out.data[j+2]=33;out.data[j+3]=255;if(x>=left&&x<left+w&&y>=top&&y<top+h){const k=(Math.min(mark.height-1,Math.floor((y-top)/factor))*mark.width+Math.min(mark.width-1,Math.floor((x-left)/factor)))*4,a=mark.data[k+3]/255;for(let c=0;c<3;c++)out.data[j+c]=Math.round(mark.data[k+c]*a+out.data[j+c]*(1-a));}}writeFileSync(new URL('mishkat-icon-'+size+'.png',folder),PNG.sync.write(out));}
