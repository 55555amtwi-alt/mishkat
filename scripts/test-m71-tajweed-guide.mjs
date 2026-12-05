import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const reader=readFileSync('src/components/HifzReader.tsx','utf8');
const rules=reader.match(/const rules:[\s\S]*?\n};/)[0];
const source=reader.slice(reader.indexOf('function TajweedGuide('));
assert.ok(reader.includes('<TajweedGuide parts={parts} showRules={showRules} hidden={hidden}/>'));
assert.ok(reader.includes('parts.map(p=>p.text).join(\'\')!==canonical'));
const code=ts.transpileModule("import {useEffect,useRef,useState} from 'react';\n"+rules+"\n"+source+"\nexport {TajweedGuide};",{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const jsx=await import('react/jsx-runtime'),ex={};
new Function('exports','require',code)(ex,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;throw Error(n)});
const h=React.createElement,parts=[{text:'SYNTHETIC-PRIVATE-VERSE',rule:'g'},{text:'x',rule:'g'},{text:'y',rule:'q'}];
const render=(props)=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study'},h(ex.TajweedGuide,props))));
const visible=render({parts,hidden:false,showRules:true});
for(const s of [visible,render({parts,hidden:true,showRules:true}),render({parts,hidden:false,showRules:false}),render({parts:null,hidden:false,showRules:true})]){
 assert.equal((s.match(/data-m71-rule=/g)||[]).length,17);
 assert.ok(!s.includes('SYNTHETIC-PRIVATE-VERSE'));
}
assert.ok(visible.includes('data-m71-current='));
for(const props of [{parts,hidden:true,showRules:true},{parts,hidden:false,showRules:false},{parts:null,hidden:false,showRules:true}])assert.ok(!render(props).includes('data-m71-current='));
const css=['src/mishkat.css','src/m71-tajweed-guide.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 await page.setContent(visible);await page.addStyleTag({content:css});
 for(const theme of ['light','dark']){
  await page.evaluate(t=>document.querySelector('main').className='mishkat '+t,theme);
  const guide=page.locator('[data-m71-guide]'),summary=guide.locator('summary');
  await summary.focus();await page.keyboard.press('Enter');
  assert.equal(await guide.getAttribute('open'),'');
  assert.equal(await guide.locator('[data-m71-current] li').count(),2);
  assert.equal(await guide.locator('[data-m71-rule]').count(),17);
  for(const el of await guide.locator('summary,[data-m71-rule]').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&(e.tagName!=='SUMMARY'||r.height>=44)}));
  assert.ok(await guide.locator('.hifz-tajweed-swatch').first().evaluate(e=>getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)'));
  await summary.focus();await page.keyboard.press('Enter');assert.equal(await guide.getAttribute('open'),null);
  console.log('M71 native disclosure, verified rule deduplication, RTL, colors, hidden state and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
