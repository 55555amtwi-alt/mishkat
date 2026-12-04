import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/ExcusedButton.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'✓')};throw Error(n);};
const {ExcusedButton}=load(code,n=>resolve(React,n));
const {ExcusedButton:invoke}=load(code,n=>resolve({...React,useRef:v=>({current:v}),useEffect:()=>{}},n));
let clicks=0;const props={mode:'student',selected:false,disabled:false,onClick:()=>clicks++};
invoke(props).props.onClick();assert.equal(clicks,1);invoke({...props,disabled:true}).props.onClick();assert.equal(clicks,1);
const h=React.createElement,render=p=>renderToStaticMarkup(h(ExcusedButton,{...props,...p}));
assert.ok(render({selected:true}).includes('aria-pressed="true"'));assert.ok(render({selected:true}).includes('data-attendance-tone="excused"'));assert.ok(render({selected:true}).includes('status-select excused'));assert.ok(!render({selected:false}).includes('status-select excused'));assert.ok(!render({selected:false}).includes('data-m48-icon'));
const pending=render({mode:'teacher',pending:true,disabled:true,selected:false,showSaved:false});
assert.ok(pending.includes('aria-busy="true"')&&pending.includes('جارٍ الحفظ')&&!pending.includes('data-m48-icon'));
assert.ok(render({mode:'teacher',selected:true,disabled:true}).includes('data-m48-icon'));
assert.ok(pending.includes('excused attendance-pending')&&!pending.includes('teacher-marked'));
assert.ok(render({mode:'teacher',selected:true,disabled:true}).includes('excused teacher-marked'));
// Exercise the actual component's effect with persistent refs and explicit lifecycle steps.
function scenario(){
 const refs=[];let cursor=0,effect,played=0,cleaned=0,cleanup;
 const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
 const {ExcusedButton:control}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
 function step(p){cleanup?.();cursor=0;const el=control({...props,...p});refs[0].current={};cleanup=effect();return el;}
 return {step,played:()=>played,cleaned:()=>cleaned};
}
const student=scenario();student.step({selected:false}).props.onClick();student.step({selected:true});assert.equal(student.played(),1);student.step({selected:false});assert.equal(student.cleaned(),1);
const teacherFlow=scenario();teacherFlow.step({mode:'teacher',selected:false}).props.onClick();teacherFlow.step({mode:'teacher',pending:true,disabled:true,showSaved:false});assert.equal(teacherFlow.played(),0);teacherFlow.step({mode:'teacher',selected:true,disabled:true});assert.equal(teacherFlow.played(),1);
const failed=scenario();failed.step({mode:'teacher',selected:false}).props.onClick();failed.step({mode:'teacher',pending:true,disabled:true,showSaved:false});failed.step({mode:'teacher',selected:false});failed.step({mode:'teacher',selected:true});assert.equal(failed.played(),0);
const initial=scenario();initial.step({selected:true});assert.equal(initial.played(),0);
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8'),teacher=readFileSync('src/components/TeacherAttendancePanel.tsx','utf8');
for(const token of ['<ExcusedButton key={s} mode="student"','changeAttendance(rows.map','[r.id]:Date.now()','writeDraft(ctx.key','onClick={handleSave}','window.confirm','data-m48-bulk','<select className='])assert.ok(panel.includes(token),token);
for(const token of ['<ExcusedButton key={s} mode="teacher"','pending={saving}','showSaved={showSaved}','await markTeacherAttendance({data:{teacher:id,day,state}})','day!==data?.today','disabled={!editable||selected}'])assert.ok(teacher.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('div',{className:'attendance-row'},h('span',null,'طالب تجريبي'),h('div',{className:'quick-attendance-options'},h(ExcusedButton,{...props,selected:true}),...['حاضر','غائب','متأخر'].map(s=>h('button',{key:s,type:'button',className:'plain status-select'},s)))),h('div',{className:'teacher-attendance-options'},h(ExcusedButton,{...props,mode:'teacher',pending:true,disabled:true,showSaved:false}))));
const css=['src/mishkat.css','src/m46-present-button.css','src/m47-absent-button.css','src/m48-excused-button.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.evaluate(()=>document.documentElement.setAttribute('data-mishkat-palette','p11'));await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m48-icon]'),'check')};window.cancel=()=>stop?.();},motion);
 const btn=page.locator('[data-m48-excused=student]'),icon=page.locator('[data-m48-icon]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m48-icon]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m48-icon]').dataset.m40Motion);
  assert.equal(await btn.getAttribute('aria-pressed'),'true');assert.ok(await btn.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));
  assert.ok(await page.locator('[data-m48-excused=teacher]').isDisabled());
  for(const control of [btn,page.locator('[data-m48-excused=teacher]')]){
   assert.ok(await control.evaluate(e=>{const probe=document.createElement('span');probe.style.color='var(--excused-ink)';probe.style.backgroundColor='var(--excused-bg)';probe.style.borderColor='var(--excused-line)';e.append(probe);const a=getComputedStyle(e),b=getComputedStyle(probe);const match=a.color===b.color&&a.backgroundColor===b.backgroundColor&&a.borderTopColor===b.borderTopColor;probe.remove();return match;}),'excused must use the existing yellow semantic tokens');
  }
  await btn.focus();assert.ok(await btn.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m48-icon]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m48-icon]').dataset.m40Motion);
  assert.equal(await icon.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await icon.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await icon.getAttribute('data-m40-motion'),null);
  console.log('M48 real excused control, callback, pending, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
