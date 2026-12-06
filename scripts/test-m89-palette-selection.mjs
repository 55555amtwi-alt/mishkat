import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/PaletteSelectionSummary.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5'}))};throw Error(n)});return ex;};
const {PaletteSelectionSummary:C,paletteSelectionState}=load(React);
assert.equal(paletteSelectionState('p11','p11'),'saved');assert.equal(paletteSelectionState('p12','p11'),'draft');assert.equal(paletteSelectionState('p12',undefined),'unknown');
let prev={current:'p11'},cue={current:{}},i=0,effects=[],calls=0,listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[cue,prev][i++],useEffect:f=>effects.push(f)};
const F=load(fake,()=>{calls++;return ()=>{};}).PaletteSelectionSummary;
let cleanup;function commit(selected,saved){i=0;effects=[];F({selected,saved,name:'هوية تجريبية',children:null});cleanup?.();cleanup=effects[0]();}
commit('p11','p11');assert.equal(calls,0);commit('p12','p11');assert.equal(calls,1);commit('p12','p12');assert.equal(calls,1);commit('p12','p12');assert.equal(calls,1);cleanup?.();delete global.document;
const frame=(selected,saved)=>h(C,{selected,saved,name:'هوية تجريبية '+ 'أ'.repeat(40)},h('div',{'data-m89-fixture':''},'نهاري · ليلي'));
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},frame('p12','p11'),frame('p11','p11')));
assert.ok(html.includes('data-m89-state="draft"')&&html.includes('data-m89-state="saved"')&&html.includes('معاينة فقط — لم تُحفظ بعد'));
const source=readFileSync('src/components/PaletteSettings.tsx','utf8');
for(const token of ['<PaletteSelectionSummary key={target} selected={selected} saved={savedPalette}','<Pair id={selected}/>','savePersonalPalette({data:id})','savePalette({data:{target,palette:id}})','applyPalette(result.palette)','settings.editable','settings.owner','window.confirm','paletteTokens(id,mode)','setSelected(p.id)','selected!==savedPalette','savePersonalPalette({data:null})','perPage=8'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m89-palette-selection.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m89-palette-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m89-palette-cue').first();
  await page.waitForFunction(()=>document.querySelector('.m89-palette-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m89-palette-cue').dataset.m40Motion);
  assert.deepEqual(await page.locator('[data-m89-fixture]').allTextContents(),['نهاري · ليلي','نهاري · ليلي']);
  for(const el of await page.locator('.m89-palette-summary,.m89-palette-head').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));}
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m89-palette-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m89-palette-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M89 palette draft/saved, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
