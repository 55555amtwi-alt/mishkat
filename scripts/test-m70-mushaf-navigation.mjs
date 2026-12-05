import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/MushafPage.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('svg',{className:'ui-icon'})};throw Error(n);};
const {MushafPage,MushafNavigation,validMushafPage,stepMushafPage,MUSHAF_PAGE_COUNT}=load(code,n=>resolve(React,n)),h=React.createElement;
assert.equal(MUSHAF_PAGE_COUNT,604);
for(let page=1;page<=604;page++){assert.ok(validMushafPage(page));assert.equal(stepMushafPage(page,-1),Math.max(1,page-1));assert.equal(stepMushafPage(page,1),Math.min(604,page+1));}
for(const page of [0,605,-1,1.5,Infinity,NaN])assert.equal(validMushafPage(page),false);
assert.equal(stepMushafPage(300,0),300);
const mapping=JSON.parse(readFileSync('src/quran-pages.json','utf8'));assert.equal(mapping.length,114);assert.equal(Math.min(...mapping.flat()),1);assert.equal(Math.max(...mapping.flat()),604);assert.ok(mapping.flat().every(validMushafPage));
const render=page=>renderToStaticMarkup(h(MushafPage,{page}));
for(const page of [1,300,604]){const s=render(page);assert.ok(s.includes('data-m70-anchor="'+page+'"'));assert.ok(s.includes('data-m70-current="'+page+'"'));assert.ok(s.includes('data-m69-page="'+page+'"'));assert.ok(s.includes('https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/'+String(page).padStart(3,'0')+'.svg'));}
assert.ok(!render(605).includes('<img'));
let effect,played=0,cleaned=0,cursor=0,cleanup;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {MushafNavigation:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(page){cleanup?.();cursor=0;invoke({page,anchor:300,onStep(){},onReturn(){}});refs[0].current={};cleanup=effect();}
step(300);assert.equal(played,0);step(301);assert.equal(played,1);step(300);assert.equal(cleaned,1);assert.equal(played,2);
const reader=readFileSync('src/components/HifzReader.tsx','utf8'),source=readFileSync('src/components/MushafPage.tsx','utf8');
for(const token of ['mushaf&&!hidden&&<MushafPage key={pages[surah-1][verse-1]||1} page={pages[surah-1][verse-1]||1}/>','<MushafDisclosure checked={mushaf} hidden={hidden} onChange={setMushaf}/>','<HifzAudioStatus','nextHifzAudio(kind,index.current,to,remaining.current,repeat)'])assert.ok(reader.includes(token),token);
for(const token of ['<MushafBrowser key={page} anchor={page}/>','const [page,setPage]=useState(anchor)','setPage(p=>stepMushafPage(p,direction))','onReturn={()=>setPage(anchor)}','<PageView key={page} page={page}/>','<PageAttempt key={attempt}','onRetry={()=>setAttempt(n=>n+1)}','disabled={page<=1}','disabled={page>=MUSHAF_PAGE_COUNT}','disabled={page===anchor}'])assert.ok(source.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study'},h(MushafNavigation,{page:604,anchor:603,onStep(){},onReturn(){}}),h(MushafPage,{page:1}))));
const css=['src/mishkat.css','src/m69-mushaf-open.css','src/m70-mushaf-navigation.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.route('https://cdn.quran.ws/**',r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="white"/></svg>'}));
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m70-cue]'),'count')};window.cancel=()=>stop?.();},motion);
 const nav=page.locator('[data-m70-navigation]').first(),first=page.locator('[data-m70-navigation]').last(),cue=nav.locator('[data-m70-cue]'),image=page.locator('.mushaf-page img');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m70-cue]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m70-cue]').dataset.m40Motion);
  assert.equal(await nav.locator('[data-m70-current]').getAttribute('data-m70-current'),'604');assert.ok(await nav.getByRole('button',{name:'الصفحة التالية',exact:true}).isDisabled());assert.ok(await first.getByRole('button',{name:'الصفحة السابقة',exact:true}).isDisabled());assert.ok(await first.getByRole('button',{name:'العودة إلى صفحة الآية',exact:true}).isDisabled());
  const previous=nav.getByRole('button',{name:'الصفحة السابقة',exact:true});await previous.focus();assert.ok(await previous.evaluate(e=>e===document.activeElement));
  assert.equal(await image.evaluate(e=>getComputedStyle(e).transform),'none');
  for(const el of await page.locator('[data-m70-navigation],[data-m70-navigation] button,.m70-mushaf-browser').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&(e.tagName!=='BUTTON'||r.height>=44);}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m70-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m70-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M70 bounded page navigation, image identity, native focus, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
