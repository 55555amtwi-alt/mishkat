import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/lib/notification-center-motion.ts'),ex={};new Function('exports','require',code)(ex,()=>({}));
assert.deepEqual(ex.freshNoticeIds(null,['a','b']),['a','b']);assert.deepEqual(ex.freshNoticeIds(new Set(['a','b']),['b','a']),[]);assert.deepEqual(ex.freshNoticeIds(new Set(['a','b']),['b','c']),['c']);
const jsx=await import('react/jsx-runtime'),h=React.createElement,comp={};
new Function('exports','require',transpile('src/components/NoticeList.tsx'))(comp,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/message-dates')return {dualDate:()=> 'تاريخ تجريبي'};if(n==='../lib/notification-center-motion')return ex;if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24',width:18,height:18,'aria-hidden':true},h('path',{d:'m5 12 4 4L19 6'}))};if(n.endsWith('.css'))return {};throw Error(n)});
const items=[{id:'a',title:'إشعار تجريبي',body:'نص تجريبي '+ 'A'.repeat(180),at:0,read:false},{id:'b',title:'مقروء',body:'نص',at:0,read:true}];
const render=(items,busy=false)=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'management-dashboard m75-center'},h(comp.NoticeList,{items,busy,onRead(){}}))));
assert.ok(render(items).includes('data-m75-read="false"'));assert.equal((render(items).match(/تحديد كمقروء/g)||[]).length,1);assert.ok(render(items,true).includes('disabled=""'));assert.ok(render([]).includes('لا توجد إشعارات.'));
const center=readFileSync('src/components/NotificationCenter.tsx','utf8');for(const token of ['<NoticeList items={data.items} busy={busy} onRead={id=>void mark(id)}/>',"data.items.filter(n=>!n.read).length",'noticeChanged();await load()','data.canPublish','await readNotices','await publishNotice','window.confirm','data.items.filter(n=>!n.read&&(!id||n.id===id))'])assert.ok(center.includes(token),token);
const css=['src/mishkat.css','src/m73-notification-bell.css','src/m75-notification-center.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(render(items));await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateNoticeCards(document.querySelector('[data-m75-list]'),['a'])};window.cancel=()=>stop?.();},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.activeElement?.blur();document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m75-id="a"]').dataset.m75Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m75-id="a"]').dataset.m75Motion);
  assert.equal(await page.locator('[data-m75-id="b"]').getAttribute('data-m75-motion'),null);
  for(const el of await page.locator('.m75-card,.m75-card button').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,w:r.width,h:r.height,l:r.left,r:r.right,sw:e.scrollWidth,cw:e.clientWidth,v:innerWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44),JSON.stringify({width,theme,...g}));}
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m75-id="a"]').dataset.m75Motion==='native');
  await page.getByRole('button',{name:'تحديد كمقروء'}).focus();assert.equal(await page.locator('[data-m75-id="a"]').getAttribute('data-m75-motion'),null);
  await page.evaluate(()=>{document.activeElement.blur();window.play()});await page.waitForFunction(()=>document.querySelector('[data-m75-id="a"]').dataset.m75Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m75-id="a"]').dataset.m75Motion);
  await page.evaluate(()=>window.play());assert.equal(await page.locator('[data-m75-id="a"]').getAttribute('data-m75-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
  console.log('M75 scoped cards, RTL, focus, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
