import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/dashboard-card-motion.ts'),code=transpile('src/components/HistoryRecordGroup.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/achievement-entrance'||n.endsWith('.css'))return {};throw Error(n);};
const {HistoryRecordGroup,historyAttendanceTone}=load(code,n=>resolve(React,n));
assert.deepEqual(['حاضر','غائب','مستأذن','متأخر',null,'unknown'].map(historyAttendanceTone),['present','absent','excused','late','','']);
let effect,played=0,cleaned=0;const mock={...React,useRef:()=>({current:{}}),useEffect(fn){effect=fn;}};
const {HistoryRecordGroup:invoke}=load(code,n=>n==='../lib/achievement-entrance'?{bindAchievementEntrance(){played++;return()=>cleaned++;}}:resolve(mock,n));
invoke({label:'سجل الحضور',revision:[]});const stop=effect();assert.equal(played,1);stop();assert.equal(cleaned,1);
const checks={
 'src/components/AttendanceHistoryPanel.tsx':['<HistoryRecordGroup className="audit-entries"','data?.rows.map(r=>','stamp(r.saved_at)','r.actor_name||','r.day>saudiToday()','attendanceHistoryDay({data:{circle:row.circle_id,day:row.day}})','onClick={()=>void load(true)}','data?.hasMore','ref={searchResults}'],
 'src/components/TeacherAttendancePanel.tsx':['<HistoryRecordGroup label="سجل تحضير الشيوخ"','data.history.map(e=>','key={e.seq}','time(e.recorded_at)','e.actor_name','tone(e.state)','offset===0','data.hasMore'],
 'src/components/FamilyDashboard.tsx':['<HistoryRecordGroup label="سجل الحضور"','data.attendance.map((r,i)=>','historyAttendanceTone(r.state)','dualDate(r.day)','r.circle_name','<AchievementCardGroup variant="records"','data-m59-record=""','data-record={r.from_surah&&r.to_surah?r.kind:','r.grade&&','لم يسمّع']
};for(const [path,tokens] of Object.entries(checks)){const s=readFileSync(path,'utf8');for(const token of tokens)assert.ok(s.includes(token),path+': '+token);}
const h=React.createElement;
const rows=Array.from({length:12},(_,i)=>h('article',{key:i,className:'m59-family-attendance'},h('span',null,'2026-12-05 · حلقة تجريبية '+i),h('b',{className:'status-pill '+historyAttendanceTone(['حاضر','غائب','مستأذن','متأخر'][i%4])},['حاضر','غائب','مستأذن','متأخر'][i%4])));
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h(HistoryRecordGroup,{label:'سجل الحضور',revision:rows},...rows)));
const css=['src/mishkat.css','src/m59-record-history.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.animateDashboardCards(document.querySelector('[data-m59-history]'))};window.cancel=()=>stop?.();},motion);
 const root=page.locator('[data-m59-history]'),cards=root.locator('article');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m59-history]').dataset.m21Motion==='gsap');
  assert.ok(await cards.nth(11).evaluate(e=>e.style.transform===''&&e.style.opacity===''));
  await page.waitForFunction(()=>!document.querySelector('[data-m59-history]').dataset.m21Motion);
  assert.equal(await cards.count(),12);assert.deepEqual(await cards.locator('.status-pill').evaluateAll(es=>es.slice(0,4).map(e=>e.className)),['status-pill present','status-pill absent','status-pill excused','status-pill late']);
  for(const card of await cards.all())assert.ok(await card.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1;}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m59-history]').dataset.m21Motion==='waapi');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m59-history]').dataset.m21Motion);assert.equal(await cards.first().evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await root.getAttribute('data-m21-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await root.getAttribute('data-m21-motion'),null);
  console.log('M59 record order, semantic states, bounded GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
