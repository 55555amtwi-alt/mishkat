import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/NotificationBell.tsx'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react)=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/ui-motion')return {};if(n.endsWith('.css'))return {};throw Error(n)});return ex;};
const {NotificationBell}=load(React);
const render=count=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('nav',{className:'mishkat-main-nav'},h('button',{className:'nav-notices-button','aria-label':'الإشعارات'},h(NotificationBell,{count,arrival:0}),'الإشعارات'))));
assert.ok(!render(0).includes('nav-unread-badge'));assert.ok(render(100).includes('99+'));assert.ok(render(3).includes('nav-unread-badge'));
const hook=readFileSync('src/lib/use-unread-notices.ts','utf8'),route=readFileSync('src/routes/index.tsx','utf8'),api=readFileSync('src/lib/notification-center.functions.ts','utf8'),center=readFileSync('src/components/NotificationCenter.tsx','utf8');
for(const token of ['known!==null&&ids.some(id=>!known!.has(id))','+(arrived?1:0)','result.scope!==scope','summary.scope===scope','30000',"document.visibilityState==='hidden'"])assert.ok(hook.includes(token),token);
assert.ok(route.includes("<NotificationBell key={noticeScope} count={unread.count} arrival={unread.arrival} ready={unread.revision!==''}/>"));assert.ok(route.includes('revision={unread.revision}'));assert.ok(api.includes('ids:(await notices(a)).filter(n=>!n.read)'));assert.ok(center.includes('noticeChanged();await load()'));
const css=['src/mishkat.css','src/m73-notification-bell.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(render(3));await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react'||n==='react/jsx-runtime'||n.endsWith('.css'))return {};if(n==='../lib/ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.ringNotificationBell(document.querySelector('[data-m73-cue]'))};window.cancel=()=>stop?.();},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m73-cue]').dataset.m73Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m73-cue]').dataset.m73Motion);
  const button=page.getByRole('button',{name:'الإشعارات',exact:true});await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));
  assert.ok(await button.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1;}));
  const badge=page.locator('.nav-unread-badge');assert.equal(await badge.evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m73-cue]').dataset.m73Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m73-cue]').dataset.m73Motion);assert.equal(await page.locator('[data-m73-cue]').evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await page.locator('[data-m73-cue]').getAttribute('data-m73-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
  console.log('M73 bell, badge, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
