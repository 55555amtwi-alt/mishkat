import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const js=ts.transpileModule(source('src/lib/owner-identity.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {ownerName,resolveOwnerUsername,reservedOwnerUsername,ownerLoginAllowed}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
assert.equal(resolveOwnerUsername(undefined),ownerName);
assert.equal(resolveOwnerUsername('  admin-test_١٢  '),'admin-test_12');
for(const v of ['', 'bad name','x'.repeat(61),null,12])assert.equal(resolveOwnerUsername(v),null);
assert.equal(ownerLoginAllowed(ownerName,ownerName,false),true);
assert.equal(ownerLoginAllowed(ownerName,'admin-test',false),false);
assert.equal(ownerLoginAllowed('admin-test','admin-test',false),true);
assert.equal(ownerLoginAllowed('admin-test','admin-test',true),false);
assert.equal(ownerLoginAllowed(ownerName,null,false),false);
assert.equal(reservedOwnerUsername(ownerName,'admin-test'),true);
assert.equal(reservedOwnerUsername('admin-test','admin-test'),true);
assert.equal(reservedOwnerUsername('student','admin-test'),false);
assert.ok(source('src/lib/mishkat.server.ts').includes('owner?ownerName:username'));
assert.ok(source('src/lib/mishkat.server.ts').includes('else if(username!==ownerName)'));
assert.ok(source('src/lib/mishkat.functions.ts').includes("a.person==='owner'?(ownerLoginName()??a.username)"));
assert.ok(source('src/lib/attendance.functions.ts').includes('isReservedOwnerUsername(nextUsername)'));
console.log('Owner login alias, reservation and collision checks passed');

const normJs=ts.transpileModule(source('src/lib/normalize.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const policyJs=ts.transpileModule(source('src/lib/credential-policy.ts').replace(/^import .*;$/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {validLoginCode,phoneLoginCode}=await import('data:text/javascript;base64,'+Buffer.from(normJs+'\n'+policyJs).toString('base64'));
assert.equal(validLoginCode('student','1234567890'),true);assert.equal(validLoginCode('student','123456789A'),false);assert.equal(validLoginCode('teacher','Ab12345678'),true);assert.equal(validLoginCode('supervisor','Ab1234567!'),false);assert.equal(validLoginCode('teacher','123456789'),false);assert.equal(phoneLoginCode('+966501234567'),'966501234567');

assert.ok(source('src/lib/attendance.functions.ts').includes('const loginCode=phoneLoginCode(x.phone);'));assert.ok(!source('src/components/AttendancePanel.tsx').includes('رمز الدخول المخصص (اختياري)'));


{
// M102: execute the real reservation SQL against SQLite, D1's SQL engine.
const {DatabaseSync}=await import('node:sqlite');
const sqlDb=new DatabaseSync(':memory:');
sqlDb.exec('CREATE TABLE mishkat_attempts(id TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL)');
const d1={prepare(sql){return {bind(...args){return {async first(){return sqlDb.prepare(sql).get(...args)??null},async run(){return sqlDb.prepare(sql).run(...args)}}}}}};
const js=ts.transpileModule(source('src/lib/login-attempts.server.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {reserveLoginAttempt,clearLoginReservation}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const now=1000000;
const results=await Promise.all(Array.from({length:32},()=>reserveLoginAttempt(d1,'a',now)));
assert.equal(results.filter(Boolean).length,8);
assert.deepEqual(results.filter(Boolean).map(r=>r.attempts),[1,2,3,4,5,6,7,8]);
assert.equal(await reserveLoginAttempt(d1,'a',now+899999),null);
assert.equal((await reserveLoginAttempt(d1,'b',now)).attempts,1);
await clearLoginReservation(d1,'a',results[0]);
assert.equal(await reserveLoginAttempt(d1,'a',now+1),null);
const fresh=await reserveLoginAttempt(d1,'a',now+900000);
assert.equal(fresh.attempts,1);
await clearLoginReservation(d1,'a',results[7]);
assert.equal((await reserveLoginAttempt(d1,'a',now+900001)).attempts,2);
const last=await reserveLoginAttempt(d1,'a',now+900002);
await clearLoginReservation(d1,'a',last);
assert.equal((await reserveLoginAttempt(d1,'a',now+900003)).attempts,1);
const auth=source('src/lib/mishkat.server.ts');
assert.ok(auth.indexOf('await reserveLoginAttempt(db,key,now)')<auth.indexOf('const all=await complexes(),configured='));
assert.ok(auth.indexOf('await clearLoginReservation(db,key,reservation)')>auth.indexOf('if(!active.length)'));
sqlDb.close();
console.log('M102 atomic login reservation, expiry, isolation and stale-clear checks passed');
}

{
// M102: a revoked source session must never be recreated by a late complex switch.
const {DatabaseSync}=await import('node:sqlite');
const db=new DatabaseSync(':memory:');
for(const p of ['a','b']){
 db.exec('CREATE TABLE '+p+'_sessions(id TEXT PRIMARY KEY,username TEXT NOT NULL,expires INTEGER NOT NULL); CREATE TABLE '+p+'_mfa(session_id TEXT PRIMARY KEY,expires INTEGER NOT NULL,secret_tag TEXT NOT NULL)');
}
const js=ts.transpileModule(source('src/lib/login-attempts.server.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {ownerTransferSql}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const now=1000,expires=2000,tag='test-tag';
const q=ownerTransferSql('a_sessions','b_sessions','a_mfa','b_mfa',true);
const args=['token','owner',now,now,tag];
const transfer=()=>{db.exec('BEGIN');try{const result=db.prepare(q.session).run(expires,...args);db.prepare(q.marker).run(expires,tag,...args,now);db.exec('COMMIT');return Number(result.changes)}catch(e){db.exec('ROLLBACK');throw e}};
db.prepare('INSERT INTO a_sessions VALUES(?,?,?)').run('token','owner',expires);
assert.equal(transfer(),0,'missing MFA marker');
db.prepare('INSERT INTO a_mfa VALUES(?,?,?)').run('token',expires,'wrong-tag');
assert.equal(transfer(),0,'stale MFA tag');
db.prepare('UPDATE a_mfa SET secret_tag=?').run(tag);
assert.equal(transfer(),1);
assert.equal(db.prepare('SELECT COUNT(*) n FROM b_mfa').get().n,1);
db.exec('DELETE FROM a_sessions; DELETE FROM a_mfa; DELETE FROM b_sessions; DELETE FROM b_mfa');
assert.equal(transfer(),0,'late switch after logout');
assert.equal(db.prepare('SELECT COUNT(*) n FROM b_sessions').get().n,0);
assert.equal(db.prepare('SELECT COUNT(*) n FROM b_mfa').get().n,0);
db.prepare('INSERT INTO a_sessions VALUES(?,?,?)').run('token','owner',now);
assert.equal(transfer(),0,'expired source');
const noMfa=ownerTransferSql('a_sessions','b_sessions','a_mfa','b_mfa',false);
db.prepare('UPDATE a_sessions SET expires=?').run(expires);
assert.equal(Number(db.prepare(noMfa.session).run(expires,'token','owner',now).changes),1);
const auth=source('src/lib/mishkat.server.ts');
assert.ok(auth.includes('ownerTransferSql('));
assert.ok(auth.includes('await globalDatabase().batch(writes)'));
db.close();
console.log('M102 owner session transfer: MFA tag, expiry and revocation guards passed');
}
