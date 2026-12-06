import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/LayoutMotionPreview.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};throw Error(n)});return ex;};
const {LayoutMotionPreview:C,LayoutSelectionStatus:S,layoutSelectionState}=load(React);
assert.equal(layoutSelectionState('modern','classic'),'draft');assert.equal(layoutSelectionState('modern','modern'),'saved');assert.equal(layoutSelectionState('modern',undefined),'unknown');
assert.ok(renderToStaticMarkup(h(S,{selected:'classic',saved:'classic',all:true})).includes('قد توجد تخصيصات للجهات'));
let previous={current:false},cue={current:{}},i=0,effects=[],calls=0,listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[cue,previous][i++],useEffect:f=>effects.push(f)};
const F=load(fake,()=>{calls++;return ()=>{};}).LayoutMotionPreview;
let cleanup;function commit(selected){i=0;effects=[];F({id:'modern',selected});cleanup?.();cleanup=effects[0]();}
commit(false);assert.equal(calls,0);commit(true);assert.equal(calls,1);commit(true);assert.equal(calls,1);commit(false);assert.equal(calls,1);commit(true);assert.equal(calls,2);cleanup?.();delete global.document;
const ids=['classic','modern','compact','minimal'];
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'layout-library'},h(S,{selected:'modern',saved:'classic'}),h('div',{className:'layout-choices'},ids.map(id=>h('article',{key:id,className:'layout-choice'+(id==='modern'?' chosen':'')},h('button',{className:'plain layout-select','aria-pressed':id==='modern',disabled:id==='minimal'},h(C,{id,selected:id==='modern'}),h('strong',null,id))))))));
assert.equal((html.match(/data-m90-selected="yes"/g)||[]).length,1);assert.ok(html.includes('data-m90-state="draft"'));
const source=readFileSync('src/components/PaletteSettings.tsx','utf8');
for(const token of ['<LayoutMotionPreview key={target+\':\'+l.id} id={l.id} selected={layout===l.id}/>','<LayoutSelectionStatus selected={layout} saved={savedLayout} all={target===\'all\'}/>','aria-pressed={layout===l.id}','onClick={()=>setLayout(l.id)}','await saveLayout({data:{target,layout:id}})','applyLayout(result.layout)','settings.editable&&target!==\'self\'','target===\'all\'&&!window.confirm','savePersonalPalette','<PaletteSelectionSummary','siteLayouts.map'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m90-layout-selection.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m90-selected=yes]'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('[data-m90-selected=yes]');
  await page.waitForFunction(()=>document.querySelector('[data-m90-selected=yes]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m90-selected=yes]').dataset.m40Motion);
  assert.equal(await page.locator('[data-m90-selected=no][data-m40-motion]').count(),0);
  for(const el of await page.locator('.layout-choice,.layout-select,.m90-layout-status').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,h:r.height,w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44),JSON.stringify({width,theme,...g}));}
  const b=page.getByRole('button',{name:'modern'});await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));assert.equal(await b.getAttribute('aria-pressed'),'true');assert.ok(await page.getByRole('button',{name:'minimal'}).isDisabled());
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m90-selected=yes]').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m90-selected=yes]').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M90 layouts, draft/saved, RTL, focus, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
