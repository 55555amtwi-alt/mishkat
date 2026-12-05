import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const code=ts.transpileModule(readFileSync('src/components/NotificationBell.tsx','utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const jsx=await import('react/jsx-runtime'),h=React.createElement,ex={};
new Function('exports','require',code)(ex,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/ui-motion'||n.endsWith('.css'))return {};throw Error(n)});
const {NotificationBell,shouldPulseUnreadBadge}=ex;
for(const [previous,ready,count,expected] of [[null,true,3,false],[0,true,1,true],[3,true,3,false],[3,true,2,true],[2,true,0,false],[2,false,4,false],[99,true,100,true],[100,true,99,true]])assert.equal(shouldPulseUnreadBadge(previous,ready,count),expected);
const render=count=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('nav',{className:'mishkat-main-nav'},h('button',{className:'nav-notices-button','aria-label':count?'الإشعارات، '+count.toLocaleString('ar-SA')+' غير مقروءة':'الإشعارات'},h(NotificationBell,{count,arrival:0,ready:true}),'الإشعارات'))));
assert.ok(!render(0).includes('data-m74-count'));assert.ok(render(100).includes('99+'));assert.ok(render(100).includes('data-m74-count="100"'));assert.ok(render(99).includes((99).toLocaleString('ar-SA')));assert.ok(render(1).includes('data-m74-count="1"'));
const route=readFileSync('src/routes/index.tsx','utf8'),hook=readFileSync('src/lib/use-unread-notices.ts','utf8');
assert.ok(route.includes('<NotificationBell key={noticeScope} count={unread.count} arrival={unread.arrival} ready={unread.revision!==\'\'}/>'));assert.ok(route.includes("aria-label={unread.count?'الإشعارات، '+arabic(unread.count)+' غير مقروءة':'الإشعارات'}"));assert.ok(hook.includes('summary.scope===scope'));
const css=['src/mishkat.css','src/m73-notification-bell.css','src/m74-unread-counter.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(render(100));await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react'||n==='react/jsx-runtime'||n.endsWith('.css'))return {};if(n==='../lib/ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.pulseUnreadBadge(document.querySelector('[data-m74-count]'))};window.cancel=()=>stop?.();},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const badge=page.locator('[data-m74-count]');
  await page.waitForFunction(()=>document.querySelector('[data-m74-count]').dataset.m74Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m74-count]').dataset.m74Motion);
  assert.equal(await badge.innerText(),'99+');assert.equal(await badge.getAttribute('data-m74-count'),'100');
  assert.ok(await badge.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>=26&&r.height>=20&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1;}));
  assert.equal(await page.locator('[data-m73-cue]').evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m74-count]').dataset.m74Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m74-count]').dataset.m74Motion);assert.equal(await badge.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await badge.getAttribute('data-m74-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
  console.log('M74 exact count, cap, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
