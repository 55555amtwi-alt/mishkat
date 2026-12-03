import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
const url='http://127.0.0.1:4181/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4181','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{const r=await fetch(url,{signal:AbortSignal.timeout(1500)});if(r.ok){ready=true;break;}}catch{}await delay(500);}
 assert.ok(ready,'Local preview did not start');
 browser=await chromium.launch({headless:true});
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await page.goto(url);
  const figure=page.locator('.login-journey-art');
  await figure.waitFor({state:'visible',timeout:25000});
  await page.locator('.login-journey-art img').evaluate(img=>img.decode());
  const result=await page.evaluate(()=>{
   const box=s=>{const e=document.querySelector(s);if(!e)throw Error('Missing '+s);const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
   const art=box('.login-journey-art'),caption=box('.login-journey-art figcaption'),panel=box('.login-full-layout>.login-panel'),user=box('.login-input-shell'),pass=box('.login-password-shell'),eye=box('.login-eye');
   return {art,caption,panel,user,pass,eye,scrollWidth:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,duplicate:!!document.querySelector('.login-header .login-identity'),captionText:document.querySelector('.login-journey-art figcaption').innerText,objectFit:getComputedStyle(document.querySelector('.login-journey-art img')).objectFit,mode:document.querySelector('.login-header .mode').innerText.trim()};
  });
  const {art,caption,panel,user,pass,eye}=result;
  assert.ok(Math.abs(art.w/art.h-2.15)<0.08,'Image crop incorrect at '+width);
  assert.equal(result.objectFit,'cover');
  assert.ok(!result.duplicate);
  assert.match(result.captionText,/رحلتك مع القرآن/);
  assert.match(result.captionText,/تبدأ بآية/);
  assert.ok(caption.y>=art.y-1&&caption.bottom<=art.bottom+1,'Caption outside artwork');
  assert.ok(Math.abs(user.w-pass.w)<2,'Input widths differ at '+width);
  assert.ok(eye.x>=pass.x-1&&eye.right<=pass.right+1&&eye.y>=pass.y-1&&eye.bottom<=pass.bottom+1,'Eye outside input');
  assert.ok(result.scrollWidth<=result.viewport+1,'Horizontal overflow at '+width);
  assert.equal(result.mode,'');
  if(width>=900)assert.ok(Math.abs(art.y-panel.y)<5&&Math.abs(art.x-panel.x)>100,'Desktop columns missing');
  else assert.ok(panel.y>=art.bottom-1,'Mobile artwork must precede form');
  // Step 7: the original user and lock icons stay inside their own RTL fields
  // without obscuring the editable text, in both appearance modes.
  for(const theme of ['light','dark']){
   const root=page.locator('html');
   if(await root.getAttribute('data-mishkat-appearance')!==theme){
    await page.locator('.login-header .mode').click();
    await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);
   }
   const icons=await page.evaluate(()=>Array.from(document.querySelectorAll('.login-panel .login-input-shell')).map(shell=>{
    const icon=shell.querySelector('.login-input-icon svg'),input=shell.querySelector('input'),wrap=shell.querySelector('.login-input-icon');
    if(!icon||!input||!wrap)throw Error('Missing login field icon');
    const a=shell.getBoundingClientRect(),b=icon.getBoundingClientRect(),style=getComputedStyle(input),ws=getComputedStyle(wrap);
    return {id:input.id,w:b.width,h:b.height,inside:b.left>=a.left&&b.right<=a.right&&b.top>=a.top&&b.bottom<=a.bottom,rtl:style.direction==='rtl',reserved:parseFloat(style.paddingRight)>=a.right-b.left,nonBlocking:ws.pointerEvents==='none',shape:icon.innerHTML};
   }));
   assert.deepEqual(icons.map(i=>i.id),['username','code']);
   for(const icon of icons){
    assert.ok(icon.inside&&icon.rtl&&icon.reserved&&icon.nonBlocking,'Icon layout failed: '+icon.id+' '+width+' '+theme);
    assert.ok(Math.abs(icon.w-20)<1&&Math.abs(icon.h-20)<1,'Icon size mismatch: '+icon.id);
   }
   assert.match(icons[0].shape,/<circle/);
   assert.match(icons[1].shape,/<rect/);
  }
  console.log('Step 7: user and lock icons verified in light and dark at '+width+'px');
  // Step 8: icon-only theme control, usable on narrow screens and persisted on reload.
  const toggle=page.locator('.login-header .mode.appearance-icon-only');
  for(const theme of ['light','dark']){
   const root=page.locator('html');
   if(await root.getAttribute('data-mishkat-appearance')!==theme){
    await toggle.click();
    await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);
   }
   const expected=theme==='dark'?'تفعيل الوضع النهاري':'تفعيل الوضع الليلي';
   await page.waitForFunction(label=>document.querySelector('.login-header .mode')?.getAttribute('aria-label')===label,expected);
   assert.equal(await toggle.getAttribute('title'),expected);
   assert.equal((await toggle.innerText()).trim(),'');
   const dimensions=await toggle.evaluate(el=>{
    const a=el.getBoundingClientRect(),b=el.querySelector('svg').getBoundingClientRect();
    return {w:a.width,h:a.height,iw:b.width,ih:b.height,inside:a.left>=0&&a.right<=document.documentElement.clientWidth+1,circle:!!el.querySelector('svg circle')};
   });
   assert.ok(dimensions.inside&&dimensions.w>=44&&dimensions.h>=44,'Theme button touch target or viewport failed');
   assert.ok(Math.abs(dimensions.iw-22)<1&&Math.abs(dimensions.ih-22)<1,'Theme icon size failed');
   assert.equal(dimensions.circle,theme==='dark','Sun/moon icon mismatch');
   assert.equal(await page.evaluate(()=>localStorage.getItem('mishkat-display-theme')),theme);
   await page.reload();
   await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
   await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);
   assert.equal(await toggle.getAttribute('aria-label'),expected);
  }
  console.log('Step 8: icon-only theme toggle and reload persistence verified at '+width+'px');
  await page.locator('#code').fill('synthetic-test-only');
  await page.locator('.login-eye').click();
  assert.equal(await page.locator('#code').getAttribute('type'),'text');
  await page.locator('.login-eye').click();
  assert.equal(await page.locator('#code').getAttribute('type'),'password');
  await page.locator('#code').clear();
  // Step 10: verify actual spacing and the original entrance motion, including reduced-motion access.
  const layout=await page.evaluate(()=>{
   const wrap=document.querySelector('.login-full-layout'),art=wrap.querySelector('.login-journey-art'),panel=wrap.querySelector('.login-panel');
   const a=art.getBoundingClientRect(),p=panel.getBoundingClientRect(),w=wrap.getBoundingClientRect(),style=getComputedStyle(wrap);
   return {gap:parseFloat(style.gap),grid:style.display,columns:style.gridTemplateColumns.split(' ').length,within:[a,p].every(b=>b.left>=w.left-1&&b.right<=w.right+1),actualGap:Math.max(a.left-p.right,p.left-a.right,p.top-a.bottom,a.top-p.bottom),reduced:[art,panel].every(el=>getComputedStyle(el).animationName==='none')};
  });
  assert.equal(layout.grid,'grid');
  assert.equal(layout.columns,width>=900?2:1);
  assert.ok(layout.within&&layout.reduced,'Layout overflow or reduced-motion preference ignored');
  assert.ok(Math.abs(layout.actualGap-layout.gap)<2,'Unexpected spacing at '+width+'px');
  assert.ok(width>=900?layout.gap>=24&&layout.gap<=44:Math.abs(layout.gap-14)<1);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.reload();
  await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
  const motions=await page.evaluate(()=>['.login-journey-art','.login-full-layout>.login-panel'].map(s=>{
   const el=document.querySelector(s),cs=getComputedStyle(el);
   return {name:cs.animationName,duration:parseFloat(cs.animationDuration),delay:parseFloat(cs.animationDelay),fill:cs.animationFillMode};
  }));
  for(const m of motions){assert.equal(m.name,'mishkat-journey-arrive');assert.ok(Math.abs(m.duration-.8)<.001);assert.equal(m.fill,'both');}
  assert.ok(Math.abs(motions[1].delay-.07)<.001);
  await page.waitForFunction(()=>['.login-journey-art','.login-full-layout>.login-panel'].every(s=>Number(getComputedStyle(document.querySelector(s)).opacity)===1));
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.ok(await page.evaluate(()=>['.login-journey-art','.login-full-layout>.login-panel'].every(s=>getComputedStyle(document.querySelector(s)).animationName==='none')));
  console.log('Step 10: spacing, entrance motion and reduced-motion support verified at '+width+'px');
  // Step 11: public demo exercises the same account role tab component without credentials.
  await page.locator('.demo-entry-button').click();
  await page.locator('.role-preview select').first().selectOption('supervisor');
  await page.getByLabel('إدارة الحسابات',{exact:true}).check();
  await page.getByLabel('إدارة الحلقات',{exact:true}).check();
  await page.getByLabel('توزيع الطلاب',{exact:true}).check();
  await page.getByRole('button',{name:'بدء المحاكاة'}).click();
  const drawer=page.locator('.role-preview .staff-section-drawer');
  const trigger=page.locator('.role-preview .staff-drawer-trigger');
  const selectSection=async(name)=>{
   if(!await drawer.evaluate(el=>el.open))await trigger.click();
   await drawer.waitFor({state:'visible'});
   await drawer.locator('.staff-tab').filter({hasText:name}).click();
   await page.waitForFunction(()=>!document.querySelector('.role-preview .staff-section-drawer')?.open);
   assert.equal(await trigger.getAttribute('aria-expanded'),'false');
  };
  assert.equal(await trigger.getAttribute('aria-expanded'),'false');
  assert.equal(await drawer.isVisible(),false);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForFunction(()=>document.querySelector('.mishkat')?.getAttribute('data-motion-engine')==='gsap');
  await trigger.click();
  await drawer.waitFor({state:'visible'});
  assert.equal(await drawer.getAttribute('data-gsap-rows'),'true','GSAP must animate the drawer rows, not merely be installed');
  assert.equal(await drawer.locator('.staff-tab').first().evaluate(el=>getComputedStyle(el).animationName),'none','Do not run CSS and GSAP row animations together');
  assert.equal(await trigger.getAttribute('aria-expanded'),'true');
  assert.ok(await drawer.evaluate(el=>el.matches(':modal')));
  await page.waitForFunction(()=>{const el=document.querySelector('.role-preview .staff-section-drawer');return el.getBoundingClientRect().right<=innerWidth+1&&Number(getComputedStyle(el).opacity)>.99;});
  const drawerLayout=await drawer.evaluate(el=>{const r=el.getBoundingClientRect(),buttons=[...el.querySelectorAll('.staff-tab')].filter(b=>b.getClientRects().length);return {fit:r.left>=-1&&r.right<=innerWidth+1&&r.height<=innerHeight+1,stacked:buttons.every((b,i)=>i===0||b.getBoundingClientRect().top>=buttons[i-1].getBoundingClientRect().bottom-1),targets:buttons.every(b=>b.getBoundingClientRect().height>=44)};});
  assert.ok(drawerLayout.fit&&drawerLayout.stacked&&drawerLayout.targets,'Drawer overflows or section targets are not stacked');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.querySelector('.role-preview .staff-section-drawer')?.open);
  assert.equal(await trigger.getAttribute('aria-expanded'),'false');
  await page.emulateMedia({reducedMotion:'reduce'});
  await trigger.click();
  assert.equal(await drawer.getAttribute('data-gsap-rows'),null,'Reduced motion must not start GSAP drawer tweens');
  assert.equal(await drawer.evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await drawer.locator('.staff-tab').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  await drawer.getByRole('button',{name:'إغلاق قائمة الأقسام'}).click();
  await selectSection('إدارة الحسابات');
  console.log('GSAP engine, animated RTL drawer, keyboard close, responsive fit and reduced motion verified at '+width+'px');
  const tabs=page.getByRole('group',{name:'نوع الحساب'});
  await tabs.waitFor({state:'visible'});
  assert.equal(await tabs.getByRole('button',{name:/الطلاب/}).getAttribute('aria-pressed'),'true','Students must be selected before any tab click');
  assert.equal(await page.locator('[data-demo-account-role="student"]').count(),12);
  assert.equal(await page.locator('[data-demo-account-role]').count(),12);
  for(const [role,label,count] of [['student','الطلاب',12],['teacher','الشيوخ',3],['supervisor','المشرفون',2]]){
   const button=tabs.getByRole('button',{name:new RegExp(label)});
   await button.click();
   assert.equal(await button.getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('[data-demo-account-role="'+role+'"]').count(),count);
   assert.equal(await page.locator('[data-demo-account-role]').count(),count);
   assert.equal(await tabs.locator('[aria-pressed="true"]').count(),1);
  }
  const bounds=await tabs.evaluate(el=>{const a=el.getBoundingClientRect();return {within:a.left>=0&&a.right<=document.documentElement.clientWidth+1,buttons:Array.from(el.querySelectorAll('button')).map(b=>{const r=b.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})};});
  assert.ok(bounds.within&&bounds.buttons.every(b=>b.w>44&&b.h>=78),'Account tabs overflow or small target');
  assert.ok(bounds.buttons.every(b=>Math.abs(b.y-bounds.buttons[0].y)<2),'Account tabs wrap unexpectedly');
  console.log('Step 11: isolated demo account role tabs verified at '+width+'px');
  // Step 12: ordinary reopening always selects students, even after another role and a search.
  const accountSection={click:()=>selectSection('إدارة الحسابات')};
  await page.locator('.account-type-search input').fill('لا توجد نتيجة');
  assert.equal(await page.locator('[data-demo-account-role]').count(),0);
  await selectSection('إنشاء الحسابات وتوزيع الطلاب');
  await accountSection.click();
  assert.equal(await tabs.getByRole('button',{name:/الطلاب/}).getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.account-type-search input').inputValue(),'');
  assert.equal(await page.locator('[data-demo-account-role="student"]').count(),12);
  assert.equal(await page.locator('[data-demo-account-role]').count(),12);
  await tabs.getByRole('button',{name:/الشيوخ/}).click();
  await accountSection.click();
  assert.equal(await tabs.getByRole('button',{name:/الطلاب/}).getAttribute('aria-pressed'),'true');
  console.log('Step 12: default students and account re-entry verified at '+width+'px');
  // Step 13: scoped search cannot reveal accounts belonging to another role.
  const scoped=page.locator('.account-type-search'),field=scoped.locator('input');
  const globalField=page.getByPlaceholder('ابحث عن قسم إداري أو اسم');
  for(const [role,label,needle,other,total] of [
   ['student','الطلاب','يوسف','الشيخ الأول',12],
   ['teacher','الشيوخ','الشيخ الأول','يوسف',3],
   ['supervisor','المشرفون','المشرف الأول','الشيخ الأول',2]
  ]){
   await tabs.getByRole('button',{name:new RegExp(label)}).click();
   assert.equal(await scoped.getAttribute('data-account-search-role'),role);
   assert.equal(await field.inputValue(),'');
   await field.fill(needle);
   assert.equal(await page.locator('[data-demo-account-role]').count(),1);
   assert.equal(await page.locator('[data-demo-account-role="'+role+'"]').count(),1);
   assert.equal(await globalField.inputValue(),'');
   await field.fill(other);
   assert.equal(await page.locator('[data-demo-account-role]').count(),0);
   await scoped.getByRole('button',{name:'مسح البحث'}).click();
   assert.equal(await page.locator('[data-demo-account-role]').count(),total);
   const fit=await scoped.evaluate(el=>{const s=el.querySelector('.search-shell').getBoundingClientRect();return s.left>=0&&s.right<=document.documentElement.clientWidth+1&&s.height>=50;});
   assert.ok(fit,'Scoped account search overflow at '+width+'px');
  }
  console.log('Step 13: role-scoped search, empty results, clear and independent global field verified at '+width+'px');
  // Step 14: test only fictional local accounts; no server delete request.
  await tabs.getByRole('button',{name:/الطلاب/}).click();
  await page.getByRole('button',{name:'حذف جماعي للحسابات'}).click();
  const bulkRows=page.locator('.bulk-account-row'),bulkPanel=page.locator('.bulk-account-panel');
  assert.equal(await bulkRows.count(),12);
  await bulkRows.nth(0).locator('input').check();
  await bulkRows.nth(1).locator('input').check();
  await bulkPanel.getByRole('button',{name:'مراجعة حذف المحدد'}).click();
  const review=page.getByRole('group',{name:'مراجعة الحسابات المحددة'});
  assert.equal(await review.locator('li').count(),2);
  assert.equal(await bulkRows.count(),12);
  assert.ok(await bulkRows.nth(0).locator('input').isDisabled());
  await review.getByRole('button',{name:'رجوع للتحديد'}).click();
  assert.equal(await bulkRows.locator('input:checked').count(),2);
  await bulkPanel.getByRole('button',{name:'مراجعة حذف المحدد'}).click();
  assert.equal(await review.locator('li').count(),2);
  assert.ok(await review.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=document.documentElement.clientWidth+1;}));
  await review.getByRole('button',{name:'تأكيد حذف 2 حساب'}).click();
  await page.locator('[data-demo-account-role="student"]').first().waitFor();
  assert.equal(await page.locator('[data-demo-account-role="student"]').count(),10);
  assert.match(await bulkPanel.innerText(),/المحاكاة فقط/);
  await tabs.getByRole('button',{name:/الشيوخ/}).click();
  assert.equal(await page.locator('[data-demo-account-role="teacher"]').count(),3);
  await tabs.getByRole('button',{name:/المشرفون/}).click();
  assert.equal(await page.locator('[data-demo-account-role="supervisor"]').count(),2);
  assert.equal(await page.getByRole('button',{name:'حذف جماعي للحسابات'}).count(),0);
  console.log('Step 14: selected-only simulated deletion, review, cancellation and role protection verified at '+width+'px');
  // Step 15: shared inline information region pushes subsequent cards down and collapses cleanly.
  await tabs.getByRole('button',{name:/الطلاب/}).click();
  const accounts=page.locator('[data-demo-account-role="student"]');
  const first=accounts.nth(0),second=accounts.nth(1),info=first.locator('.account-info-button');
  const nextTop=await second.evaluate(el=>el.getBoundingClientRect().top+window.scrollY);
  await info.click();
  assert.equal(await info.getAttribute('aria-expanded'),'true');
  const region=first.getByRole('region',{name:'معلومات الحساب'});
  await region.waitFor();
  assert.equal(await info.getAttribute('aria-controls'),await region.getAttribute('id'));
  const geometry=await region.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.previousElementSibling.getBoundingClientRect();return {adjacent:el.previousElementSibling.classList.contains('account-info-button'),below:a.top>=b.bottom-1,within:a.left>=0&&a.right<=document.documentElement.clientWidth+1,animation:getComputedStyle(el).animationName};});
  assert.ok(geometry.adjacent&&geometry.below&&geometry.within);
  assert.equal(geometry.animation,'none');
  assert.ok(await second.evaluate(el=>el.getBoundingClientRect().top+window.scrollY)>nextTop+20);
  await second.locator('.account-info-button').click();
  assert.equal(await first.locator('.account-info-region').count(),0);
  assert.equal(await second.locator('.account-info-region').count(),1);
  await second.locator('.account-info-button').click();
  assert.equal(await page.locator('.account-info-region').count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await info.click();
  assert.match(await region.evaluate(el=>getComputedStyle(el).animationName),/^mishkat-inline-(grow|open)$/);
  await region.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{}))));
  await info.click();
  assert.equal(await first.locator('.account-info-region').count(),0);
  await page.emulateMedia({reducedMotion:'reduce'});
  console.log('Step 15: adjacent inline information, document flow, collapse and motion verified at '+width+'px');
  // Step 16: actual shared edit region in the isolated demo.
  const editButton=first.locator('.account-edit-button');
  const original=await first.locator('b').first().innerText();
  const beforeEdit=await second.evaluate(el=>el.getBoundingClientRect().top+window.scrollY);
  await editButton.click();
  const editRegion=first.getByRole('region',{name:'تعديل الحساب'});
  await editRegion.waitFor();
  assert.equal(await editButton.getAttribute('aria-expanded'),'true');
  assert.equal(await editButton.getAttribute('aria-controls'),await editRegion.getAttribute('id'));
  const editGeometry=await editRegion.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.previousElementSibling.getBoundingClientRect();return {adjacent:el.previousElementSibling.classList.contains('account-edit-button'),below:a.top>=b.bottom-1,within:a.left>=0&&a.right<=document.documentElement.clientWidth+1,animation:getComputedStyle(el).animationName};});
  assert.ok(editGeometry.adjacent&&editGeometry.below&&editGeometry.within);
  assert.equal(editGeometry.animation,'none');
  assert.ok(await second.evaluate(el=>el.getBoundingClientRect().top+window.scrollY)>beforeEdit+20);
  await editRegion.getByLabel('الاسم',{exact:true}).fill('اسم مؤقت');
  await editRegion.getByRole('button',{name:'إلغاء',exact:true}).click();
  assert.equal(await first.locator('.account-edit-region').count(),0);
  assert.equal(await first.locator('b').first().innerText(),original);
  await info.click();
  await editButton.click();
  assert.equal(await first.locator('.account-info-region').count(),0);
  await second.locator('.account-edit-button').click();
  assert.equal(await first.locator('.account-edit-region').count(),0);
  await second.locator('.account-edit-button').click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await editButton.click();
  assert.match(await editRegion.evaluate(el=>getComputedStyle(el).animationName),/^mishkat-inline-(grow|open)$/);
  await editRegion.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{}))));
  await editRegion.getByLabel('الاسم',{exact:true}).fill('اسم معدل تجريبي');
  await editRegion.getByRole('button',{name:'حفظ التعديل'}).click();
  assert.equal(await first.locator('.account-edit-region').count(),0);
  assert.equal(await first.locator('b').first().innerText(),'اسم معدل تجريبي');
  await page.emulateMedia({reducedMotion:'reduce'});
  console.log('Step 16: inline edit, displacement, cancellation, exclusivity and local save verified at '+width+'px');
  // Step 17: local circle edit shares the real disclosure and layout behavior.
  await selectSection('الحلقات');
  const circles=page.locator('[data-demo-circle]'),circleFirst=circles.nth(0),circleSecond=circles.nth(1),circleButton=circleFirst.locator('.circle-edit-button');
  const circleName=await circleFirst.locator('b').innerText(),circleTop=await circleSecond.evaluate(el=>el.getBoundingClientRect().top+window.scrollY);
  await circleButton.click();
  const circleRegion=circleFirst.getByRole('region',{name:'تعديل الحلقة'});
  await circleRegion.waitFor();
  assert.equal(await circleButton.getAttribute('aria-expanded'),'true');
  assert.equal(await circleButton.getAttribute('aria-controls'),await circleRegion.getAttribute('id'));
  assert.ok(await circleRegion.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.previousElementSibling.getBoundingClientRect();return el.previousElementSibling.classList.contains('circle-edit-button')&&a.top>=b.bottom-1&&a.left>=0&&a.right<=document.documentElement.clientWidth+1&&getComputedStyle(el).animationName==='none';}));
  assert.ok(await circleSecond.evaluate(el=>el.getBoundingClientRect().top+window.scrollY)>circleTop+20);
  await circleRegion.getByLabel('اسم الحلقة').fill('اسم مؤقت');
  await circleRegion.getByRole('button',{name:'إلغاء',exact:true}).click();
  assert.equal(await circleFirst.locator('.circle-edit-region').count(),0);
  assert.equal(await circleFirst.locator('b').innerText(),circleName);
  await circleButton.click();
  await circleSecond.locator('.circle-edit-button').click();
  assert.equal(await circleFirst.locator('.circle-edit-region').count(),0);
  await circleSecond.locator('.circle-edit-button').click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await circleButton.click();
  assert.match(await circleRegion.evaluate(el=>getComputedStyle(el).animationName),/^mishkat-inline-(grow|open)$/);
  await circleRegion.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{}))));
  await circleRegion.getByLabel('اسم الحلقة').fill('حلقة معدلة تجريبية');
  await circleRegion.getByRole('button',{name:'حفظ التعديل'}).click();
  assert.equal(await circleFirst.locator('.circle-edit-region').count(),0);
  assert.equal(await circleFirst.locator('b').innerText(),'حلقة معدلة تجريبية');
  await page.emulateMedia({reducedMotion:'reduce'});
  console.log('Step 17: circle inline edit, flow, cancellation, motion and local save verified at '+width+'px');
  // Step 18: non-owner simulation must not expose appointment.
  await selectSection('إدارة الحسابات');
  await page.getByRole('group',{name:'نوع الحساب'}).getByRole('button',{name:/المشرفون/}).click();
  assert.equal(await page.locator('.director-settings-card').count(),0);
  assert.equal(await page.getByText('تعيين مدير التحفيظ',{exact:true}).count(),0);
  console.log('Step 18: non-owner simulation cannot access director appointment at '+width+'px');
  // Step 19: shared date control in fictional student creation.
  await selectSection('إنشاء الحسابات وتوزيع الطلاب');
  const birth=page.locator('.student-birth-date'),birthInput=birth.locator('input');
  assert.equal(await birthInput.getAttribute('type'),'date');
  assert.equal(await page.getByLabel('العمر',{exact:true}).count(),0);
  await birthInput.fill('2014-02-01');
  assert.match(await birth.innerText(),/العمر المحسوب/);
  assert.ok(await birthInput.evaluate(el=>{const r=el.getBoundingClientRect();return el.validity.valid&&r.left>=0&&r.right<=document.documentElement.clientWidth+1;}));
  await birthInput.fill('2099-01-01');
  assert.equal(await birthInput.evaluate(el=>el.validity.valid),false);
  await birthInput.fill('2014-02-01');
  await page.getByLabel('الاسم الثلاثي').fill('طالب ميلاد تجريبي');
  const nationalityInput=page.locator('.student-nationality input');
  await nationalityInput.fill(' ');assert.equal(await nationalityInput.evaluate(el=>el.validity.valid),false);
  await nationalityInput.fill('مصري');assert.ok(await nationalityInput.evaluate(el=>{const r=el.getBoundingClientRect();return el.validity.valid&&r.left>=0&&r.right<=document.documentElement.clientWidth+1;}));
  const starts=page.getByRole('group',{name:'نقطتا بداية الحفظ والمراجعة'});
  await starts.getByLabel('بداية الحفظ',{exact:true}).fill('الناس: 1');
  await starts.getByLabel('بداية المراجعة',{exact:true}).fill('البقرة: 5');
  assert.ok(await starts.evaluate(el=>Array.from(el.querySelectorAll('input')).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=document.documentElement.clientWidth+1&&r.height>=44;})));
  await page.getByRole('button',{name:'إضافة بيانات وهمية'}).click();
  await selectSection('إدارة الحسابات');
  const created=page.locator('[data-demo-account-role="student"]').filter({hasText:'طالب ميلاد تجريبي'});
  await created.locator('.account-info-button').click();
  assert.match(await created.innerText(),/2014-02-01/);
  console.log('Step 19: date field, age preview, invalid date and fictional account creation verified at '+width+'px');
  // Step 20: preserve actual chosen nationality through local create and edit.
  assert.match(await created.innerText(),/الجنسية: مصري/);
  await created.locator('.account-edit-button').click();
  const natRegion=created.getByRole('region',{name:'تعديل الحساب'});
  assert.equal(await natRegion.locator('.student-nationality input').inputValue(),'مصري');
  await natRegion.locator('.student-nationality input').fill('يمني');
  await natRegion.getByRole('button',{name:'حفظ التعديل'}).click();
  await created.locator('.account-info-button').click();
  assert.match(await created.innerText(),/الجنسية: يمني/);
  assert.match(await created.innerText(),/2014-02-01/);
  console.log('Step 20: nationality creation, editing and preserved birth date verified at '+width+'px');
  // Step 21: verify separate saved starts and independent edits.
  assert.match(await created.innerText(),/بداية الحفظ: الناس: 1/);
  assert.match(await created.innerText(),/بداية المراجعة: البقرة: 5/);
  await created.locator('.account-edit-button').click();
  const startRegion=created.getByRole('region',{name:'تعديل الحساب'});
  assert.equal(await startRegion.getByLabel('بداية الحفظ',{exact:true}).inputValue(),'الناس: 1');
  await startRegion.getByLabel('بداية الحفظ',{exact:true}).fill('الفلق: 2');
  await startRegion.getByRole('button',{name:'حفظ التعديل'}).click();
  await created.locator('.account-info-button').click();
  assert.match(await created.innerText(),/بداية الحفظ: الفلق: 2/);
  assert.match(await created.innerText(),/بداية المراجعة: البقرة: 5/);
  console.log('Step 21: independent memorization and review starts, create and edit verified at '+width+'px');
  // Step 22: shared profile display and edit use saved values, including birth date.
  const profile=created.locator('.student-profile-details');
  assert.equal(await profile.count(),1);
  assert.match(await profile.innerText(),/تاريخ الميلاد: 2014-02-01/);
  assert.match(await profile.innerText(),/الجنسية: يمني/);
  assert.match(await profile.innerText(),/بداية الحفظ: الفلق: 2/);
  assert.match(await profile.innerText(),/بداية المراجعة: البقرة: 5/);
  assert.ok(await profile.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=document.documentElement.clientWidth+1&&el.scrollWidth<=el.clientWidth+1;}));
  await created.locator('.account-edit-button').click();
  const profileEdit=created.getByRole('region',{name:'تعديل الحساب'});
  assert.equal(await profileEdit.locator('.student-birth-date input').inputValue(),'2014-02-01');
  assert.equal(await profileEdit.locator('.student-nationality input').inputValue(),'يمني');
  assert.equal(await profileEdit.getByLabel('بداية الحفظ',{exact:true}).inputValue(),'الفلق: 2');
  assert.equal(await profileEdit.getByLabel('بداية المراجعة',{exact:true}).inputValue(),'البقرة: 5');
  await profileEdit.locator('.student-birth-date input').fill('2013-05-01');
  await profileEdit.getByRole('button',{name:'حفظ التعديل'}).click();
  await created.locator('.account-info-button').click();
  assert.match(await profile.innerText(),/تاريخ الميلاد: 2013-05-01/);
  assert.match(await profile.innerText(),/الجنسية: يمني/);
  assert.match(await profile.innerText(),/بداية الحفظ: الفلق: 2/);
  assert.match(await profile.innerText(),/بداية المراجعة: البقرة: 5/);
  await tabs.getByRole('button',{name:/الشيوخ/}).click();
  await page.locator('[data-demo-account-role="teacher"]').first().locator('.account-info-button').click();
  assert.equal(await page.locator('.student-profile-details').count(),0);
  console.log('Step 22: shared student profile, prefilled edit, local save and role separation verified at '+width+'px');
  // Step 23: transfer summary reveals exactly two fictional contact fields.
  await selectSection('إنشاء الحسابات وتوزيع الطلاب');
  const transferRow=page.locator('[data-demo-account-role="student"]').first();
  await transferRow.locator('.account-info-button').click();
  const transferSummary=transferRow.getByRole('group',{name:'بيانات التحقق من الطالب'});
  assert.equal(await transferSummary.locator(':scope > div').count(),2);
  assert.match(await transferSummary.innerText(),/رقم الهوية أو الجواز/);
  assert.match(await transferSummary.innerText(),/جوال ولي الأمر/);
  assert.equal(await transferRow.locator('.student-profile-details').count(),0);
  assert.equal(await transferRow.getByText('اسم المستخدم',{exact:true}).count(),0);
  assert.ok(await transferSummary.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=document.documentElement.clientWidth+1&&el.scrollWidth<=el.clientWidth+1;}));
  await transferRow.locator('.account-info-button').click();
  assert.equal(await transferSummary.count(),0);
  await selectSection('إدارة الحسابات');
  await page.locator('[data-demo-account-role="student"]').first().locator('.account-info-button').click();
  assert.equal(await page.locator('.student-profile-details').count(),1);
  assert.equal(await page.locator('.transfer-contact-fields').count(),0);
  console.log('Step 23: two-field transfer disclosure, responsive fit and full profile isolation verified at '+width+'px');
  // Step 24: real shared HifzReader in isolated student simulation.
  await page.getByRole('button',{name:'تغيير الحساب أو الصلاحيات'}).click();
  await page.locator('.role-preview select').first().selectOption('student');
  await page.getByRole('button',{name:'بدء المحاكاة'}).click();
  const studentNav=page.getByRole('navigation',{name:'أقسام الحساب التجريبي'});
  await studentNav.getByRole('button',{name:'المصحف والحفظ'}).click();
  const hifz=page.locator('.hifz-study[data-hifz-mode="demo"]');
  await hifz.waitFor();
  const startHifz=hifz.getByRole('button',{name:/ابدأ الحفظ/});
  await startHifz.waitFor();
  await hifz.getByLabel('السورة',{exact:true}).selectOption('114');
  await hifz.getByLabel('من آية',{exact:true}).selectOption('2');
  await hifz.getByLabel('إلى آية',{exact:true}).selectOption('3');
  assert.ok(await hifz.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=document.documentElement.clientWidth+1&&el.scrollWidth<=el.clientWidth+1;}));
  await startHifz.click();
  assert.equal(await hifz.locator('.reader').count(),1);
  assert.equal(await hifz.locator('audio').count(),1);
  await hifz.getByRole('button',{name:'تم الحفظ',exact:true}).click();
  await hifz.getByText('تمت المحاكاة فقط — لم يحفظ أي سجل.',{exact:true}).waitFor();
  await studentNav.getByRole('button',{name:'تقدمي ومراجعتي'}).click();
  assert.equal(await page.locator('.hifz-study').count(),0);
  assert.equal(await page.locator('.role-preview audio').count(),0);
  assert.match(await page.locator('.role-preview .content').innerText(),/114/);
  console.log('Step 24: shared reader, verse selection, local mark and navigation cleanup verified at '+width+'px');
  // Step 25: canonical counts, bounds, single/full shortcuts and range change.
  await studentNav.getByRole('button',{name:'المصحف والحفظ'}).click();
  const rangeCard=hifz.getByRole('group',{name:'اختيار السورة ونطاق الآيات'});
  const surahSelect=rangeCard.getByLabel('السورة',{exact:true}),fromSelect=rangeCard.getByLabel('من آية',{exact:true}),toSelect=rangeCard.getByLabel('إلى آية',{exact:true});
  assert.equal(await surahSelect.locator('option').count(),114);
  await surahSelect.selectOption('2');
  assert.equal(await fromSelect.locator('option').count(),286);
  await fromSelect.selectOption('286');
  assert.equal(await toSelect.inputValue(),'286');
  assert.equal(await toSelect.locator('option').count(),1);
  await surahSelect.selectOption('112');
  assert.equal(await fromSelect.inputValue(),'1');
  assert.equal(await toSelect.inputValue(),'4');
  await fromSelect.selectOption('3');
  await rangeCard.getByRole('button',{name:'آية واحدة'}).click();
  assert.equal(await toSelect.inputValue(),'3');
  await rangeCard.getByRole('button',{name:'السورة كاملة'}).click();
  assert.equal(await fromSelect.inputValue(),'1');
  assert.equal(await toSelect.inputValue(),'4');
  await fromSelect.selectOption('2');
  await toSelect.selectOption('3');
  assert.ok(await rangeCard.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=document.documentElement.clientWidth+1&&[...el.querySelectorAll('select,button')].every(x=>{const b=x.getBoundingClientRect();return b.height>=44&&b.left>=0&&b.right<=document.documentElement.clientWidth+1;});}));
  await startHifz.click();
  assert.ok(await hifz.getByRole('button',{name:'السابقة',exact:true}).isDisabled());
  await hifz.getByRole('button',{name:'التالية',exact:true}).click();
  assert.ok(await hifz.getByRole('button',{name:'التالية',exact:true}).isDisabled());
  await hifz.getByRole('button',{name:'تعديل خطة الحفظ'}).click();
  assert.equal(await fromSelect.inputValue(),'2');
  assert.equal(await toSelect.inputValue(),'3');
  console.log('Step 25: all surahs, bounded range, shortcuts, mobile fit and navigation limits verified at '+width+'px');
  // Step 26: deterministic simulated media lifecycle; no external audio dependency.
  const mode=hifz.getByRole('group',{name:'طريقة الاستماع'});
  assert.ok(await mode.getByRole('radio',{name:'آية آية',exact:true}).isChecked());
  assert.ok(await mode.evaluate(el=>[...el.querySelectorAll('label')].every(x=>{const r=x.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=document.documentElement.clientWidth+1;})));
  // Fake playback only, while the actual component handles ended events and range navigation.
  await page.route('https://cdn.islamic.network/**',route=>route.fulfill({status:200,contentType:'audio/wav',body:Buffer.from('524946462600000057415645666d74201000000001000100401f0000803e00000200100064617461020000000000','hex')}));
  await page.evaluate(()=>{HTMLMediaElement.prototype.play=function(){return Promise.resolve();};HTMLMediaElement.prototype.pause=function(){};});
  await startHifz.click();
  const listen=hifz.getByRole('button',{name:'استمع للتلاوة',exact:true}),stopListen=hifz.getByRole('button',{name:'إيقاف التلاوة',exact:true});
  const player=hifz.locator('audio'),endAudio=()=>player.dispatchEvent('ended');
  await listen.click();
  const firstSrc=await player.getAttribute('src');
  for(let i=0;i<3;i++)await endAudio();
  await listen.waitFor();
  assert.equal(await player.getAttribute('src'),firstSrc);
  assert.ok(await hifz.getByRole('button',{name:'السابقة',exact:true}).isDisabled());
  assert.equal(await hifz.getByText('اكتمل الاستماع إلى الآية الحالية.',{exact:true}).count(),1);
  await hifz.getByRole('button',{name:'تعديل خطة الحفظ'}).click();
  await mode.getByRole('radio',{name:'استماع متتابع',exact:true}).check();
  await startHifz.click();
  await listen.click();
  for(let i=0;i<3;i++)await endAudio();
  assert.notEqual(await player.getAttribute('src'),firstSrc);
  assert.ok(await hifz.getByRole('button',{name:'التالية',exact:true}).isDisabled());
  for(let i=0;i<3;i++)await endAudio();
  await listen.waitFor();
  assert.equal(await hifz.getByText('اكتمل الاستماع إلى النطاق المحدد.',{exact:true}).count(),1);
  await hifz.getByRole('button',{name:'إعادة النطاق من البداية'}).click();
  await listen.click();await stopListen.click();
  for(let i=0;i<4;i++)await endAudio();
  assert.equal(await player.getAttribute('src'),firstSrc);
  assert.ok(await hifz.getByRole('button',{name:'السابقة',exact:true}).isDisabled());
  await studentNav.getByRole('button',{name:'تقدمي ومراجعتي'}).click();
  assert.equal(await hifz.count(),0);
  console.log('Step 26: both listening modes, range completion, stop and responsive controls verified at '+width+'px');
  await page.close();
  console.log('Browser login layout passed at '+width+'px');
 }
}finally{await browser?.close();server.kill('SIGTERM');}
