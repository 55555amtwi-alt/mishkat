import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const palettes=JSON.parse(source('src/lib/palettes.json'));
assert.equal(palettes.length,36);assert.equal(new Set(palettes.map(p=>p.id)).size,36);
assert.equal(palettes.find(p=>p.id==='p11').name,'السكري والأخضر البترولي');
function luminance(h){const c=h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];}
function contrast(a,b){return (Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);}
for(const p of palettes)for(const mode of ['light','dark']){const [bg,panel,accent,ink]=p[mode];assert.ok(p[mode].every(c=>/^#[A-Fa-f0-9]{6}$/.test(c)));assert.ok(contrast(bg,accent)>=4.5,p.id+' accent');assert.ok(contrast(panel,ink)>=4.5,p.id+' ink');assert.ok(source('src/palettes.css').includes('data-mishkat-palette="'+p.id+'"][data-mishkat-appearance="'+mode+'"'));}
const db=new DatabaseSync(':memory:');db.exec(source('migrations/0024_palette_preferences.sql'));
const set=db.prepare('INSERT INTO mishkat_palette_preferences VALUES(?,?,?) ON CONFLICT(scope_id) DO UPDATE SET palette_id=excluded.palette_id,updated_at=excluded.updated_at');
const get=scope=>db.prepare("SELECT palette_id FROM mishkat_palette_preferences WHERE scope_id IN (?, '*') ORDER BY scope_id=? DESC LIMIT 1").get(scope,scope)?.palette_id??'p11';
assert.equal(get('main'),'p11');set.run('main','p3',1);assert.equal(get('main'),'p3');assert.equal(get('c_0000000000000001'),'p11');set.run('c_0000000000000001','p7',2);assert.equal(get('c_0000000000000001'),'p7');
db.exec("BEGIN; DELETE FROM mishkat_palette_preferences WHERE scope_id<>'*';");set.run('*','p11',3);db.exec('COMMIT;');
assert.equal(get('main'),'p11');assert.equal(get('c_0000000000000001'),'p11');assert.equal(get('c_0000000000000002'),'p11');set.run('main','p9',4);assert.equal(get('main'),'p9');assert.equal(get('c_0000000000000001'),'p11');db.close();
const api=source('src/lib/palette.functions.ts');assert.ok(api.includes("if(!canViewDesign(a.role))"));assert.ok(api.includes("if(!a.editable||!canCustomizeTarget(a.owner,a.current,target))"));assert.ok(api.includes("if(!a.owner){const [palette,layout]"));assert.ok(api.includes('refine(validPalette)'));
console.log('36 paired palettes, contrast, default p11, scope isolation and all-complex inheritance passed.');

const tokenData=JSON.parse(source('src/lib/palette-tokens.json'));for(const p of palettes)for(const mode of ['light','dark']){const row=source('src/palettes.css').split('\n').find(l=>l.startsWith('html[data-mishkat-palette="'+p.id+'"][data-mishkat-appearance="'+mode+'"]{'));const expected=Object.fromEntries([...row.matchAll(/--brand-([\w-]+):(#\w{6});/g)].map(m=>[m[1],m[2].toUpperCase()]));assert.equal(Object.keys(expected).length,11);assert.deepEqual(tokenData[p.id][mode],expected);}

assert.equal(palettes.find(p=>p.id==='p7').name,'العاجي والبنفسجي الملكي');assert.equal(palettes.find(p=>p.id==='p19').name,'الوردي الباهت والتوتي');assert.equal(palettes.find(p=>p.id==='p36').name,'السكري والأرجواني');assert.ok(source('src/lib/palette-details.ts').includes("id==='p11'?"));for(const mode of ['light','dark'])assert.ok(source('src/mishkat.css').includes('html[data-mishkat-palette="p11"][data-mishkat-appearance="'+mode+'"] .mishkat'));

const toastCss=source('src/mishkat.css');assert.ok(!/\.toast-track i\{[^}]*background:#e8b94e/i.test(toastCss));assert.ok(toastCss.includes('.operation-toast.toast-error{--toast-status-color:var(--danger)}'));assert.ok(toastCss.includes('.operation-toast.toast-success{--toast-status-color:var(--success)}'));

for(const mode of ['light','dark']){const c=tokenData.p11[mode];for(const [fg,bg] of [['ink','panel'],['muted','panel'],['ink','input'],['on-accent','accent'],['ink','soft']])assert.ok(contrast(c[fg],c[bg])>=4.5,'p11 '+mode+' '+fg+'/'+bg);assert.ok(contrast(c.line,c.panel)>=3,'p11 '+mode+' control border');}

for(const p of palettes)for(const mode of ['light','dark']){const c=tokenData[p.id][mode];for(const [fg,bg] of [['ink','panel'],['muted','panel'],['ink','input'],['on-accent','accent'],['ink','soft']])assert.ok(contrast(c[fg],c[bg])>=4.5,p.id+' '+mode+' '+fg+'/'+bg);assert.ok(contrast(c.line,c.panel)>=3,p.id+' '+mode+' border');}

import ts from 'typescript';
const layoutCode=ts.transpileModule(source('src/lib/site-layouts.ts'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {canCustomize,canCustomizeTarget,canViewDesign,resolveLayout,siteLayouts}=await import('data:text/javascript;base64,'+Buffer.from(layoutCode).toString('base64'));
assert.equal(siteLayouts.length,4);assert.equal(canCustomize('supervisor',true),true);assert.equal(canCustomize('supervisor',false),false);assert.equal(canCustomize('teacher',true),false);assert.equal(canCustomize('student',true),false);assert.equal(canCustomize('owner',false),true);assert.equal(canCustomizeTarget(false,'main','all'),false);assert.equal(canCustomizeTarget(false,'main','c_0000000000000001'),false);assert.equal(canCustomizeTarget(false,'main','main'),true);assert.equal(canCustomizeTarget(true,'main','all'),true);assert.equal(resolveLayout('bad','modern'),'modern');
const ld=new DatabaseSync(':memory:');ld.exec(source('migrations/0026_layout_preferences.sql'));ld.prepare('INSERT INTO mishkat_layout_preferences VALUES(?,?,?)').run('*','modern',1);ld.prepare('INSERT INTO mishkat_layout_preferences VALUES(?,?,?)').run('main','compact',2);const readLayoutTest=scope=>ld.prepare("SELECT layout_id FROM mishkat_layout_preferences WHERE scope_id IN (?, '*') ORDER BY scope_id=? DESC LIMIT 1").get(scope,scope)?.layout_id;assert.equal(readLayoutTest('main'),'compact');assert.equal(readLayoutTest('c_0000000000000001'),'modern');ld.close();

for(const role of ['owner','supervisor','teacher'])assert.equal(canViewDesign(role),true);assert.equal(canViewDesign('student'),true);assert.equal(canViewDesign('guest'),false);assert.ok(source('src/components/PaletteSettings.tsx').includes('savePersonalPalette'));assert.ok(source('src/routes/index.tsx').includes('<PaletteSettings key='));

const pd=new DatabaseSync(':memory:');pd.exec(source('migrations/0027_personal_palettes.sql'));const put=pd.prepare('INSERT INTO mishkat_personal_palettes VALUES(?,?,?,?)');put.run('main','one','p5',1);put.run('main','two','p7',1);put.run('c_0000000000000001','one','p9',1);const read=(scope,person)=>pd.prepare('SELECT palette_id FROM mishkat_personal_palettes WHERE scope_id=? AND person_id=?').get(scope,person)?.palette_id;assert.equal(read('main','one'),'p5');assert.equal(read('main','two'),'p7');assert.equal(read('c_0000000000000001','one'),'p9');assert.equal(read('main','other')??'p11','p11');pd.prepare('DELETE FROM mishkat_personal_palettes WHERE scope_id=? AND person_id=?').run('main','one');assert.equal(read('main','one')??'p14','p14');assert.equal(read('main','two'),'p7');pd.close();assert.ok(api.includes('bind(a.current,a.person'));assert.ok(source('src/lib/palette-store.server.ts').includes('PRIMARY KEY(scope_id,person_id)'));

const metricCode=ts.transpileModule(source('src/lib/metric-format.ts'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {metricFormat}=await import('data:text/javascript;base64,'+Buffer.from(metricCode).toString('base64'));
assert.equal(metricFormat(128).frame(0),'0');assert.equal(metricFormat(128).frame(128),'128');assert.equal(metricFormat('87.5%').frame(10.24),'10.2%');assert.equal(metricFormat('٨٧٫٥٪').frame(10.24),'١٠٫٢٪');assert.equal(metricFormat('—'),null);assert.equal(metricFormat('2026-11-29'),null);assert.ok(source('src/components/AnimatedMetric.tsx').includes('current.current??0'));assert.ok(source('src/components/ReportsPanel.tsx').includes("period(p.id)"));console.log('Metric formatting, count-up entry and period shortcuts checked.');
