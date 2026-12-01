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
  await page.locator('#code').fill('synthetic-test-only');
  await page.locator('.login-eye').click();
  assert.equal(await page.locator('#code').getAttribute('type'),'text');
  await page.locator('.login-eye').click();
  assert.equal(await page.locator('#code').getAttribute('type'),'password');
  await page.locator('#code').clear();
  await page.close();
  console.log('Browser login layout passed at '+width+'px');
 }
}finally{await browser?.close();server.kill('SIGTERM');}
