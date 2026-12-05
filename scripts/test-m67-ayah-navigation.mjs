import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/HifzAyahPosition.tsx');
const range=load(transpile('src/lib/hifz-range.ts'),n=>{throw Error(n);});
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/hifz-range')return range;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('svg',{className:'ui-icon'})};throw Error(n);};
const {HifzAyahPosition,ayahPosition}=load(code,n=>resolve(React,n)),h=React.createElement;
assert.deepEqual(ayahPosition(2,2,3,4),{position:1,total:2});assert.deepEqual(ayahPosition(3,2,3,4),{position:2,total:2});
assert.deepEqual(ayahPosition(286,286,286,286),{position:1,total:1});
for(const args of [[1,2,3,4],[4,2,3,4],[2,3,2,4],[2,2,5,4],[2.5,2,3,4]])assert.equal(ayahPosition(...args),null);
const props={surah:112,verse:2,from:2,to:3,max:4};
const render=p=>renderToStaticMarkup(h(HifzAyahPosition,{...props,...p}));
assert.ok(render({}).includes('data-m67-position="1"'));assert.ok(render({verse:3}).includes('data-m67-position="2"'));assert.ok(!render({verse:4}).includes('data-m67-position='));
let effect,played=0,cleaned=0,cursor=0,cleanup;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {HifzAyahPosition:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(p){cleanup?.();cursor=0;invoke({...props,...p});refs[0].current={};cleanup=effect();}
step({});assert.equal(played,0);step({verse:3});assert.equal(played,1);step({verse:2});assert.equal(cleaned,1);assert.equal(played,2);step({verse:4});assert.equal(played,2);step({surah:113,verse:3});assert.equal(played,2);step({surah:113,verse:2});assert.equal(played,3);
const source=readFileSync('src/components/HifzReader.tsx','utf8');
for(const token of ['<HifzAyahPosition surah={surah} verse={verse} from={from} to={to} max={max}/>','data-m67-navigation=""','disabled={verse<=from} onClick={()=>move(verse-1)}','disabled={verse>=to} onClick={()=>move(verse+1)}','if(!validHifzRange(n,n,max)||n<from||n>to)return;stop();setVerse(n);index.current=n;setHidden(false);setNotice(\'\');','index.current=n;setVerse(n);expectedSource.current=url','nextHifzAudio(kind,index.current,to,remaining.current,repeat)','setCompletedRepeats(0);void playAt(next.ayah,token)','!a.ended','<HifzRepeatProgress','<HifzAudioStatus','current.text','mushaf&&!hidden'])assert.ok(source.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study'},h('div',{className:'stats'},h(HifzAyahPosition,props),h('article',null,h('small',null,'النطاق'),h('strong',null,'٢ – ٣'))),h('section',{className:'reader'},h('div',{className:'quran-text'},'نص تجريبي لاختبار الواجهة فقط'),h('div',{className:'actions','data-m67-navigation':''},h('button',{className:'plain',disabled:true},'السابقة'),h('button',{className:'plain'},'إخفاء للتسميع'),h('button',{className:'plain'},'التالية'))))));
const css=['src/mishkat.css','src/m67-ayah-navigation.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m67-cue]'),'count')};window.cancel=()=>stop?.();},motion);
 const cue=page.locator('[data-m67-cue]'),position=page.locator('[data-m67-position]'),quran=page.locator('.quran-text');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m67-cue]').dataset.m40Motion==='gsap');assert.equal(await quran.evaluate(e=>getComputedStyle(e).transform),'none');await page.waitForFunction(()=>!document.querySelector('[data-m67-cue]').dataset.m40Motion);
  assert.equal(await position.getAttribute('data-m67-position'),'1');assert.equal(await position.getAttribute('data-m67-total'),'2');assert.ok(await page.getByRole('button',{name:'السابقة',exact:true}).isDisabled());
  for(const el of await page.locator('[data-m67-position],[data-m67-navigation], [data-m67-navigation]>button').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&(e.tagName!=='BUTTON'||r.height>=44);}));
  const next=page.getByRole('button',{name:'التالية',exact:true});await next.focus();assert.ok(await next.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m67-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m67-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M67 exact verse position, bounds, static Quran area, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
