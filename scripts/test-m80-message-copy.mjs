import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/MessageCopyButton.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=react=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:({name})=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:name==='check'?'m5 12 4 4L19 6':'M12 7v6m0 4h.01'}))};throw Error(n)});return ex;};
const {MessageCopyButton,copyConfirmed}=load(React);let writes=0;
await assert.rejects(()=>copyConfirmed(async()=>false,async()=>{writes++;}));assert.equal(writes,0);
await assert.rejects(()=>copyConfirmed(async()=>true,async()=>{writes++;throw Error('Denied');}));assert.equal(writes,1);
await copyConfirmed(async()=>true,async()=>{writes++;});assert.equal(writes,2);
const render=(disabled=false)=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form'},h(MessageCopyButton,{disabled,onCopy:async()=>true}))));
assert.ok(render().includes('data-m80-phase="idle"'));assert.ok(render(true).includes('disabled=""'));assert.ok(!render().includes('تم نسخ الرسالة'));
let calls=0,release;const phases=[];const fake={...React,useState:()=>['idle',p=>phases.push(p)],useRef:v=>({current:v}),useEffect:()=>{}};
const F=load(fake).MessageCopyButton,button=F({onCopy:()=>{calls++;return new Promise(r=>release=r);}});button.props.onClick();button.props.onClick();assert.equal(calls,1);assert.deepEqual(phases,['pending']);release(true);await Promise.resolve();assert.deepEqual(phases,['pending','copied']);
const rejected=F({onCopy:async()=>false});rejected.props.onClick();await Promise.resolve();assert.equal(phases.at(-1),'error');
const source=readFileSync('src/components/MilestoneExams.tsx','utf8');for(const token of ['<MessageCopyButton key={body}','await copyConfirmed','prepareExamNotice({data:e.id})','navigator.clipboard.writeText','includeCircle(drafts[e.id]??e.draft??message(e,template),e.circle_name)','notifySuccess(\'تم نسخ الرسالة.\')','notifyError(\'تعذر النسخ. يمكنك تحديد نص الرسالة ونسخه.\')'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m80-message-copy.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(render());await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m80-copy-cue'),'check')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('.m80-copy-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m80-copy-cue').dataset.m40Motion);
  const b=page.getByRole('button',{name:'نسخ الرسالة'});await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));const g=await b.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m80-copy-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m80-copy-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await page.locator('.m80-copy-cue').getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M80 confirmed copy, RTL, GSAP/native, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
