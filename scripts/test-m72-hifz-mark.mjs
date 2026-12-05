import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const jsx=await import('react/jsx-runtime'),h=React.createElement,code=transpile('src/components/HifzMarkActions.tsx'),motion=transpile('src/lib/account-selection-motion.ts');
const load=(react,bind)=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='./Ui')return {UiIcon:({name})=>h('svg',{className:'ui-icon','data-icon':name,'aria-hidden':true})};if(n==='../lib/account-selection-motion')return {bindSelectionMotion:bind};if(n.endsWith('.css'))return {};throw Error(n)});return ex.HifzMarkActions;};
const C=load(React,()=>{throw Error('SSR should not animate')});
const base={verseKey:'112:2',saving:false,disabled:false,feedback:null,notice:'',demo:false,onMark(){}};
const props=(phase,action='memorized',key='112:2')=>({...base,saving:phase==='pending',feedback:{phase,action,key},notice:phase==='success'?'تم حفظ تقدم الآية.':phase==='error'?'تعذر حفظ التقدم.':''});
const render=p=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study'},h(C,p))));
for(const action of ['memorized','review','none']){
 const pending=render(props('pending',action)),ok=render(props('success',action)),fail=render(props('error',action));
 assert.equal((pending.match(/disabled=""/g)||[]).length,3);assert.ok(pending.includes('data-m72-status="pending"'));assert.ok(!pending.includes('data-icon="check"'));
 assert.ok(ok.includes('data-m72-result="'+action+'"'));assert.ok(ok.includes('data-icon="check"'));assert.ok(ok.includes('تم حفظ تقدم الآية.'));
 assert.ok(fail.includes('role="alert"'));assert.ok(!fail.includes('data-icon="check"'));
 assert.ok(!render(props('success',action,'112:3')).includes('data-m72-status='));
 assert.ok(render(props('pending',action,'112:3')).includes('جارٍ إكمال عملية لآية أخرى'));
}
assert.ok(!render({...props('success'),notice:''}).includes('data-m72-status='));
assert.ok(render({...props('success'),demo:true,notice:'تمت المحاكاة فقط — لم يحفظ أي سجل.'}).includes('تمت المحاكاة فقط — لم يحفظ أي سجل.'));
let effect,played=0,cleaned=0,cleanup;const ref={current:{}};
const Invoke=load({...React,useRef:()=>ref,useEffect:fn=>{effect=fn;}},()=>{played++;return()=>cleaned++;});
for(const p of [props('pending'),props('error'),props('success','memorized','112:3'),props('success'),props('pending')]){cleanup?.();Invoke(p);cleanup=effect();}
assert.equal(played,1);assert.equal(cleaned,1);
const source=readFileSync('src/components/HifzReader.tsx','utf8');
for(const token of ['if(busy.current||!current)return','const key=surah+\':\'+verse','const writer=demo?onDemoMark:onMark','await writer(surah,verse,state)',"setMarkFeedback({key,action:state,phase:'success'})","setMarkFeedback({key,action:state,phase:'error'})",'<HifzMarkActions verseKey={surah+\':\'+verse}', 'busy.current=false;if(live.current)setSaving(false)'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m72-hifz-mark.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(render(props('success','review')));await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m72-cue]'),'check')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m72-cue]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m72-cue]').dataset.m40Motion);
  const group=page.getByRole('group',{name:'علامة تقدم الآية'}),review=group.getByRole('button',{name:'تحتاج مراجعة',exact:true});
  await review.focus();assert.ok(await review.evaluate(e=>e===document.activeElement));
  assert.equal(await group.getByRole('button').count(),3);
  for(const el of await page.locator('.m72-mark-panel,.m72-mark-actions button,.m72-mark-status').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&(e.tagName!=='BUTTON'||r.height>=44)}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m72-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m72-cue]').dataset.m40Motion);assert.equal(await page.locator('[data-m72-cue]').evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await page.locator('[data-m72-cue]').getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
  console.log('M72 scoped confirmed mark, three actions, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
