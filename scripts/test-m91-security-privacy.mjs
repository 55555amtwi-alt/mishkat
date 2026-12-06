import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/SecurityPanelHeader.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M12 2 3 6v6c0 6 5 9 9 10 4-1 9-4 9-10V6z',stroke:'currentColor',fill:'none'}))};throw Error(n)});return ex;};
const {SecurityPanelHeader:C,securityRecordLabel}=load(React);
assert.ok(securityRecordLabel('loading',false).includes('جارٍ تحميل'));assert.ok(securityRecordLabel('ready',true).includes('تم تحميل'));assert.ok(securityRecordLabel('error',true).includes('آخر تحميل ناجح'));assert.equal(securityRecordLabel('error',false),'تعذر تحميل السجلات.');
for(const state of ['loading','ready','error'])for(const mfaEnabled of [true,false]){const s=renderToStaticMarkup(h(C,{state,hasRecords:state==='ready',mfaEnabled}));assert.ok(s.includes('data-m91-state="'+state+'"'));assert.equal(s.includes('بانتظار إعداد مفتاح المصادقة'),!mfaEnabled);assert.equal(s.includes('<strong>مفعّل</strong>'),mfaEnabled);}
let previous={current:'loading'},cue={current:{}},i=0,effects=[],calls=0,stopped=0,listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[cue,previous][i++],useEffect:f=>effects.push(f)};
const F=load(fake,()=>{calls++;return ()=>stopped++;}).SecurityPanelHeader;
let cleanup;function commit(state){i=0;effects=[];F({state,hasRecords:true,mfaEnabled:false});cleanup?.();cleanup=effects[0]();}
commit('loading');assert.equal(calls,0);commit('error');assert.equal(calls,0);commit('ready');assert.equal(calls,1);document.visibilityState='hidden';listener();assert.equal(stopped,1);document.visibilityState='visible';commit('ready');assert.equal(calls,1);commit('loading');commit('ready');assert.equal(calls,2);cleanup?.();delete global.document;
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form'},h(C,{state:'ready',hasRecords:true,mfaEnabled:false}),h('button',{className:'plain m91-security-refresh'},'تحديث السجلات'),h(C,{state:'error',hasRecords:true,mfaEnabled:true}))));
const source=readFileSync('src/components/Policy.tsx','utf8'),route=readFileSync('src/routes/index.tsx','utf8'),server=readFileSync('src/lib/privacy.functions.ts','utf8');
for(const token of ['<SecurityPanelHeader state={recordState} hasRecords={data!==null} mfaEnabled={mfaEnabled}/>','await securityOverview()','seq===generation.current','generation.current++','data?.requests.map','data?.consents.map','data?.audit.map','window.confirm(\'هل تمت معالجة الطلب فعليًا؟\')','await resolvePrivacyRequest({data:r.id})','export function PolicyGate','await sendPrivacyRequest','disabled={recordState===\'loading\'}'])assert.ok(source.includes(token),token);
assert.ok(!source.includes('<AccountSessions/>'),'Preview must preserve its existing session-panel isolation');assert.ok(route.includes("user.role==='owner'&&view==='security'"));assert.ok(server.includes("if(a.role!=='owner')throw Error('Unauthorized')"));
const css=['src/mishkat.css','src/m91-security-privacy.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m91-security-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m91-security-cue').first();
  await page.waitForFunction(()=>document.querySelector('.m91-security-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m91-security-cue').dataset.m40Motion);
  assert.ok((await page.locator('.m91-mfa').first().textContent()).includes('بانتظار إعداد'));
  for(const el of await page.locator('.m91-security-head,.m91-security-refresh').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,h:r.height,w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44),JSON.stringify({width,theme,...g}));}
  const b=page.getByRole('button',{name:'تحديث السجلات'});await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m91-security-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m91-security-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference',media:'print'});assert.equal(await page.locator('.m91-security-refresh').evaluate(e=>getComputedStyle(e).display),'none');await page.emulateMedia({media:'screen'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M91 security records/MFA independence, RTL, focus, GSAP/native and print: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
