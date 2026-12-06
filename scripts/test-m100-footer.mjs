import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const tr=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const ex={},jsx=await import('react/jsx-runtime');
new Function('exports','require',tr('src/components/Policy.tsx'))(ex,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n.includes('security-policy'))return {policyVersion:'test-version'};if(n.endsWith('.css'))return {};return {};});
const html=renderToStaticMarkup(React.createElement(ex.PolicyFooter,{signedIn:true}));
assert.ok(html.includes('المطور خالد')&&html.includes('سياسة الخصوصية')&&html.includes('test-version')&&html.includes('m100-footer'));
const preview=JSON.parse(readFileSync('wrangler.jsonc','utf8')).name==='mishkat-preview';
assert.equal(html.includes('التواصل الخارجي متوقف في نسخة الاختبار.'),preview);assert.equal(html.includes('href="https://wa.me/'),!preview);
const motion=tr('src/lib/footer-motion.ts'),css=['src/mishkat.css','src/m100-footer.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){const page=await browser.newPage({viewport:{width,height:900}});for(const theme of ['light','dark']){
 await page.setContent('<html dir="rtl"><body style="margin:0"><main class="mishkat '+theme+'">'+html+'</main></body></html>');await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 const buttons=page.locator('.policy-links button');assert.ok(await buttons.count()>0);
 for(const b of await buttons.all()){const g=await b.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,l:r.left,r:r.right,v:innerWidth}});assert.ok(g.h>=44&&g.l>=-1&&g.r<=g.v+1,JSON.stringify(g));}
 const credit=page.locator('.designer-signature');assert.ok(await credit.isVisible());const g=await credit.evaluate(e=>({w:e.clientWidth,sw:e.scrollWidth}));assert.ok(g.sw<=g.w+1,JSON.stringify(g));
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateFooterCredit(document.querySelector('.designer-signature'))};window.cancel=()=>stop?.();},motion);
 await page.evaluate(()=>{window.fallback=false;window.play()});await page.waitForFunction(()=>document.querySelector('.designer-signature').dataset.m100Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.designer-signature').dataset.m100Motion);
 await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.designer-signature').dataset.m100Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.designer-signature').dataset.m100Motion);await page.evaluate(()=>window.play());assert.equal(await credit.getAttribute('data-m100-motion'),null);await page.emulateMedia({reducedMotion:'no-preference'});
 console.log('M100 footer, policy touch targets, environment isolation and motion '+width+'px '+theme);
 }await page.close();}}finally{await browser.close();}
