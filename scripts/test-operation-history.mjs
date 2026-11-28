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

const retentionMs=30*24*60*60*1000,ensureSecurity=async()=>{};
const {operationBatch,revertOperation}=new Function('database','ensureSecurity','retentionMs',compile('src/lib/operation-history.server.ts',true).replaceAll('export ','')+';return {operationBatch,revertOperation}')(database,ensureSecurity,retentionMs);
const sup={id:'sup',role:'supervisor',full_name:'Supervisor'},owner={id:'owner',role:'owner',full_name:'Owner'};
for(const id of ['main',other]){scope=id;run('INSERT INTO mishkat_roster VALUES(?,?,?,?,?,?,?,?,?)','sup','sup','Supervisor','supervisor','[]',null,'salt','verifier',0);run('INSERT INTO mishkat_roster VALUES(?,?,?,?,?,?,?,?,?)','student','student','Student','student','[]','circle','salt','verifier',0);run('INSERT INTO mishkat_classes VALUES(?,?,?,?)','circle','Original',null,0);}
scope='main';
async function op(a,action,target,parts,writes){await operationBatch(a,action,target,parts,writes);return get('SELECT id FROM mishkat_operation_history ORDER BY seq DESC LIMIT 1').id;}
const d=database();
const permissions=await op(owner,'changePermissions','sup',[{kind:'permissions',keys:['sup']}],[d.prepare('UPDATE mishkat_roster SET permissions=? WHERE id=?').bind('["attendance"]','sup')]);assert.equal(await revertOperation(permissions),true);assert.equal(get('SELECT permissions FROM mishkat_roster WHERE id=?','sup').permissions,'[]');
const edit=(a,name)=>op(a,'editClass','circle',[{kind:'circle',keys:['circle']}],[d.prepare('UPDATE mishkat_classes SET name=? WHERE id=?').bind(name,'circle')]);
const one=await edit(sup,'First'),two=await edit(owner,'Second');assert.equal(await revertOperation(one),false);assert.equal(await revertOperation(two),true);assert.equal(await revertOperation(one),true);assert.equal(get('SELECT name FROM mishkat_classes WHERE id=?','circle').name,'Original');
const director=await op(owner,'appointDirector','sup',[{kind:'director',keys:['1']}],[d.prepare('INSERT INTO mishkat_director VALUES(1,?,?)').bind('sup',Date.now())]);assert.equal(await revertOperation(director),true);assert.equal(get('SELECT person_id FROM mishkat_director WHERE id=1'),null);
const plan=await op(sup,'setNextPlan','student',[{kind:'plan',keys:['student']}],[d.prepare('INSERT INTO mishkat_next_plans VALUES(?,?,?,?)').bind('student',1,2,1)]);
scope=other;assert.equal(await revertOperation(plan),false);scope='main';assert.equal(await revertOperation(plan),true);assert.equal(get('SELECT student_id FROM mishkat_next_plans WHERE student_id=?','student'),null);
const day='2026-11-28',parts=[{kind:'attendance',keys:['circle',day]},{kind:'attendanceMark',keys:['circle',day]},{kind:'attendanceDay',keys:['circle',day]},{kind:'attendanceSaved',keys:['circle',day]}];
run('INSERT INTO mishkat_attendance VALUES(?,?,?,?)','circle','student',day,'حاضر');
const attendance=await op(owner,'putAttendance','circle',parts,[d.prepare('UPDATE mishkat_attendance SET state=? WHERE circle_id=? AND day=?').bind('غائب','circle',day),d.prepare('INSERT INTO mishkat_attendance_days VALUES(?,?,?)').bind('circle',day,1)]);assert.equal(await revertOperation(attendance),true);assert.equal(get('SELECT state FROM mishkat_attendance WHERE circle_id=?','circle').state,'حاضر');assert.equal(get('SELECT day FROM mishkat_attendance_days WHERE circle_id=?','circle'),null);
const circle=await op(owner,'createClass','new',[{kind:'circle',keys:['new']}],[d.prepare('INSERT INTO mishkat_classes VALUES(?,?,?,?)').bind('new','New',null,1)]);
run('UPDATE mishkat_roster SET circle_id=? WHERE id=?','new','student');assert.equal(await revertOperation(circle),false);run('UPDATE mishkat_roster SET circle_id=? WHERE id=?','circle','student');assert.equal(await revertOperation(circle),true);
const expiry=await edit(owner,'Expired');run('UPDATE mishkat_operation_history SET expires_at=? WHERE id=?',Date.now()-1,expiry);assert.equal(await revertOperation(expiry),false);
const {unusedCreationCheck}=await import('data:text/javascript;base64,'+Buffer.from(compile('src/lib/creation-undo.server.ts')).toString('base64'));
run('INSERT INTO mishkat_roster VALUES(?,?,?,?,?,?,?,?,?)','new-account','new-account','New Account','supervisor','[]',null,'salt','verifier',Date.now());
run('INSERT INTO mishkat_admin_audit VALUES(?,?,?,?,?)','creation','owner','createPerson','new-account',Date.now());
assert.equal(get('SELECT '+unusedCreationCheck+' n','creation','new-account',Date.now()-retentionMs).n,1);
run('INSERT INTO mishkat_sessions VALUES(?,?,?)','new-session','new-account',Date.now()+1000);assert.equal(get('SELECT '+unusedCreationCheck+' n','creation','new-account',Date.now()-retentionMs).n,0);
sql.close();console.log('Administrative operation journal: owner and supervisor rollback, later edits, attendance, isolation, dependencies and expiry passed');
