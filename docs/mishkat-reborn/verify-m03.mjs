import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('./M03-baseline.json',import.meta.url),'utf8'));
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const tree=(ref)=>new Map(git('ls-tree','-r',ref).split('\n').map(line=>{const [meta,path]=line.split('\t');const [mode,type,sha]=meta.split(' ');return [path,{mode,sha,type}];}));
const baseline=tree(manifest.baseline);const head=tree('HEAD');
assert.equal(manifest.preservedBaseline.length,baseline.size-1);
for(const f of manifest.preservedBaseline){assert.equal(baseline.get(f.path)?.sha,f.blob,f.path);assert.equal(head.get(f.path)?.sha,f.blob,f.path);assert.equal(head.get(f.path)?.mode,f.mode,f.path);assert.equal(blob(readFileSync(new URL(f.path,root))),f.blob,f.path);}
for(const f of manifest.copiedReviewed){assert.equal(head.get(f.path)?.sha,f.blob,f.path);assert.equal(head.get(f.path)?.mode,f.mode,f.path);assert.equal(blob(readFileSync(new URL(f.path,root))),f.blob,f.path);}
const allowed=new Set([...manifest.copiedReviewed.map(f=>f.path),'AGENTS.md','.github/workflows/design-skills-check.yml','.github/workflows/design-skill-discovery.yml','.github/workflows/design-tool-smoke.yml','.github/workflows/reborn-m03.yml','docs/mishkat-reborn/M03-baseline.json','docs/mishkat-reborn/M03-environment-ar.md','docs/mishkat-reborn/verify-m03.mjs','docs/mishkat-reborn/test-m03-restore.mjs','docs/mishkat-reborn/M04-visual-review-ar.md','docs/mishkat-reborn/M04-reference-matrix.json','docs/mishkat-reborn/M05-tokens.json','docs/mishkat-reborn/M05-preview.html','docs/mishkat-reborn/M05-design-system-ar.md','docs/mishkat-reborn/test-m05-design.mjs','.github/workflows/reborn-m05.yml','docs/mishkat-reborn/M06-manifest.json','docs/mishkat-reborn/M06-kit.css','docs/mishkat-reborn/M06-primitives.mjs','docs/mishkat-reborn/M06-catalog.html','docs/mishkat-reborn/M06-catalog.mjs','docs/mishkat-reborn/test-m06-components.mjs','docs/mishkat-reborn/M06-components-ar.md','.github/workflows/reborn-m06.yml','docs/mishkat-reborn/M07-manifest.json','docs/mishkat-reborn/M07-shell.html','docs/mishkat-reborn/M07-shell.css','docs/mishkat-reborn/M07-shell.mjs','docs/mishkat-reborn/test-m07-shell.mjs','docs/mishkat-reborn/M07-public-shell-ar.md','.github/workflows/reborn-m07.yml']);
for(const path of head.keys())if(!baseline.has(path))assert.ok(allowed.has(path),'unexpected new path '+path);
assert.ok(readFileSync(new URL('AGENTS.md',root),'utf8').startsWith(git('show',manifest.baseline+':AGENTS.md')),'main instructions replaced');
for(const f of manifest.candidateChanges){assert.equal(head.get(f.path)?.sha??null,f.path==='AGENTS.md'?head.get(f.path).sha:f.baseline,'candidate incorporated before separate approval: '+f.path);}
console.log('M03 PASS: '+manifest.preservedBaseline.length+' baseline blobs and '+manifest.copiedReviewed.length+' reviewed copied blobs; no application changes, no candidate integration.');
