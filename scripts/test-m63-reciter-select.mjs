import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/ReciterSelect.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',{className:'ui-icon'},'•')};throw Error(n);};
const {ReciterSelect}=load(code,n=>resolve(React,n));
const options=[{id:'ar.husary',name:'محمود خليل الحصري — مرتل (حفص عن عاصم)'},{id:'minshawi-muallim',name:'محمد صديق المنشاوي — المصحف المعلم (حفص عن عاصم)'}];
let picked=[],effect,played=0,cleaned=0,cursor=0,cleanup;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {ReciterSelect:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
const props={value:'ar.husary',options,onChange:id=>picked.push(id)};
function step(value){cleanup?.();cursor=0;const el=invoke({...props,value});refs[0].current={};cleanup=effect();return el.props.children[0].props.children[1];}
const first=step('ar.husary');assert.equal(played,0);
first.props.onChange({target:{value:'unknown'}});first.props.onChange({target:{value:'ar.husary'}});assert.deepEqual(picked,[]);
first.props.onChange({target:{value:'minshawi-muallim'}});assert.deepEqual(picked,['minshawi-muallim']);step('minshawi-muallim');assert.equal(played,1);step('ar.husary');assert.equal(cleaned,1);assert.equal(played,1);
const reader=readFileSync('src/components/HifzReader.tsx','utf8');
for(const token of ['<ReciterSelect value={reciter} options={RECITERS}','onChange={id=>{stop();setError(\'\');setReciter(id);}}','[reciter,setReciter]=useState(\'ar.husary\')','id:\'ar.husary\'','id:\'minshawi-muallim\'','https://cdn.islamic.network/quran/audio/64/ar.husary/','https://everyayah.com/data/Minshawy_Teacher_128kbps/','hifzAudioUrl(reciter,surah,n,v.number)','audio.current?.pause()','await a.play()','nextHifzAudio(kind,index.current,to,remaining.current,repeat)','selectedReciter.name','<HifzRangeSummary','const writer=demo?onDemoMark:onMark'])assert.ok(reader.includes(token),token);
const source=readFileSync('src/components/ReciterSelect.tsx','utf8');assert.ok(!source.includes('.play('));assert.ok(!source.includes('fetch('));
const h=React.createElement,html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('form',{className:'staff-form'},h(ReciterSelect,props))));
const css=['src/mishkat.css','src/m63-reciter-select.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m63-cue]'),'check')};window.cancel=()=>stop?.();},motion);
 const field=page.getByLabel('القارئ'),cue=page.locator('[data-m63-cue]');
 assert.deepEqual(await field.locator('option').evaluateAll(es=>es.map(e=>e.value)),options.map(o=>o.id));
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m63-cue]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m63-cue]').dataset.m40Motion);
  assert.ok(await field.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));
  await field.focus();assert.ok(await field.evaluate(e=>e===document.activeElement));await field.selectOption('minshawi-muallim');assert.equal(await field.inputValue(),'minshawi-muallim');await field.selectOption('ar.husary');
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m63-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m63-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M63 original reciters, controlled selection, native focus, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
