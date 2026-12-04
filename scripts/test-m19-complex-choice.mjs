import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const route=readFileSync('src/routes/index.tsx','utf8'),component=readFileSync('src/components/ComplexChoiceCards.tsx','utf8');
assert.ok(route.includes('<ComplexChoiceCards choices={choices} onChoose={goComplex} onCancel={()=>void leave()}/>'));
assert.ok(route.includes('if(r.complexes.length===1&&!r.isOwner)goComplex(r.complexes[0].id);else setChoices(r.complexes)'));
for(const token of ['choices.map(c=>','onChoose(c.id)','onClick={onCancel}','animateComplexChoices(grid.current)'])assert.ok(component.includes(token),token);
const js=ts.transpileModule(readFileSync('src/lib/complex-choice-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m19-complex-choice.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><div class="login-panel" style="max-width:440px;width:100%;box-sizing:border-box;margin:0 auto"><section class="staff-form m19-complex-picker"><h2>اختر جهة التحفيظ</h2><div class="m19-complex-grid">'+['مجمع النور','جهة تحفيظ القرآن الكريم ذات الاسم الطويل للتأكد من الالتفاف','مجمع الهدى'].map((n,i)=>'<button type="button" class="plain m19-complex-card" data-id="'+i+'"><span class="m19-complex-body"><span class="m19-complex-mark">◇</span><span class="m19-complex-name">'+n+'</span><span class="m19-complex-arrow">←</span></span></button>').join('')+'</div><button class="plain m19-complex-cancel">إلغاء وتسجيل الخروج</button></section></div></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(name)});let stop;window.runMotion=()=>{stop?.();stop=exports.animateComplexChoices(document.querySelector('.m19-complex-grid'))};window.chosen=null;window.cancelled=false;document.querySelectorAll('.m19-complex-card').forEach(b=>b.onclick=()=>{window.chosen=b.dataset.id});document.querySelector('.m19-complex-cancel').onclick=()=>{window.cancelled=true;stop?.()};},js);
  const grid=page.locator('.m19-complex-grid'),cards=grid.locator('button');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;window.fallback=false;window.chosen=null;window.cancelled=false;window.runMotion();},theme);
   await page.waitForFunction(()=>document.querySelector('.m19-complex-grid').dataset.m19Motion==='gsap');
   assert.equal(await grid.locator('.m19-complex-body').first().evaluate(e=>getComputedStyle(e).animationName),'none');
   const before=await cards.nth(1).boundingBox();
   if(width<=390)await cards.nth(1).tap();else{await cards.nth(1).focus();await page.keyboard.press('Enter');}
   assert.equal(await page.evaluate(()=>window.chosen),'1','Selection must not wait for animation');
   const after=await cards.nth(1).boundingBox();assert.ok(Math.abs(before.width-after.width)<1&&Math.abs(before.height-after.height)<1);
   await page.waitForFunction(()=>document.querySelector('.m19-complex-grid').dataset.m19Motion==='settled');
   assert.ok(await cards.evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.height>=44&&b.scrollWidth<=b.clientWidth+1;})));
   assert.equal(await cards.count(),3);
   await page.evaluate(()=>window.runMotion());await page.locator('.m19-complex-cancel').click();assert.equal(await page.evaluate(()=>window.cancelled),true);assert.equal(await grid.getAttribute('data-m19-motion'),null);
   await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>window.runMotion());assert.equal(await grid.getAttribute('data-m19-motion'),null);assert.ok(await grid.locator('.m19-complex-body').evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='none')));
   await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.fallback=true;window.runMotion()});assert.equal(await grid.getAttribute('data-m19-motion'),null);assert.equal(await grid.locator('.m19-complex-body').first().evaluate(e=>getComputedStyle(e).animationName),'mishkat-m19-entry');
   console.log('M19 actual helper, RTL complex cards, long names, immediate action, touch/keyboard and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
