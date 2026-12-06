import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import ts from 'typescript';
const source=p=>readFileSync(p,'utf8');
const load=async p=>import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source(p),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));

const {safeCsvCell}=await load('src/lib/safe-csv.ts');
for(const value of ['=1+1','+1','-1','@SUM(1)','  =1','\tname','\rname','\nname','\u200b=1','\uFEFF+1','＝1','＠SUM(1)']){
 assert.equal(safeCsvCell(value),'"'+ "'" +value.replaceAll('"','""')+'"');
}
assert.equal(safeCsvCell('طالب، "أحمد"'),'"طالب، ""أحمد"""');
assert.equal(safeCsvCell(-12),'"-12"');
assert.equal(safeCsvCell(null),'""');
assert.equal(safeCsvCell('اسم الطالب'),'"اسم الطالب"');
for(const p of ['src/components/ReportsPanel.tsx','src/components/MissingRecitationReport.tsx'])assert.ok(source(p).includes('safeCsvCell as safe'));
console.log('M107 CSV formula guard: both report exports, whitespace, control and fullwidth prefixes tested');

const {secureResponse}=await load('src/lib/security-headers.ts');
for(const status of [200,302,400,404,500]){
 const r=secureResponse(new Request('https://example.invalid/'),new Response(status===302?null:'test',{status,headers:{'Content-Type':'text/html','Set-Cookie':'sample=1; Secure; HttpOnly; SameSite=Strict'}}));
 assert.equal(r.status,status);assert.equal(r.headers.get('x-frame-options'),'DENY');assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.match(r.headers.get('content-security-policy'),/script-src-attr 'none'/);assert.match(r.headers.get('strict-transport-security'),/max-age=31536000/);assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('set-cookie'),/HttpOnly/);
}
assert.equal(secureResponse(new Request('http://localhost/'),new Response('test')).headers.has('strict-transport-security'),false);

for(const request of [
 new Request('https://example.invalid/about',{headers:{cookie:'other=1; mishkat_session=synthetic'}}),
 new Request('https://example.invalid/_serverFn/test'),
 new Request('https://example.invalid/',{headers:{'x-tsr-serverFn':'1'}})
]){
 const secured=secureResponse(request,new Response('synthetic',{headers:{'Cache-Control':'public, max-age=3600','X-Robots-Tag':'index, follow'}}));
 assert.equal(secured.headers.get('cache-control'),'private, no-store');
 assert.equal(secured.headers.get('x-robots-tag'),'noindex, nofollow');
}
assert.equal(secureResponse(new Request('https://example.invalid/robots.txt'),new Response('public',{headers:{'Cache-Control':'public, max-age=300'}})).headers.get('cache-control'),'public, max-age=300');
for(const p of ['01-security-rules','02-access-rules','03-data-rules','04-threat-map','05-launch-checklist']){
 const doc=source('docs/security/'+p+'.md');assert.ok(doc.startsWith('# ')&&doc.length>500,'Missing security document: '+p);
}
const launch=source('docs/security/05-launch-checklist.md');
for(const gate of ['CI','Access','Secrets','MFA','Data','Backup','Threats','Live','Devices','Preview retirement','Email'])assert.match(launch,new RegExp('^- \\[ \\] '+gate+':','m'));
console.log('M111 five security documents and launch gates present; session and RPC cache protection passed');

const forbiddenName=/(?:^|\/)(?:\.env(?:\.[^/]+)?|\.dev\.vars(?:\.[^/]+)?|[^/]+\.(?:pem|key|p12|pfx)|[^/]+(?:\.backup\.sql|\.sql\.backup|-private-backup\.sql))$/i;
const patterns=[/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,/\bgh[pousr]_[A-Za-z0-9]{36,}\b/,/\bgithub_pat_[A-Za-z0-9_]{40,}\b/,/\bAKIA[A-Z0-9]{16}\b/];
const walk=dir=>existsSync(dir)?readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):e.isFile()?[join(dir,e.name)]:[]):[];
const files=['src','public',...(process.argv.includes('--built')?['dist']:[])].flatMap(walk).filter(p=>/\.(?:js|mjs|cjs|ts|tsx|jsx|json|html|css|txt|map|svg)$/i.test(p));
let hits=0;
for(const file of files){const s=source(file);if(patterns.some(p=>p.test(s)))hits++;}
assert.equal(hits,0,'High-confidence secret pattern in source or built assets; content deliberately redacted');
const {valid,scopeSql}=await load('src/lib/complex-schema.ts');
for(const input of ['','main;DROP TABLE','c_0123456789abcdeg','../main','c_0123456789abcdef OR 1=1']){
 assert.equal(valid(input),false);assert.throws(()=>scopeSql('SELECT * FROM mishkat_roster',input));
}
assert.throws(()=>scopeSql('SELECT * FROM mishkat_not_a_table','c_0123456789abcdef'));
console.log('M101/M104/M106: redacted asset scan, response policy and invalid SQL scope checks passed');
if(process.argv.includes('--inventory')){
 const git=(args)=>{const r=spawnSync('git',args,{encoding:'utf8',maxBuffer:64*1024*1024});if(r.status!==0)throw Error('Git inventory unavailable');return r.stdout;};
 const tracked=git(['ls-files','-z']).split('\0').filter(Boolean);
 assert.equal(tracked.filter(p=>forbiddenName.test(p)).length,0,'Sensitive filename currently tracked; names redacted');
 const history=new Set(git(['log','--all','--format=','--name-only','--diff-filter=ACMR']).split('\n').filter(Boolean));
 const historical=[...history].filter(p=>forbiddenName.test(p)).length;
 console.log('M101 historical sensitive filename candidates (not a complete content/rotation audit): '+historical);
 if(historical)throw Error('Review historical sensitive filenames and rotate exposed credentials before release');
 const lock=JSON.parse(source('package-lock.json'));
 let invalid=0;
 for(const [name,p] of Object.entries(lock.packages??{})){if(!name||p.inBundle)continue;if(!p.resolved||!p.integrity||!/^sha(?:256|384|512)-/.test(p.integrity)||!p.resolved.startsWith('https://registry.npmjs.org/'))invalid++;}
 assert.equal(invalid,0,'Unexpected dependency registry or missing integrity');
 const manifest=JSON.parse(source('package.json'));
 const code=walk('src').filter(p=>/\.[jt]sx?$/.test(p)).map(source).join('\n');
 const candidates=Object.keys(manifest.dependencies??{}).filter(p=>!code.includes("'"+p+"'")&&!code.includes('"'+p+'"')&&!code.includes("'"+p+"/")&&!code.includes('"'+p+'/'));
 console.log('M105 direct dependency manual-review candidates: '+candidates.join(', '));
 const uploads=walk('src').filter(p=>/\.[jt]sx?$/.test(p)).filter(p=>/\.formData\s*\(|\b(?:File|Blob)\b|type\s*=\s*["']file["']/.test(source(p)));
 console.log('M107 potential upload/file handling modules (manual review required): '+uploads.length);for(const path of uploads)console.log('M107 candidate path: '+path);
}
