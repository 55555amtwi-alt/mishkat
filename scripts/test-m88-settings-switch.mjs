import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/SettingsSwitch.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};throw Error(n)});return ex.SettingsSwitch;};
const C=load(React),props={label:'إيقاف إرسال رسائل ولي الأمر',onChange:()=>{}};
const render=()=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form'},h(C,{...props,checked:false}),h(C,{...props,checked:true,label:'رسائل التقارير'}),h(C,{...props,checked:false,disabled:true,label:'أوقفها المالك'}))));
const html=render();assert.ok(html.includes('role="switch"')&&html.includes('checked=""')&&html.includes('disabled=""'));
let previous={current:false},cue={current:{}},i=0,effects=[],calls=0,changes=[],listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[cue,previous][i++],useEffect:f=>effects.push(f)};
const F=load(fake,()=>{calls++;return ()=>{};});
let cleanup;function commit(checked,disabled=false,busy=false){i=0;effects=[];const node=F({checked,disabled,busy,label:'test',onChange:v=>changes.push(v)});cleanup?.();cleanup=effects[0]();return node.props.children[0].props.children;}
commit(false);assert.equal(calls,0);commit(false);assert.equal(calls,0);commit(true);assert.equal(calls,1);commit(true,true).props.onChange({currentTarget:{checked:false}});assert.equal(changes.length,0);commit(true,false,true).props.onChange({currentTarget:{checked:false}});assert.equal(changes.length,0);commit(true).props.onChange({currentTarget:{checked:false}});assert.deepEqual(changes,[false]);commit(false);assert.equal(calls,2);cleanup?.();delete global.document;
const switches=readFileSync('src/components/MessageSwitches.tsx','utf8'),student=readFileSync('src/components/StudentMessageSettings.tsx','utf8');
for(const token of ['<SettingsSwitch','checked={data.global[k]&&data.personal[k]}','!data.owner&&!data.global[k]','await saveMessageSwitch','setData(await getMessageSwitches())','locked.current'])assert.ok(switches.includes(token),token);
for(const token of ['<SettingsSwitch','checked={state.paused}','await saveStudentMessagePause','state.consent','لا يغيّر هذا الخيار موافقة ولي الأمر','key={student??'])assert.ok(student.includes(token),token);
const css=['src/mishkat.css','src/m88-settings-switch.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m88-switch-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m88-switch-cue').first(),controls=page.getByRole('switch');
  await page.waitForFunction(()=>document.querySelector('.m88-switch-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m88-switch-cue').dataset.m40Motion);
  assert.equal(await controls.nth(0).isChecked(),false);assert.equal(await controls.nth(1).isChecked(),true);assert.equal(await controls.nth(2).isDisabled(),true);
  for(const el of await page.locator('.m88-setting-switch,.m88-switch-cue').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));}
  await controls.first().focus();assert.ok(await controls.first().evaluate(e=>e===document.activeElement));await controls.first().press('Space');assert.equal(await controls.first().isChecked(),true);await controls.first().press('Space');assert.equal(await controls.first().isChecked(),false);
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m88-switch-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m88-switch-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M88 saved switches, RTL, native keyboard, GSAP/WAAPI, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
