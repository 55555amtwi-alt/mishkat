import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {join,basename} from 'node:path';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const root=process.cwd(),dir=mkdtempSync(join(root,'.stage04-fixture-'));
let server,browser;
try{
 writeFileSync(join(dir,'index.html'),'<html lang="ar" dir="rtl"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module" src="./entry.tsx"></script></body></html>');
 writeFileSync(join(dir,'entry.tsx'),`import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {LearningStartSelect} from '../src/components/LearningStartSelect';
import '../src/mishkat.css';
function Fixture(){
 const [mem,setMem]=useState(''),[review,setReview]=useState(''),[direction,setDirection]=useState<'ascending'|'descending'>('ascending'),[theme,setTheme]=useState('light'),[saved,setSaved]=useState(''),[resetEpoch,setResetEpoch]=useState(0);
 return <main className={'mishkat '+theme} dir="rtl"><form className="staff-form account-create-form" onSubmit={e=>{e.preventDefault();setSaved(JSON.stringify([mem,review,direction]));}}><LearningStartSelect key={"memorization-"+resetEpoch} title="بداية الحفظ" value={mem} onChange={setMem} direction={direction}/><LearningStartSelect key={"review-"+resetEpoch} title="بداية المراجعة" value={review} onChange={setReview} direction="ascending"/><button type="button" onClick={()=>setDirection(d=>d==='ascending'?'descending':'ascending')}>الاتجاه</button><button type="button" onClick={()=>setTheme(t=>t==='light'?'dark':'light')}>المظهر</button><button type="button" onClick={()=>{setMem('');setReview('');setSaved('');setResetEpoch(v=>v+1);}}>إعادة ضبط</button><button type="submit">حفظ تجريبي</button><output>{saved}</output></form></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);`);
 server=await createServer({configFile:false,root,logLevel:'error',server:{host:'127.0.0.1',port:4194,strictPort:true},optimizeDeps:{include:['react','react-dom/client','react/jsx-runtime']}});
 await server.listen();browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390});
  try{
   await page.goto('http://127.0.0.1:4194/'+basename(dir)+'/index.html');
   const mem=page.getByRole('group',{name:'بداية الحفظ'}),review=page.getByRole('group',{name:'بداية المراجعة'});
   await mem.waitFor({state:'visible',timeout:30000});
   const ms=mem.getByLabel('السورة'),ma=mem.getByLabel('الآية'),rs=review.getByLabel('السورة'),ra=review.getByLabel('الآية');
   for(const theme of ['light','dark']){
    if(!(await page.locator('main').getAttribute('class')).includes(theme))await page.getByRole('button',{name:'المظهر'}).click();
    await page.getByRole('button',{name:'إعادة ضبط'}).click();
    assert.equal(await ms.inputValue(),'');assert.equal(await rs.inputValue(),'');assert.ok(await ma.isDisabled());assert.ok(await ra.isDisabled());
    assert.equal(await ms.locator('option').count(),115);
    // Reset while both controlled values are already empty (surah drafts only).
    await ms.selectOption('2');await rs.selectOption('114');
    assert.equal(await ma.inputValue(),'');assert.equal(await ra.inputValue(),'');
    await page.getByRole('button',{name:'إعادة ضبط'}).click();
    assert.equal(await ms.inputValue(),'');assert.equal(await rs.inputValue(),'');assert.ok(await ma.isDisabled());assert.ok(await ra.isDisabled());
    // Reset a committed memorization pair and an incomplete review draft together.
    await ms.selectOption('1');await ma.selectOption('7');await rs.selectOption('114');
    await page.getByRole('button',{name:'إعادة ضبط'}).click();
    assert.equal(await ms.inputValue(),'');assert.equal(await rs.inputValue(),'');assert.ok(await ma.isDisabled());assert.ok(await ra.isDisabled());
    await page.getByRole('button',{name:'حفظ تجريبي'}).click();assert.equal(await page.locator('output').textContent(),'');
    await ms.selectOption('2');assert.equal(await ma.locator('option').count(),287);assert.equal(await ma.inputValue(),'');
    await ma.selectOption('286');await rs.selectOption('114');assert.equal(await ra.locator('option').count(),7);await ra.selectOption('6');
    await page.getByRole('button',{name:'الاتجاه'}).click();assert.equal(await ms.inputValue(),'2');assert.equal(await ma.inputValue(),'286');assert.equal(await rs.inputValue(),'114');assert.equal(await ra.inputValue(),'6');
    const direction=await ms.locator('option').nth(1).getAttribute('value')==='114'?'descending':'ascending';
    await page.getByRole('button',{name:'حفظ تجريبي'}).click();const saved=JSON.parse(await page.locator('output').textContent());assert.ok(saved[0].endsWith('286')&&saved[1].endsWith('6'));assert.equal(saved[2],direction);
    await ms.selectOption('1');assert.equal(await ma.inputValue(),'');assert.equal(await ma.locator('option').count(),8);assert.equal(await ra.inputValue(),'6');
    await page.emulateMedia({reducedMotion:'reduce'});await ma.selectOption('7');
    assert.equal(await mem.locator('.learning-start-cue').getAttribute('data-m40-motion'),null);
    for(const el of [ms,ma,rs,ra]){await el.focus();assert.ok(await el.evaluate(e=>e===document.activeElement));assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));}
    await page.emulateMedia({reducedMotion:'no-preference'});
    console.log('Stage 04 actual React selectors: independent pairs, bounds, reset, RTL, direction and reduced motion '+width+'px '+theme);
   }
  }finally{await page.close();}
 }
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
