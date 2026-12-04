import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const route=readFileSync('src/routes/index.tsx','utf8'),component=readFileSync('src/components/LogoutTransition.tsx','utf8');
const leave=route.slice(route.indexOf('async function leave('),route.indexOf('async function leave(')+1800);
assert.ok(leave.includes('if(all)await logoutAll();else await logout();clearAllDrafts();setUser(null);setChoices([]);'));
assert.ok(leave.indexOf('setLogoutSuccess(true)')>leave.indexOf('setUser(null)')&&leave.indexOf('setLogoutSuccess(true)')<leave.indexOf("}catch{(setMessage('تعذر تسجيل الخروج."));
assert.equal(leave.split('setLogoutSuccess(true)').length-1,1);
assert.ok(leave.includes('if(leaveLock.current)return')&&leave.includes('window.confirm('));
assert.ok(route.includes('!user&&!loading&&!choices.length&&logoutSuccess&&!loginSuccess&&<LogoutTransition/>'));
assert.ok(route.includes('loginSubmitLock.current=true;setLogoutSuccess(false);setBusy(true)'));
assert.ok(route.includes('window.setTimeout(()=>setLogoutSuccess(false),1800)')&&component.includes('role="status"'));
const js=ts.transpileModule(readFileSync('src/lib/logout-transition-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m20-logout-transition.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><section id="private">حساب اختباري</section><section id="public" hidden><button id="login">تسجيل الدخول</button></section></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(name)});let stop;window.reset=()=>{stop?.();document.querySelector('.m20-logout-confirmation')?.remove();document.querySelector('#private').hidden=false;document.querySelector('#public').hidden=true;};window.finishLogout=ok=>{if(!ok)return;document.querySelector('#private').hidden=true;document.querySelector('#public').hidden=false;const p=document.createElement('div');p.className='m20-logout-confirmation';p.setAttribute('role','status');p.innerHTML='<span class="m20-logout-symbol"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="21"/><path pathLength="1" d="M14 24l7 7 14-15"/></svg></span><span class="m20-logout-copy"><strong>تم تسجيل الخروج بنجاح</strong><small>يمكنك تسجيل الدخول مجددًا.</small></span>';document.querySelector('main').append(p);stop=exports.animateLogoutTransition(p);};document.querySelector('#login').onclick=()=>{stop?.();document.querySelector('.m20-logout-confirmation')?.remove();};},js);
  const status=page.locator('.m20-logout-confirmation');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{window.reset();window.fallback=false;document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;window.finishLogout(false);},theme);
   assert.equal(await status.count(),0);assert.equal(await page.locator('#private').isVisible(),true);
   await page.evaluate(()=>window.finishLogout(true));assert.equal(await page.locator('#private').isVisible(),false);assert.equal(await page.locator('#public').isVisible(),true);
   await page.waitForFunction(()=>document.querySelector('.m20-logout-confirmation')?.dataset.m20Motion==='gsap');
   assert.equal(await status.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
   assert.equal(await status.locator('path').evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.waitForFunction(()=>document.querySelector('.m20-logout-confirmation')?.dataset.m20Motion==='settled');
   assert.ok(await status.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}));
   await page.locator('#login').click();assert.equal(await status.count(),0);
   await page.evaluate(()=>{window.reset();window.fallback=true;window.finishLogout(true)});assert.equal(await status.locator('path').evaluate(e=>getComputedStyle(e).animationName),'mishkat-m20-check');
   await page.evaluate(()=>window.reset());await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>window.finishLogout(true));
   assert.equal(await status.locator('path').evaluate(e=>getComputedStyle(e).animationName),'none');assert.equal(await status.getAttribute('data-m20-motion'),null);
   await page.evaluate(()=>window.reset());await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M20 actual motion helper, public-only confirmation, GSAP/CSS and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
