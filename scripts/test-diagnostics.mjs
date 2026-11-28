import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import ts from 'typescript';
import {z} from 'zod';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const compile=(p,stripImports=false)=>ts.transpileModule(stripImports?source(p).replace(/^import .*;$/gm,''):source(p),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {scopeSql,schema}=await import('data:text/javascript;base64,'+Buffer.from(compile('src/lib/complex-schema.ts')).toString('base64'));
const sql=new DatabaseSync(':memory:');const other='c_1234567890abcdef';let scope='main';
for(const id of ['main',other])for(const ddl of schema)sql.exec(scopeSql(ddl,id));
const database=()=>({prepare(query){const stmt=sql.prepare(scopeSql(query,scope));const bind=(...params)=>({run:()=>({meta:{changes:Number(stmt.run(...params).changes)}}),all:()=>({results:stmt.all(...params)}),first:()=>stmt.get(...params)??null});return {...bind(),bind};},batch(writes){sql.exec('BEGIN');try{const result=writes.map(w=>w.run());sql.exec('COMMIT');return result;}catch(e){sql.exec('ROLLBACK');throw e;}}});
const run=(q,...args)=>database().prepare(q).bind(...args).run(),get=(q,...args)=>database().prepare(q).bind(...args).first();


const {integrityChecks}=await import('data:text/javascript;base64,'+Buffer.from(compile('src/lib/system-checks.ts')).toString('base64'));
for(const id of ['main',other]){scope=id;for(const c of integrityChecks)assert.equal(get(c.sql).n,0,c.id);}
scope='main';run('INSERT INTO mishkat_roster VALUES(?,?,?,?,?,?,?,?,?)','student','student','Student','student','[]','missing','salt','verifier',0);
assert.equal(get(integrityChecks.find(c=>c.id==='studentCircle').sql).n,1);
assert.equal(get(integrityChecks.find(c=>c.id==='studentDetails').sql).n,1);
scope=other;assert.equal(get(integrityChecks.find(c=>c.id==='studentCircle').sql).n,0);
let data=new Map();globalThis.sessionStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
const {draftKey,readDraft,writeDraft,clearDraft,clearAllDrafts,attendanceBaseline,validAttendanceDraft}=await import('data:text/javascript;base64,'+Buffer.from(compile('src/lib/drafts.ts')).toString('base64'));
const k=draftKey('main','actor','attendance','circle','day'),k2=draftKey(other,'actor','attendance','circle','day'),b=attendanceBaseline([{id:'s',state:null}]),v=[{id:'s',state:'حاضر',markedAt:123}];assert.equal(writeDraft(k,b,v),true);assert.deepEqual(readDraft(k,b,validAttendanceDraft),v);assert.equal(readDraft(k2,b,validAttendanceDraft),null);assert.equal(readDraft(k,'changed',validAttendanceDraft),null);assert.equal(readDraft(k,b,validAttendanceDraft),null);writeDraft(k,b,v);clearDraft(k);assert.equal(readDraft(k,b,validAttendanceDraft),null);writeDraft(k,b,v);data.set('unrelated','keep');clearAllDrafts();assert.equal(data.get('unrelated'),'keep');assert.equal(readDraft(k,b,validAttendanceDraft),null);
sql.close();console.log('Read-only integrity queries and scoped draft storage regression tests passed');
