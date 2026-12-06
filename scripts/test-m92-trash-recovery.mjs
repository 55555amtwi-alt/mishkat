import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/TrashSummary.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15'}))};throw Error(n)});return ex;};
const {TrashSummary:C,trashSummaryState}=load(React);
assert.equal(trashSummaryState(true,false,false),'loading');assert.equal(trashSummaryState(false,true,true),'restoring');assert.equal(trashSummaryState(false,false,true),'stale');assert.equal(trashSummaryState(false,false,false),'ready');
for(const state of ['loading','restoring','stale','ready']){const s=renderToStaticMarkup(h(C,{kind:'account',count:0,state}));assert.equal(s.includes('m92-trash-count'),state==='ready');assert.equal(s.includes('عدد العناصر في القائمة المحمّلة'),state==='ready');}
let previous={current:null},cue={current:{}},i=0,effects=[],calls=0,listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[cue,previous][i++],useEffect:f=>effects.push(f)};
const F=load(fake,()=>{calls++;return ()=>{};}).TrashSummary;
let cleanup;function commit(kind,count,state){i=0;effects=[];F({kind,count,state});cleanup?.();cleanup=effects[0]();}
commit('account',0,'loading');assert.equal(calls,0);commit('account',2,'ready');assert.equal(calls,1);commit('account',2,'ready');assert.equal(calls,1);commit('account',1,'restoring');assert.equal(calls,1);commit('account',1,'stale');assert.equal(calls,1);commit('account',1,'ready');assert.equal(calls,2);commit('circle',1,'ready');assert.equal(calls,3);cleanup?.();delete global.document;
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form','data-m44-trash':''},h(C,{kind:'account',count:12,state:'ready'}),h('div',{className:'actions'},h('button',{className:'plain','aria-pressed':true},'استرجاع الحسابات'),h('button',{className:'plain'},'استرجاع الحلقات')),h('article',{className:'staff-person','data-m44-row':''},h('button',{className:'primary',disabled:true},'استرجاع')),h(C,{kind:'circle',count:0,state:'stale'}))));
const src=readFileSync('src/components/TrashPanel.tsx','utf8'),server=readFileSync('src/lib/trash.functions.ts','utf8');
for(const token of ['<TrashSummary kind={kind} count={visible.length} state={trashSummaryState(loading,pending!==null,needsReload)}/>','runTrashRestore(()=>restoreTrash','window.confirm','r.expires_at<=Date.now()','disabled={busy||needsReload||r.expires_at<=Date.now()}','<RestoreFeedback outcome={outcome}/>','result.rows!==undefined','setNeedsReload(true)','٣٠ يومًا','للمالك فقط'])assert.ok(src.includes(token),token);
assert.ok(server.includes("if(a.role!=='owner')throw Error('Unauthorized')"));assert.ok(server.includes('expires_at>?'));assert.ok(server.includes("z.literal('استرجاع')"));
const css=['src/mishkat.css','src/m92-trash-recovery.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m92-trash-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m92-trash-cue').first();
  await page.waitForFunction(()=>document.querySelector('.m92-trash-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m92-trash-cue').dataset.m40Motion);
  assert.equal(await page.locator('[data-m92-state=stale] .m92-trash-count').count(),0);assert.ok(await page.getByRole('button',{name:'استرجاع',exact:true}).isDisabled());
  for(const el of await page.locator('.m92-trash-summary,[data-m44-trash] button').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,h:r.height,w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44),JSON.stringify({width,theme,...g}));}
  const b=page.getByRole('button',{name:'استرجاع الحسابات'});await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m92-trash-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m92-trash-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M92 trash loaded list, stale guard, RTL, focus, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
