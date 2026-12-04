import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/student-card-motion.ts'),jsx=await import('react/jsx-runtime');
const {SupervisorCardName,SupervisorRoleLabel,SupervisorCardDetails,supervisorKind}=load(transpile('src/components/SupervisorCard.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/student-card-motion')return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};if(n.endsWith('.css'))return {};throw Error(n);});
assert.equal(supervisorKind(false,false),'supervisor');assert.equal(supervisorKind(false,true),'director');assert.equal(supervisorKind(true,false),'deputy');assert.equal(supervisorKind(true,true),'deputy');
const h=React.createElement,html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('article',{className:'staff-person','data-m36-supervisor':'director'},h('button',{type:'button',className:'plain student-name','aria-expanded':true},h(SupervisorCardName,{name:'مشرف تجريبي طويل الاسم'})),h('small',null,h(SupervisorRoleLabel,{kind:'director'})),h(SupervisorCardDetails,null,h('small',{'data-m34-reveal':''},'العمر: غير مسجل'),h('small',{'data-m34-reveal':''},'الحلقة: غير معيّن'))),h('div',null,h(SupervisorRoleLabel,{kind:'supervisor',ordinaryLabel:'مشرف'}),' ',h(SupervisorRoleLabel,{kind:'deputy'}))));
for(const v of ['مشرف تجريبي طويل الاسم','البيانات الإدارية','العمر: غير مسجل','الحلقة: غير معيّن','المدير','نائب المالك'])assert.ok(html.includes(v),v);
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8');
for(const token of ['data-m36-supervisor','<SupervisorCardName name={p.full_name}','<SupervisorCardDetails','<SupervisorRoleLabel','supervisorKind(JSON.parse(p.permissions).includes(\'deputyOwner\'),data.directorId===p.id)',"data.role==='owner'&&p.role==='supervisor'",'changePermissions({data:{id:p.id,permissions:','checked={current.includes(k)}','disabled={busy}','p.username.slice(-4)'])assert.ok(panel.includes(token),token);
const css=['src/mishkat.css','src/m36-supervisor-card.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const root=document.querySelector('[data-m36-details]');let stop;window.play=()=>{stop?.();stop=ex.bindStudentCardMotion(root)};window.cancel=()=>stop?.();},motion);
 const root=page.locator('[data-m36-details]'),rows=root.locator('[data-m34-reveal]'),button=page.getByRole('button');
 assert.equal(await rows.count(),3);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m36-details]').dataset.m34Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m36-details]').dataset.m34Motion);
  assert.ok(await rows.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&!e.style.transform;})));
  assert.equal(await page.locator('.m36-supervisor-role[data-kind="director"]').innerText(),'المدير');
  assert.equal(await page.locator('.m36-supervisor-role[data-kind="deputy"]').innerText(),'نائب المالك');
  await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m36-details]').dataset.m34Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m36-details]').dataset.m34Motion);
  assert.ok(await rows.evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>window.play());assert.equal(await root.getAttribute('data-m34-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await root.getAttribute('data-m34-motion'),null);
  console.log('M36 supervisor roles, existing permission wiring, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
