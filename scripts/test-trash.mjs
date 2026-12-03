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

const {trashSpecs,retentionMs}=await import('data:text/javascript;base64,'+Buffer.from(compile('src/lib/trash-specs.ts')).toString('base64'));
const {snapshotDeletion,restoreWrites,purgeExpiredTrash}=new Function('database','trashSpecs','retentionMs',compile('src/lib/trash.server.ts',true).replaceAll('export ','')+';return {snapshotDeletion,restoreWrites,purgeExpiredTrash}')(database,trashSpecs,retentionMs);
const actor=async()=>current,ensureSecurity=async()=>{},auditStatements=async()=>[],isReservedOwnerUsername=u=>u==='owner';
let current={role:'owner'};
const createServerFn=()=>({handler:fn=>fn,validator:()=>({handler:fn=>fn})});
const {listTrash,restoreTrash}=new Function('database','actor','ensureSecurity','auditStatements','purgeExpiredTrash','restoreWrites','isReservedOwnerUsername','createServerFn','z',compile('src/lib/trash.functions.ts',true).replaceAll('export ','')+';return {listTrash,restoreTrash}')(database,actor,ensureSecurity,auditStatements,purgeExpiredTrash,restoreWrites,isReservedOwnerUsername,createServerFn,z);
const roster=(id,user,role='supervisor',circle=null)=>run('INSERT INTO mishkat_roster VALUES(?,?,?,?,?,?,?,?,?)',id,user,id,role,'["attendance"]',circle,'salt','verifier',1);
for(const id of ['main',other]){scope=id;roster('sup','supervisor');roster('student','student','student','circle');run('INSERT INTO mishkat_classes VALUES(?,?,?,?)','circle','Circle',null,1);run('INSERT INTO mishkat_person_contacts VALUES(?,?,?)','sup','123','0501234567');run('INSERT INTO mishkat_preferences VALUES(?,?)','supervisor','dark');run('INSERT INTO mishkat_attendance VALUES(?,?,?,?)','circle','student','2026-11-28','حاضر');}
scope='main';
function remove(kind,target,user=''){
 const d=database();d.batch([...snapshotDeletion(kind,target,user,'owner'),...trashSpecs[kind].map(s=>d.prepare('DELETE FROM '+s.table+' WHERE '+s.where).bind(s.arg==='username'?user:target)),...(kind==='account'?[d.prepare('DELETE FROM mishkat_sessions WHERE username=?').bind(user)]:[d.prepare('UPDATE mishkat_roster SET circle_id=NULL WHERE circle_id=?').bind(target)])]);
 return get('SELECT id FROM mishkat_trash WHERE target_id=?',target).id;
}
const restore=id=>restoreTrash({data:{id,confirm:'استرجاع'}});
run('INSERT INTO mishkat_sessions VALUES(?,?,?)','session','supervisor',Date.now()+100000);
const account=remove('account','sup','supervisor');assert.equal(get('SELECT id FROM mishkat_roster WHERE id=?','sup'),null);assert.equal(get('SELECT id FROM mishkat_sessions WHERE id=?','session'),null);
assert.equal((await listTrash())[0].expires_at-(await listTrash())[0].deleted_at,retentionMs);assert.ok(!JSON.stringify(await listTrash()).includes('verifier'));
scope=other;assert.equal(await restore(account),false);assert.ok(get('SELECT id FROM mishkat_roster WHERE id=?','sup'));scope='main';
current={role:'supervisor'};await assert.rejects(()=>restore(account),/Unauthorized/);current={role:'owner'};
roster('new','supervisor');await assert.rejects(()=>restore(account));assert.ok(get('SELECT id FROM mishkat_trash WHERE id=?',account));run('DELETE FROM mishkat_roster WHERE id=?','new');assert.equal(await restore(account),true);assert.equal(get('SELECT permissions FROM mishkat_roster WHERE id=?','sup').permissions,'["attendance"]');assert.equal(get('SELECT theme FROM mishkat_preferences WHERE username=?','supervisor').theme,'dark');assert.equal(get('SELECT id FROM mishkat_sessions WHERE id=?','session'),null);assert.equal(await restore(account),false);
const circle=remove('circle','circle');assert.equal(get('SELECT id FROM mishkat_classes WHERE id=?','circle'),null);assert.equal(await restore(circle),true);assert.equal(get('SELECT state FROM mishkat_attendance WHERE circle_id=?','circle').state,'حاضر');
run('INSERT INTO mishkat_milestone_exams VALUES(?,?,?,?,?,?,?,?,?)','exam','student',1,'2026-11-28',1,'owner',null,null,null);
run('INSERT INTO mishkat_student_details(student_id,age,grade,memorized,guardian_consent,guardian_last4,birth_date) VALUES(?,?,?,?,?,?,?)','student',12,'أول متوسط','جزء عم',1,'1234','2014-02-01');run('UPDATE mishkat_student_details SET nationality=? WHERE student_id=?','مصري','student');
run('UPDATE mishkat_student_details SET memorization_start=?,review_start=? WHERE student_id=?','الناس: 1','البقرة: 5','student');
const student=remove('account','student','student');assert.equal(await restore(student),true);assert.ok(get('SELECT id FROM mishkat_milestone_exams WHERE id=?','exam'));assert.equal(get('SELECT birth_date FROM mishkat_student_details WHERE student_id=?','student').birth_date,'2014-02-01');
assert.equal(get('SELECT nationality FROM mishkat_student_details WHERE student_id=?','student').nationality,'مصري');
assert.equal(get('SELECT memorization_start,review_start FROM mishkat_student_details WHERE student_id=?','student').memorization_start,'الناس: 1');assert.equal(get('SELECT review_start FROM mishkat_student_details WHERE student_id=?','student').review_start,'البقرة: 5');
const legacy=remove('account','student','student');run("UPDATE mishkat_trash_rows SET payload=json_remove(payload,'$[9]','$[8]','$[7]','$[6]') WHERE trash_id=? AND row_type='student_details'",legacy);assert.equal(await restore(legacy),true);assert.equal(get('SELECT birth_date FROM mishkat_student_details WHERE student_id=?','student').birth_date,null);assert.equal(get('SELECT nationality FROM mishkat_student_details WHERE student_id=?','student').nationality,null);
assert.equal(get('SELECT memorization_start FROM mishkat_student_details WHERE student_id=?','student').memorization_start,null);assert.equal(get('SELECT review_start FROM mishkat_student_details WHERE student_id=?','student').review_start,null);assert.equal(get('SELECT memorized FROM mishkat_student_details WHERE student_id=?','student').memorized,'جزء عم');
const expired=remove('account','sup','supervisor');run('UPDATE mishkat_trash SET deleted_at=?,expires_at=? WHERE id=?',1,2,expired);assert.equal(await restore(expired),false);await purgeExpiredTrash();assert.equal(get('SELECT id FROM mishkat_trash WHERE id=?',expired),null);assert.equal(get('SELECT trash_id FROM mishkat_trash_rows WHERE trash_id=?',expired),null);
sql.close();console.log('30-day trash: atomic restore, account and circle history, no session revival, conflict protection, isolation and expiry passed');
