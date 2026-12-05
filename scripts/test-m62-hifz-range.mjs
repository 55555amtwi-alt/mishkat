import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/HifzRangeSummary.tsx');
const range=load(transpile('src/lib/hifz-range.ts'),n=>{throw Error(n)});
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/hifz-range')return range;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',{className:'ui-icon'},'•')};throw Error(n);};
const {HifzRangeSummary}=load(code,n=>resolve(React,n));
const h=React.createElement,props={surah:2,from:2,to:7,max:286};
const render=p=>renderToStaticMarkup(h(HifzRangeSummary,p));
assert.ok(render(props).includes('data-m62-count="6"'));assert.ok(render({...props,from:7,to:7}).includes('data-m62-count="1"'));
assert.ok(render({...props,from:1,to:286}).includes('data-m62-count="286"'));assert.ok(render({...props,to:287}).includes('data-m62-count="0"'));assert.ok(!render({...props,to:287}).includes('<progress'));
assert.ok(render({surah:108,from:1,to:3,max:3}).includes('value="3" max="3"'));
let effect,played=0,cleaned=0,cursor=0,cleanup;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {HifzRangeSummary:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(p){cleanup?.();cursor=0;invoke(p);refs[0].current={};cleanup=effect();}
step(props);assert.equal(played,0);step({...props,from:3,to:8});assert.equal(played,1);step({...props,to:287});assert.equal(cleaned,1);assert.equal(played,1);
const source=readFileSync('src/components/HifzReader.tsx','utf8');
for(const t of ['<HifzRangeSummary surah={surah} from={from} to={to} max={max}/>','data-m62-range=""','surahs.map(s=><option','options(1,max)','options(from,max)','setTo(t=>Math.max(n,t))','validHifzRange(from,n,max)','onClick={()=>setTo(from)}','setFrom(1);setTo(max);','aria-pressed={rangeValid&&from===to}','aria-pressed={rangeValid&&from===1&&to===max}','if(ready&&rangeValid){move(from);setStarted(true);}','disabled={!ready||!rangeValid}',"parts.map(p=>p.text).join('')!==canonical",'nextHifzAudio(kind,index.current,to,remaining.current,repeat)'])assert.ok(source.includes(t),t);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('div',{className:'hifz-range-card','data-m62-range':''},h('label',null,'السورة',h('select',null,h('option',null,'البقرة'))),h(HifzRangeSummary,props),h('div',{className:'actions hifz-range-shortcuts'},h('button',{className:'plain','aria-pressed':false},'آية واحدة'),h('button',{className:'plain','aria-pressed':false},'السورة كاملة')))));
const css=['src/mishkat.css','src/m62-hifz-range.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m62-cue]'),'count')};window.cancel=()=>stop?.();},motion);
 const cue=page.locator('[data-m62-cue]'),count=page.locator('[data-m62-exact]'),meter=page.locator('progress'),exact=await count.innerText();
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m62-cue]').dataset.m40Motion==='gsap');assert.equal(await count.innerText(),exact);await page.waitForFunction(()=>!document.querySelector('[data-m62-cue]').dataset.m40Motion);
  assert.equal(await meter.getAttribute('value'),'6');assert.equal(await meter.getAttribute('max'),'286');assert.equal(await count.innerText(),exact);
  for(const el of await page.locator('[data-m62-range],.m62-range-summary,select,button').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1;}));
  const button=page.getByRole('button',{name:'آية واحدة'});await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().height>=44));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m62-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m62-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');assert.equal(await count.innerText(),exact);
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M62 exact selection, native range meter, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
