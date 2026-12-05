import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/lib/milestone-card-motion.ts'),ex={};new Function('exports','require',code)(ex,()=>({}));
assert.deepEqual(ex.freshMilestoneIds(null,['a','b']),['a','b']);assert.deepEqual(ex.freshMilestoneIds(new Set(['a','b']),['b','a']),[]);assert.deepEqual(ex.freshMilestoneIds(new Set(['a','b']),['b','c']),['c']);
const jsx=await import('react/jsx-runtime'),h=React.createElement,comp={};
new Function('exports','require',transpile('src/components/MilestoneCards.tsx'))(comp,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/milestone-card-motion')return ex;if(n.endsWith('.css'))return {};throw Error(n)});
const render=()=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h(comp.MilestoneCards,{ids:['a','b']},['a','b'].map(id=>h('article',{key:id,className:'staff-person exam-card','data-m81-id':id},h('b',null,'طالب تجريبي'),h('small',null,'المرحلية ١ '+ 'A'.repeat(100)),h('span',{className:'status-pill excused'},'مراجعة فقط'),h('button',{className:'plain'},'حفظ نتيجة الاختبار'))))));
assert.ok(render().includes('data-m81-list'));assert.equal((render().match(/data-m81-id=/g)||[]).length,2);
for(const [file,tokens] of [['MilestonePanel',['<MilestoneCards ids={activeCards.map(p=>p.id)}>','data-m81-id={p.id}','assignMilestone','finishMilestone','rangeText']],['MilestoneExams',['<MilestoneCards ids={visible.map(e=>e.id)}>','data-m81-id={e.id}','recordExamResult','confirmExamNotice','cancelExam','MessageCopyButton','MessageSendButton']]]){const s=readFileSync('src/components/'+file+'.tsx','utf8');for(const token of tokens)assert.ok(s.includes(token),file+': '+token);}
const css=['src/mishkat.css','src/m81-milestone-cards.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(render());await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateMilestoneCards(document.querySelector('[data-m81-list]'),['a'])};window.cancel=()=>stop?.();},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.activeElement?.blur();document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m81-id="a"]').dataset.m81Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m81-id="a"]').dataset.m81Motion);
  assert.equal(await page.locator('[data-m81-id="b"]').getAttribute('data-m81-motion'),null);
  for(const el of await page.locator('[data-m81-id],[data-m81-id] button').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,w:r.width,h:r.height,l:r.left,r:r.right,sw:e.scrollWidth,cw:e.clientWidth,v:innerWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44),JSON.stringify({width,theme,...g}));}
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m81-id="a"]').dataset.m81Motion==='native');await page.getByRole('button',{name:'حفظ نتيجة الاختبار'}).first().focus();assert.equal(await page.locator('[data-m81-id="a"]').getAttribute('data-m81-motion'),null);
  await page.evaluate(()=>{document.activeElement.blur();window.play()});await page.waitForFunction(()=>document.querySelector('[data-m81-id="a"]').dataset.m81Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m81-id="a"]').dataset.m81Motion);await page.evaluate(()=>window.play());assert.equal(await page.locator('[data-m81-id="a"]').getAttribute('data-m81-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M81 cards, RTL, GSAP/native, focus, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
