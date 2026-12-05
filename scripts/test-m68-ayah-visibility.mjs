import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/AyahVisibility.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:({name})=>React.createElement('svg',{className:'ui-icon','data-icon':name})};throw Error(n);};
const {HiddenAyahPlaceholder,AyahVisibilityButton}=load(code,n=>resolve(React,n)),h=React.createElement;
const props={hidden:false,controls:'verse-area',onToggle(){}};
const render=hidden=>renderToStaticMarkup(h(AyahVisibilityButton,{...props,hidden}));
assert.ok(render(false).includes('aria-expanded="true"'));assert.ok(render(true).includes('aria-expanded="false"'));assert.ok(render(true).includes('aria-controls="verse-area"'));assert.ok(render(false).includes('إخفاء للتسميع'));assert.ok(render(true).includes('إظهار الآية'));
assert.ok(renderToStaticMarkup(h(HiddenAyahPlaceholder,{children:'SECRET_SENTINEL',text:'SECRET_SENTINEL'})).includes('الآية مخفية للتسميع'));assert.ok(!renderToStaticMarkup(h(HiddenAyahPlaceholder,{children:'SECRET_SENTINEL',text:'SECRET_SENTINEL'})).includes('SECRET_SENTINEL'));
let effect,played=0,cleaned=0,cursor=0,cleanup,toggles=0;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {AyahVisibilityButton:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(hidden){cleanup?.();cursor=0;const el=invoke({...props,hidden,onToggle(){toggles++;}});refs[0].current={};cleanup=effect();return el;}
const first=step(false);assert.equal(played,0);first.props.onClick();assert.equal(toggles,1);const second=step(true);assert.equal(played,1);second.props.onClick();step(false);assert.equal(played,2);assert.equal(cleaned,1);step(true);assert.equal(played,2);
const source=readFileSync('src/components/HifzReader.tsx','utf8');
for(const token of ['<AyahVisibilityButton hidden={hidden} controls={ayahTextId} onToggle={()=>setHidden(v=>!v)}/>','id={ayahTextId} className="quran-text" data-m68-text={hidden?\'hidden\':\'visible\'}','hidden?<HiddenAyahPlaceholder/>:showRules&&parts','showRules&&!parts&&!hidden','mushaf&&!hidden','<details className="staff-form"><summary>دليل ألوان التجويد</summary>{Object.entries(rules).map(([id,r])=><p key={id}><b className={\'tajweed-\'+r.color}>{r.name}</b> — {r.description}</p>)}','index.current=n;setHidden(false);setNotice(\'\');','nextHifzAudio(kind,index.current,to,remaining.current,repeat)','setCompletedRepeats(0);void playAt(next.ayah,token)','<HifzAudioStatus','<HifzRepeatProgress','current.text'])assert.ok(source.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study'},h('section',{className:'reader'},h('div',{id:'verse-area',className:'quran-text','data-m68-text':'hidden'},h(HiddenAyahPlaceholder)),h('div',{className:'actions','data-m67-navigation':''},h('button',{className:'plain'},'السابقة'),h(AyahVisibilityButton,{...props,hidden:true}),h('button',{className:'plain'},'التالية'))))));
const css=['src/mishkat.css','src/m67-ayah-navigation.css','src/m68-ayah-visibility.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m68-cue]'),'check')};window.cancel=()=>stop?.();},motion);
 const cue=page.locator('[data-m68-cue]'),button=page.getByRole('button',{name:'إظهار الآية',exact:true}),quran=page.locator('.quran-text');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m68-cue]').dataset.m40Motion==='gsap');assert.equal(await quran.evaluate(e=>getComputedStyle(e).transform),'none');await page.waitForFunction(()=>!document.querySelector('[data-m68-cue]').dataset.m40Motion);
  assert.equal(await button.getAttribute('aria-expanded'),'false');assert.ok((await quran.innerText()).includes('الآية مخفية للتسميع'));assert.equal(await quran.locator('[class^=tajweed-]').count(),0);
  for(const el of await page.locator('[data-m68-hidden],[data-m67-navigation]>button').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&(e.tagName!=='BUTTON'||r.height>=44);}));
  await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m68-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m68-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M68 immediate hidden placeholder, accessible reveal, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
