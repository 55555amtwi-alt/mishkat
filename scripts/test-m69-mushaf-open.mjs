import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/MushafDisclosure.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('svg',{className:'ui-icon'})};throw Error(n);};
const {MushafDisclosure}=load(code,n=>resolve(React,n)),{MushafPage,mushafImageState}=load(transpile('src/components/MushafPage.tsx'),n=>resolve(React,n)),h=React.createElement;
assert.equal(mushafImageState({complete:false,naturalWidth:0}),'loading');assert.equal(mushafImageState({complete:true,naturalWidth:0}),'error');assert.equal(mushafImageState({complete:true,naturalWidth:600}),'ready');
const render=(checked,hidden)=>renderToStaticMarkup(h(MushafDisclosure,{checked,hidden,onChange(){}}));
assert.ok(render(false,false).includes('data-m69-disclosure="closed"'));assert.ok(render(true,false).includes('data-m69-disclosure="open"'));assert.ok(render(true,true).includes('data-m69-disclosure="concealed"'));assert.ok(render(true,true).includes('عرض المصحف مؤجل'));
for(const page of [1,99,604]){const s=renderToStaticMarkup(h(MushafPage,{page}));assert.ok(s.includes('data-m69-page="'+page+'"'));assert.ok(s.includes('data-m69-page-state="loading"'));assert.ok(s.includes('https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/'+String(page).padStart(3,'0')+'.svg'));assert.ok(s.includes('loading="lazy"'));assert.ok(s.includes('referrerPolicy="no-referrer"'));assert.ok(s.includes('صفحة المصحف رقم '+page));}
let effect,played=0,cleaned=0,cursor=0,cleanup,changes=[];const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {MushafDisclosure:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(checked,hidden=false){cleanup?.();cursor=0;const el=invoke({checked,hidden,onChange:v=>changes.push(v)});refs[0].current={};cleanup=effect();return el.props.children[0].props.children[0];}
const input=step(false);assert.equal(played,0);input.props.onChange({target:{checked:true}});assert.deepEqual(changes,[true]);step(true);assert.equal(played,1);step(true,true);assert.equal(played,1);
const reader=readFileSync('src/components/HifzReader.tsx','utf8'),source=readFileSync('src/components/MushafPage.tsx','utf8');
for(const token of ['<MushafDisclosure checked={mushaf} hidden={hidden} onChange={setMushaf}/>','mushaf&&!hidden&&<MushafPage key={pages[surah-1][verse-1]||1} page={pages[surah-1][verse-1]||1}/>','[mushaf,setMushaf]=useState(false)','<AyahVisibilityButton','<HifzAudioStatus','nextHifzAudio(kind,index.current,to,remaining.current,repeat)'])assert.ok(reader.includes(token),token);
for(const token of ['<PageView key={page} page={page}/>','<PageAttempt key={attempt}','onRetry={()=>setAttempt(n=>n+1)}','onLoad={e=>setState(mushafImageState(e.currentTarget))}',"onError={()=>setState('error')}",'href={url} target="_blank" rel="noreferrer"','https://qurancomplex.gov.sa/mushaf-printing'])assert.ok(source.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study'},h(MushafDisclosure,{checked:true,hidden:false,onChange(){}}),h(MushafPage,{page:604}))));
const css=['src/mishkat.css','src/m69-mushaf-open.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.route('https://cdn.quran.ws/**',r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="white"/></svg>'}));
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m69-cue]'),'check')};window.cancel=()=>stop?.();},motion);
 const cue=page.locator('[data-m69-cue]'),checkbox=page.getByRole('checkbox',{name:'عرض صفحة المصحف'}),image=page.locator('.mushaf-page img');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m69-cue]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m69-cue]').dataset.m40Motion);
  assert.ok(await checkbox.isChecked());await checkbox.focus();assert.ok(await checkbox.evaluate(e=>e===document.activeElement));
  assert.equal(await image.evaluate(e=>getComputedStyle(e).transform),'none');assert.ok(await image.evaluate(e=>e.getBoundingClientRect().width<=600));
  for(const el of await page.locator('[data-m69-disclosure],.mushaf-page,.m69-page-status').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1;}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m69-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m69-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');
  assert.equal(await page.locator('[data-m69-page-cue] .ui-icon').evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M69 native disclosure, page source, image status, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
