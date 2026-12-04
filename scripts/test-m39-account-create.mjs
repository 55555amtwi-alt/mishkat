import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const motion=ts.transpileModule(readFileSync('src/lib/account-create-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8');
const start=panel.indexOf("{tab==='people'&&<>"),end=panel.indexOf('</form>}',start);
assert.ok(start>=0&&end>start);
const form=panel.slice(start,end);
for(const token of ['data-m39-create','ref={createForm}','data-m39-role','data-m39-save','if(busy||createLock.current)return','createLock.current=true','createLock.current=false','await createPerson({data:{role','if(result!==true)','setIdentityError(result.message)','create-identity','guardianProcessing','guardianConsent','can(\'milestones\')','can(\'enroll\')','setMemorizationLines(\'30\')','setReviewLines(\'30\')','data.role===\'owner\'','aria-busy={busy}'])assert.ok(form.includes(token),token);
assert.ok(form.indexOf('if(result!==true)')<form.indexOf("notifySuccess('تم إنشاء الحساب.')"));
const css=['src/mishkat.css','src/m39-account-create.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent('<main class="mishkat light" dir="rtl"><form class="staff-form account-create-form" data-m39-create><h2>إنشاء حساب</h2><label data-m39-role>نوع الحساب<select><option value="student">طالب</option><option value="teacher">شيخ</option><option value="supervisor">مشرف</option></select></label><label>الاسم<input required value="تجريبي"></label><label>رقم الهوية<input required value="DEMO"></label><label>الجوال<input required type="tel" value="0000000000"></label><label id="student-field">الجنسية<input required value="تجريبية"></label><label class="staff-check"><input type="checkbox" required>موافقة ولي الأمر</label><button type="submit" class="primary" data-m39-save aria-busy="false">إنشاء الحساب</button></form></main>');
 await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const form=document.querySelector('form');let stop;window.play=roleChanged=>{stop?.();stop=ex.bindAccountCreateMotion(form,roleChanged)};window.cancel=()=>stop?.();form.addEventListener('submit',e=>{e.preventDefault();window.submitted=true;});},motion);
 const root=page.locator('form'),select=root.locator('select'),name=root.locator('input').first(),save=root.locator('[data-m39-save]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.activeElement?.blur();document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play(false)},theme);
  await page.waitForFunction(()=>document.querySelector('form').dataset.m39Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('form').dataset.m39Motion);
  assert.ok(await root.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));assert.ok(await save.evaluate(e=>e.getBoundingClientRect().height>=44));
  assert.equal(await name.inputValue(),'تجريبي');await select.focus();await select.selectOption('teacher');assert.equal(await select.inputValue(),'teacher');
  await page.evaluate(()=>window.play(true));await name.focus();await page.waitForFunction(()=>!document.querySelector('form').dataset.m39Motion);
  await name.fill('');assert.equal(await name.evaluate(e=>e.checkValidity()),false);await name.fill('تجريبي');await root.locator('input[type=checkbox]').check();await save.click();assert.ok(await page.evaluate(()=>window.submitted));
  await page.evaluate(()=>{document.activeElement?.blur();window.fallback=true;window.play(false)});await page.waitForFunction(()=>document.querySelector('form').dataset.m39Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('form').dataset.m39Motion);
  assert.ok(await root.locator('label').evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>window.play(false));assert.equal(await root.getAttribute('data-m39-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play(false);window.cancel()});assert.equal(await root.getAttribute('data-m39-motion'),null);
  console.log('M39 form validation, role selection, focus cleanup, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
