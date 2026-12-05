import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/DraftFeedback.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:({name})=>React.createElement('span',{className:'ui-icon','data-icon':name},'•')};throw Error(n);};
const {DraftFeedback,DraftRestoreSurface,draftFeedbackKind}=load(code,n=>resolve(React,n));
const saved='مسودة محفوظة على هذا الجهاز، لم تُعتمد.',error='تعذر حفظ المسودة محليًا.';
assert.equal(draftFeedbackKind(saved),'local');assert.equal(draftFeedbackKind('تم حفظ مسودة الحضور على هذا الجهاز، ولم تُعتمد بعد.'),'local');assert.equal(draftFeedbackKind(error),'error');assert.equal(draftFeedbackKind('تم تجاهل المسودة.'),'discarded');assert.equal(draftFeedbackKind('تم حفظ رصد التسميع.'),'neutral');
const h=React.createElement;
assert.ok(renderToStaticMarkup(h(DraftFeedback,{message:saved})).includes('data-icon="save"'));assert.ok(!renderToStaticMarkup(h(DraftFeedback,{message:saved})).includes('data-icon="check"'));
let effect,played=0,cleaned=0;const mock={...React,useRef:()=>({current:{}}),useEffect(fn){effect=fn;}};
const {DraftFeedback:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
invoke({message:error});assert.equal(effect(),undefined);invoke({message:saved});const stop=effect();assert.equal(played,1);stop();assert.equal(cleaned,1);
// Exercise the unchanged production storage helper with synthetic data.
const data=new Map();globalThis.sessionStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
const drafts=load(transpile('src/lib/drafts.ts'),n=>{throw Error(n)});
const key=drafts.draftKey('org','actor','recitation','circle','date','student','review'),other=drafts.draftKey('org','actor','recitation','circle','date','student','memorization'),validate=x=>typeof x==='string';
assert.equal(drafts.writeDraft(key,'baseline','test'),true);assert.equal(drafts.readDraft(other,'baseline',validate),null);assert.equal(drafts.readDraft(key,'baseline',validate),'test');assert.equal(drafts.readDraft(key,'changed',validate),null);
drafts.writeDraft(key,'baseline','test');const expired=JSON.parse(data.get(key));expired.at=Date.now()-86400001;data.set(key,JSON.stringify(expired));assert.equal(drafts.readDraft(key,'baseline',validate),null);
drafts.writeDraft(key,'baseline','test');drafts.clearDraft(key);assert.equal(drafts.readDraft(key,'baseline',validate),null);globalThis.sessionStorage.setItem=()=>{throw Error('quota');};assert.equal(drafts.writeDraft(key,'baseline','test'),false);delete globalThis.sessionStorage;
const recitation=readFileSync('src/components/RecitationPanel.tsx','utf8'),attendance=readFileSync('src/components/AttendancePanel.tsx','utf8');
for(const token of ['<DraftRestoreSurface title="توجد مسودة تسميع غير معتمدة">','onClick={()=>change(pending)}','clearDraft(key);setPending(null);','<DraftFeedback message={note}/>','draftKey(...draftScope,\'recitation\',circle,date,student,kind)','readDraft(key,baseline','writeDraft(key,baseline,next)','await saveRecitation','clearDraft(key);notifySuccess'])assert.ok(recitation.includes(token),token);
for(const token of ['<DraftRestoreSurface title="توجد مسودة حضور غير معتمدة">','<DraftFeedback message={draftNotice}/>','draftKey(complexId,data.actorId,\'attendance\',circle,date)','readDraft(key,baseline,validAttendanceDraft)','writeDraft(ctx.key,ctx.baseline,value)','onClick={discardAttendanceDraft}','await putAttendance','if(ctx)clearDraft(ctx.key)'])assert.ok(attendance.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h(DraftFeedback,{message:saved}),h(DraftFeedback,{message:error}),h(DraftRestoreSurface,{title:'توجد مسودة تسميع غير معتمدة'},h('button',{type:'button',className:'plain'},'استرجاع مسودة التسميع'),h('button',{type:'button',className:'plain'},'تجاهل المسودة'))));
const css=['src/mishkat.css','src/m58-draft-feedback.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m58-cue]'),'count')};window.cancel=()=>stop?.();},motion);
 const icon=page.locator('[data-m58-cue]').first();
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m58-cue]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m58-cue]').dataset.m40Motion);
  assert.ok((await page.locator('[data-m58-draft=local]').innerText()).includes('لم تُعتمد'));assert.ok((await page.locator('[data-m58-draft=error]').innerText()).includes('تعذر'));
  for(const button of await page.locator('[data-m58-restore] button').all()){assert.ok(await button.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));}
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m58-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m58-cue]').dataset.m40Motion);assert.equal(await icon.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await icon.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await icon.getAttribute('data-m40-motion'),null);
  console.log('M58 local draft state, TTL/scope, explicit restore, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
