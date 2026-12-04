import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/student-card-motion.ts'),jsx=await import('react/jsx-runtime');
const {StudentProfileDetails}=load(transpile('src/components/StudentProfileDetails.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/student-card-motion')return {};if(n==='../lib/recitation-measure')return {directionLabel:v=>v};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};if(n.endsWith('.css'))return {};throw Error(n);});
const h=React.createElement,profile={birthDate:'2014-01-01',age:12,nationality:'تجريبية',grade:'صف تجريبي',memorizationStart:'الناس',reviewStart:'الفلق',guardianConsent:false};
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('article',{className:'staff-person','data-m34-student':''},h('button',{type:'button',className:'plain student-name','aria-expanded':true},h('span',{className:'m34-student-name'},h('span',{className:'m34-student-symbol','aria-hidden':true},'•'),h('b',null,'طالب تجريبي طويل الاسم'))),h(StudentProfileDetails,{profile}))));
for(const v of ['البيانات الشخصية','البيانات القرآنية','2014-01-01','تجريبية','الناس','الفلق','موافقة التقارير','لا'])assert.ok(html.includes(v),v);
const absent=renderToStaticMarkup(h(StudentProfileDetails,{profile:{}}));assert.ok(absent.includes('غير مسجل'));assert.ok(!absent.includes('موافقة التقارير'));
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8'),info=readFileSync('src/components/StudentInfo.tsx','utf8');
for(const token of ['data-m34-student','m34-student-name',"p.username.slice(-4)",'<StudentProfileDetails profile={details}',"can('accounts')"])assert.ok(panel.includes(token),token);
assert.ok(info.includes('personDetails({data:{id:student}})')&&info.includes('if(live)setDetails(v)')&&info.includes('data-m34-details'));
const css=['src/mishkat.css','src/m34-student-card.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const root=document.querySelector('[data-m34-profile]');let stop;window.play=()=>{stop?.();stop=ex.bindStudentCardMotion(root)};window.cancel=()=>stop?.();},motion);
 const root=page.locator('[data-m34-profile]'),sections=root.locator('.student-profile-section');
 assert.equal(await sections.count(),2);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m34-profile]').dataset.m34Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m34-profile]').dataset.m34Motion);
  assert.ok(await sections.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&!e.style.transform;})));
  const button=page.getByRole('button');await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m34-profile]').dataset.m34Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m34-profile]').dataset.m34Motion);
  assert.ok(await sections.evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>window.play());assert.equal(await root.getAttribute('data-m34-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await root.getAttribute('data-m34-motion'),null);
  console.log('M34 real profile markup, missing data, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
