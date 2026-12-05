import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/lib/message-send-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement,ex={};
const load=(react,errors)=>{const e={};new Function('exports','require',transpile('src/components/MessageSendButton.tsx'))(e,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/message-send-motion'||n.endsWith('.css'))return {};if(n==='../lib/toasts')return {notifyError:()=>errors.push('error')};throw Error(n)});return e.MessageSendButton;};
const C=load(React,[]),props={label:'فتح واتساب للإرسال',pendingLabel:'جارٍ التحقق وتجهيز الرسالة…',onSend(){}};
const render=(p)=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form'},h(C,p))));
assert.ok(render(props).includes('data-m79-send="idle"'));assert.ok(render({...props,disabled:true}).includes('disabled=""'));assert.ok(!render(props).includes('تم الإرسال'));
let allow=false,calls=0,release;global.window={confirm:()=>allow};const refs=[],errors=[];
const fake={...React,useState:()=>[false,()=>{}],useRef:v=>{const r={current:v};refs.push(r);return r;},useEffect:()=>{}};
const F=load(fake,errors),node=F({...props,confirmText:'تأكيد',onSend:()=>{calls++;return new Promise(r=>release=r);}});
node.props.onClick();assert.equal(calls,0);allow=true;node.props.onClick();node.props.onClick();assert.equal(calls,1);release();await Promise.resolve();await Promise.resolve();assert.equal(errors.length,0);delete global.window;
for(const [file,tokens] of [['PrivateMessages',['<MessageSendButton','prepare(s.id,true)','preparePrivateNotice','popup.location.replace(url)']],['DailyReportPanel',['<MessageSendButton','onSend={sendAll}','onSend={()=>open(r,draft)}','sendDailyReportAPI','finishDailyReport','قبول Meta لا يضمن']],['Announcements',['<MessageSendButton','mayPrepareStudentMessage','window.open']],['MilestoneExams',['<MessageSendButton','prepareExamNotice','confirmExamNotice']]]){const s=readFileSync('src/components/'+file+'.tsx','utf8');for(const token of tokens)assert.ok(s.includes(token),file+': '+token);}
const css=['src/mishkat.css','src/m79-message-send.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(render(props));await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindMessageSendMotion(document.querySelector('[data-m79-cue]'))};window.cancel=()=>stop?.();},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m79-cue]').dataset.m79Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m79-cue]').dataset.m79Motion);
  const b=page.getByRole('button',{name:props.label});await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));const g=await b.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m79-cue]').dataset.m79Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m79-cue]').dataset.m79Motion);await page.evaluate(()=>window.play());assert.equal(await page.locator('[data-m79-cue]').getAttribute('data-m79-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M79 manual/batch action, RTL, GSAP/native, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
