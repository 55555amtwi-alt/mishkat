import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/student-card-motion.ts'),jsx=await import('react/jsx-runtime');
const {TeacherCardName,TeacherCardDetails}=load(transpile('src/components/TeacherCard.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/student-card-motion')return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};if(n.endsWith('.css'))return {};throw Error(n);});
const h=React.createElement,html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('article',{className:'staff-person','data-m35-teacher':''},h('button',{type:'button',className:'plain student-name','aria-expanded':true},h(TeacherCardName,{name:'شيخ تجريبي طويل الاسم'})),h(TeacherCardDetails,null,h('small',{'data-m34-reveal':''},'رقم الجوال: ',h('b',{dir:'ltr'},'DEMO')),h('small',{'data-m34-reveal':''},'العمر: غير مسجل'),h('small',{'data-m34-reveal':''},'الحلقة: غير معيّن')))));
for(const v of ['شيخ تجريبي طويل الاسم','بيانات الشيخ','العمر: غير مسجل','الحلقة: غير معيّن'])assert.ok(html.includes(v),v);
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8'),attendance=readFileSync('src/components/TeacherAttendancePanel.tsx','utf8');
for(const token of ['data-m35-teacher','<TeacherCardName name={p.full_name}','<TeacherCardDetails',"can('accounts')","p.username.slice(-4)",'details.identityNumber','details.phone'])assert.ok(panel.includes(token),token);
for(const token of ['<TeacherCardName name={t.full_name}','data-m35-teacher','markTeacherAttendance({data:{teacher:id,day,state}})',"day===data?.today",'aria-pressed={selected}'])assert.ok(attendance.includes(token),token);
const css=['src/mishkat.css','src/m35-teacher-card.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const root=document.querySelector('[data-m35-details]');let stop;window.play=()=>{stop?.();stop=ex.bindStudentCardMotion(root)};window.cancel=()=>stop?.();},motion);
 const root=page.locator('[data-m35-details]'),rows=root.locator('[data-m34-reveal]'),button=page.getByRole('button');
 assert.equal(await rows.count(),4);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m35-details]').dataset.m34Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m35-details]').dataset.m34Motion);
  assert.ok(await rows.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&!e.style.transform;})));
  await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));assert.ok((await root.innerText()).includes('الحلقة: غير معيّن'));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m35-details]').dataset.m34Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m35-details]').dataset.m34Motion);
  assert.ok(await rows.evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>window.play());assert.equal(await root.getAttribute('data-m34-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await root.getAttribute('data-m34-motion'),null);
  console.log('M35 teacher name and details, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
