import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {matchesSecret,scanHistory} from './scan-secret-history.mjs';
const synthetic=['ghp','_','Z'.repeat(36)].join('');
assert.equal(matchesSecret(synthetic),true);assert.equal(matchesSecret('a normal string'),false);
const dir=mkdtempSync(join(tmpdir(),'mishkat-history-'));
const git=(...args)=>execFileSync('git',args,{cwd:dir,stdio:'ignore'});
try{
 git('init');git('config','user.email','fixture@example.invalid');git('config','user.name','Synthetic fixture');
 writeFileSync(join(dir,'sample.txt'),'normal');git('add','.');git('commit','-m','clean');
 assert.equal(await scanHistory(dir),0);
 writeFileSync(join(dir,'sample.txt'),synthetic);git('add','.');git('commit','-m','synthetic credential');
 writeFileSync(join(dir,'sample.txt'),'removed');git('add','.');git('commit','-m','removed');
 assert.ok(await scanHistory(dir)>0);
 console.log('M101 historical text scan detects removed synthetic credentials without disclosure');
}finally{rmSync(dir,{recursive:true,force:true});}
