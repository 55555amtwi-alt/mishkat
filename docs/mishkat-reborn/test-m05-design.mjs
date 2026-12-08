import assert from 'node:assert/strict';
import {readFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=new URL('../../',import.meta.url);
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
const t=JSON.parse(read('./M05-tokens.json')),html=read('./M05-preview.html');
assert.deepEqual(JSON.parse(html.match(/<script id="tokens" type="application\/json">([\s\S]*?)<\/script>/)[1]),t);
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const p=JSON.parse(read('../../src/lib/palettes.json'));
assert.equal(p.length,36);assert.deepEqual(p.map(x=>x.id),t.preservePaletteIds);
for(const f of t.sourceAssets){assert.equal(git('rev-parse','HEAD:'+f.path),f.blob,f.path);assert.equal(git('hash-object',f.path),f.blob,f.path);}
assert.equal(t.defaultPalette,'p11');assert.equal(t.defaultAppearance,'light');assert.match(read('../../src/lib/appearance.ts'),/p11/);
const actualCss=read('../../src/palettes.css');
for(const theme of ['light','dark']){const line=actualCss.split('\n').find(l=>l.includes('palette="p11"')&&l.includes('appearance="'+theme+'"'));const v=Object.fromEntries([...line.matchAll(/--brand-([\w-]+):(#\w{6});/g)].map(m=>[m[1],m[2]]));for(const [k,source] of Object.entries({bg:'bg',panel:'panel',ink:'ink',muted:'muted',primary:'accent',onPrimary:'on-accent',border:'line',focus:'accent'}))assert.equal(t.baselineColors[theme][k],v[source]);}
const pairs=[["ink","bg",4.5],["ink","panel",4.5],["muted","panel",4.5],["primary","panel",4.5],["onPrimary","primary",4.5],["gold","panel",4.5],["success","panel",4.5],["error","panel",4.5],["warning","panel",4.5],["info","panel",4.5],["border","panel",3],["border","bg",3],["focus","panel",3],["focus","bg",3]];
const lum=hex=>{assert.match(hex,/^#[0-9a-f]{6}$/i);const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};
for(const [theme,c] of Object.entries(t.proposedColors))for(const [a,b,min] of pairs){const ra=(Math.max(lum(c[a]),lum(c[b]))+.05)/(Math.min(lum(c[a]),lum(c[b]))+.05);assert.ok(ra>=min,theme+' '+a+'/'+b+' '+ra);console.log('M05 contrast '+theme+' '+a+'/'+b+' '+ra.toFixed(2));}
assert.equal(t.roles.length,7);assert.equal(t.states.length,6);
console.log('M05 static PASS: 28 contrast pairs, 36 palette IDs, preserved assets and identical embedded tokens');
if(process.argv.includes('--static-only'))process.exit(0);
assert.ok(process.env.M05_PLAYWRIGHT,'M05_PLAYWRIGHT is required');
const require=createRequire(import.meta.url),{chromium}=require(process.env.M05_PLAYWRIGHT);
const out=process.env.M05_ARTIFACT_DIR;assert.ok(out);mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});let count=0,shots=0;
try{const page=await browser.newPage({viewport:{width:390,height:900},reducedMotion:'no-preference'});
const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',req=>{if(/^https?:/i.test(req.url()))external.push(req.url());});await page.route(/^https?:/i,route=>route.abort());
await page.goto(new URL('./M05-preview.html',import.meta.url).href);await page.evaluate(()=>document.fonts.ready);assert.ok(await page.locator('header img').evaluate(e=>e.complete&&e.naturalWidth>0));assert.ok(await page.evaluate(()=>document.fonts.check('16px Tajawal')&&[...document.fonts].some(f=>f.family==='Tajawal'&&f.status==='loaded')));
for(const width of t.breakpoints){await page.setViewportSize({width,height:900});for(const variant of ['baseline','proposal'])for(const theme of ['light','dark'])for(const role of t.roles){await page.selectOption('#variant',variant);await page.selectOption('#theme',theme);await page.selectOption('#role',role.id);assert.equal(await page.locator('#role-title').textContent(),role.title);assert.equal(await page.locator('#role-items .item').count(),role.items.length);assert.equal(await page.locator('html').getAttribute('dir'),'rtl');if(role.id==='guest')assert.ok(await page.locator('#login-art').evaluate(e=>e.complete&&e.naturalWidth>0&&!e.hidden));else assert.ok(await page.locator('#login-art').evaluate(e=>e.hidden));
const check=await page.evaluate(()=>({fits:document.documentElement.scrollWidth<=innerWidth+1,min:Math.min(...[...document.querySelectorAll('button,select')].filter(e=>!e.disabled).map(e=>Math.min(e.getBoundingClientRect().width,e.getBoundingClientRect().height))),bg:getComputedStyle(document.body).backgroundColor}));assert.ok(check.fits,JSON.stringify({width,variant,theme,role:role.id,check}));assert.ok(check.min>=44,JSON.stringify(check));const color=(variant==='proposal'?t.proposedColors:t.baselineColors)[theme].bg;const rgb='rgb('+color.slice(1).match(/../g).map(v=>parseInt(v,16)).join(', ')+')';assert.equal(check.bg,rgb);
if(width===390||width===1440){await page.screenshot({path:join(out,variant+'-'+theme+'-'+role.id+'-'+width+'.png'),fullPage:true,animations:'disabled'});shots++;}count++;}}
await page.setViewportSize({width:390,height:900});await page.selectOption('#variant','proposal');await page.selectOption('#theme','light');await page.selectOption('#role','student');for(const state of t.states){await page.selectOption('#state-select',state);assert.equal(await page.locator('#state-message').getAttribute('data-state'),state);assert.equal(await page.locator('#demo-action').isDisabled(),state==='pending'||state==='disabled');assert.ok((await page.locator('#state-message').textContent()).length>0);}
await page.selectOption('#state-select','idle');await page.locator('#role').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'demo-action');assert.equal(await page.locator('#demo-action').evaluate(e=>getComputedStyle(e).outlineStyle),'solid');await page.keyboard.press('Enter');assert.match(await page.locator('#action-note').textContent(),/لم يُرسل طلب/);
await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('#demo-action').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');assert.equal(await page.locator('#role-sample').evaluate(e=>getComputedStyle(e).animationDuration),'0s');assert.equal(external.length,0,JSON.stringify(external));assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(count,168);assert.equal(shots,56);console.log('M05 browser PASS: '+count+' responsive role/theme/variant combinations, '+shots+' screenshots, six states, keyboard focus, reduced motion, no external requests or JS errors');}finally{await browser.close()}
