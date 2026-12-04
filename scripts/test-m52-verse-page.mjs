import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/VersePageControls.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};throw Error(n);};
const {RangeModeButton,AyahSelect,PageRangeInput}=load(code,n=>resolve(React,n));
const h=React.createElement;let picked;
const mock={...React,useRef:v=>({current:v}),useEffect:()=>{}};
const invoke=load(code,n=>resolve(mock,n));
const ayah={title:'من',value:1,options:[1,2,3,4,5,6,7],onChange:v=>picked=v};
invoke.AyahSelect(ayah).props.children[1].props.onChange({target:{value:'7'}});assert.equal(picked,7);
const pageProps={title:'من',value:'561',placeholder:'561',validRange:true,onChange:v=>picked=v};
invoke.PageRangeInput(pageProps).props.children[1].props.onChange({target:{value:'٥٦٢'}});assert.equal(picked,'٥٦٢');
invoke.RangeModeButton({mode:'pages',selected:false,onClick:()=>picked='pages'}).props.onClick();assert.equal(picked,'pages');
const source=readFileSync('src/components/RecitationPanel.tsx','utf8');
for(const token of ['<AyahSelect title={title}','Array.from({length:surahs[value.surah-1].count}','onChange={ayah=>onChange({...value,ayah})}','<RangeModeButton','<PageRangeInput','validRange={!!amount}','setPages(normalizeDigits(v),endPage)','setPages(startPage,normalizeDigits(v))','rangeForPages(parseMushafPage(startPage),parseMushafPage(endPage))','if(r&&valid(r.from.surah)&&valid(r.to.surah))','measureRecitation(chosen)','await saveRecitation','clearDraft(key)','<SurahSelect'])assert.ok(source.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('div',{className:'recitation-mode',role:'group'},h(RangeModeButton,{mode:'verses',selected:false,onClick(){}}),h(RangeModeButton,{mode:'pages',selected:true,onClick(){}})),h('div',{className:'staff-toolbar'},h(AyahSelect,ayah),h(AyahSelect,{...ayah,title:'إلى'})),h('div',{className:'recitation-page-range'},h(PageRangeInput,pageProps),h(PageRangeInput,{...pageProps,title:'إلى',value:'570'}))));
const css=['src/mishkat.css','src/m52-verse-page.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m52-mode=pages] [data-m52-feedback]'),'check')};window.cancel=()=>stop?.();},motion);
 const btn=page.locator('[data-m52-mode=pages]'),icon=btn.locator('[data-m52-feedback]'),select=page.getByLabel('من الآية'),input=page.getByLabel('من صفحة');
 assert.equal(await select.locator('option').count(),7);assert.equal(await input.getAttribute('inputmode'),'numeric');assert.equal(await input.getAttribute('maxlength'),'3');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m52-mode=pages] [data-m52-feedback]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m52-mode=pages] [data-m52-feedback]').dataset.m40Motion);
  assert.equal(await btn.getAttribute('aria-pressed'),'true');
  for(const field of [btn,select,input]){assert.ok(await field.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));await field.focus();assert.ok(await field.evaluate(e=>e===document.activeElement));}
  await select.selectOption('7');assert.equal(await select.inputValue(),'7');await input.fill('٥٦٢');assert.equal(await input.inputValue(),'٥٦٢');
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m52-mode=pages] [data-m52-feedback]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m52-mode=pages] [data-m52-feedback]').dataset.m40Motion);
  assert.equal(await icon.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await icon.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await icon.getAttribute('data-m40-motion'),null);
  console.log('M52 native verse/page controls, input, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
