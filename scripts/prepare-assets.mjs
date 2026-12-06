import {readFileSync,mkdirSync,writeFileSync,readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const encoded=[1,2,3].map(n=>readFileSync(new URL('../data/quran-part-0'+n+'.b64',import.meta.url),'utf8').trim()).join('');
const bytes=Buffer.from(encoded,'base64');
const surahs=JSON.parse(gunzipSync(bytes).toString('utf8'));
if(surahs.length!==114||surahs.reduce((n,s)=>n+s.ayahs.length,0)!==6236)throw Error('Invalid Quran data');
const folder=new URL('../public/assets/',import.meta.url);
mkdirSync(folder,{recursive:true});
for(const s of surahs)writeFileSync(new URL('surah-'+s.number+'.json',folder),JSON.stringify(s));
writeFileSync(new URL('quran-search.json',folder),JSON.stringify(surahs.flatMap(s=>s.ayahs.map(a=>({surah:s.number,ayah:a.numberInSurah,text:a.text})))));
console.log('Prepared 114 surahs / 6236 ayahs');

// Generate exact square install icons from the existing Mishkat brand mark.
import {PNG} from 'pngjs';
const mark=PNG.sync.read(readFileSync(new URL('../public/assets/mishkat-mark.png',import.meta.url)));
for(const size of [192,512]){const out=new PNG({width:size,height:size});const factor=Math.min(size*.82/mark.width,size*.82/mark.height),w=Math.max(1,Math.round(mark.width*factor)),h=Math.max(1,Math.round(mark.height*factor)),left=Math.floor((size-w)/2),top=Math.floor((size-h)/2);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const j=(y*size+x)*4;out.data[j]=16;out.data[j+1]=39;out.data[j+2]=33;out.data[j+3]=255;if(x>=left&&x<left+w&&y>=top&&y<top+h){const k=(Math.min(mark.height-1,Math.floor((y-top)/factor))*mark.width+Math.min(mark.width-1,Math.floor((x-left)/factor)))*4,a=mark.data[k+3]/255;for(let c=0;c<3;c++)out.data[j+c]=Math.round(mark.data[k+c]*a+out.data[j+c]*(1-a));}}writeFileSync(new URL('mishkat-icon-'+size+'.png',folder),PNG.sync.write(out));}

// Stable content version, shared by installed and browser clients. No user data.
const root=new URL('../',import.meta.url),hash=createHash('sha256');
function hashDir(relative){for(const item of readdirSync(new URL(relative+'/',root),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const p=relative+'/'+item.name;if(item.isDirectory())hashDir(p);else if(!/^(build-version\.generated\.ts|app-version\.json|mishkat-(?:icon|petrol-v2)-\d+\.png|quran-search\.json|surah-\d+\.json)$/.test(item.name)){hash.update(p);hash.update(readFileSync(new URL(p,root)));}}}
for(const dir of ['src','scripts','migrations','public','data'])hashDir(dir);
for(const p of ['public/sw.js','public/manifest.webmanifest','package.json','wrangler.jsonc'])hash.update(readFileSync(new URL(p,root)));
const version=hash.digest('hex').slice(0,20);
console.log('M109 expected build content hash: '+version);
writeFileSync(new URL('../src/lib/build-version.generated.ts',import.meta.url),'export const buildVersion='+JSON.stringify(version)+';\n');
writeFileSync(new URL('../public/app-version.json',import.meta.url),JSON.stringify({version}));
// Crisp petrol icon, drawn independently of legacy blue raster; safe inset for launchers.
const book=[[.18,.31],[.33,.27],[.5,.34],[.67,.27],[.82,.31],[.82,.66],[.67,.63],[.5,.72],[.33,.63],[.18,.66]];
function inside(x,y,pts){let yes=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function line(x,y,a,b,w){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<w;}
const rules=[[[.5,.34],[.5,.71]],...([.39,.47,.55].flatMap(y=>[[[.24,y-.025],[.43,y+.02]],[[.57,y+.02],[.76,y-.025]]]))];
for(const size of [192,512]){const png=new PNG({width:size,height:size});for(let y=0;y<size;y++)for(let x=0;x<size;x++){const q=[0,0,0];for(const dx of [.25,.75])for(const dy of [.25,.75]){const u=(x+dx)/size,v=(y+dy)/size;let c=[20,40,40];if(inside(u,v,book))c=[245,240,230];if(rules.some(([a,b])=>line(u,v,a,b,.008))&&inside(u,v,book))c=[22,85,87];if(line(u,v,[.31,.72],[.5,.81],.012)||line(u,v,[.5,.81],[.69,.72],.012))c=[181,233,224];if(Math.abs(u-.5)+Math.abs(v-.18)<.035)c=[181,233,224];for(let k=0;k<3;k++)q[k]+=c[k];}const i=(y*size+x)*4;for(let k=0;k<3;k++)png.data[i+k]=Math.round(q[k]/4);png.data[i+3]=255;}const icon=PNG.sync.write(png);writeFileSync(new URL('mishkat-petrol-v2-'+size+'.png',folder),icon);writeFileSync(new URL('mishkat-icon-'+size+'.png',folder),icon);}
