import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync(new URL('../src/lib/complex-schema.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {schema,scopeSql,requestedScope}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const A='c_0123456789abcdef',B='c_abcdef0123456789',origin='https://mishkat.example';
const rpc=(ref,query='')=>new Request(origin+'/_serverFn/test'+query,{headers:ref?{referer:ref}:{}});
assert.equal(requestedScope(new Request(origin+'/')),'main');
assert.equal(requestedScope(new Request(origin+'/?complex='+A)),A);
assert.equal(requestedScope(rpc(origin+'/?complex='+A)),A);
assert.equal(requestedScope(rpc(origin+'/?complex='+B)),B);
assert.equal(requestedScope(rpc(origin+'/')),'main');
assert.equal(requestedScope(rpc()),null);
assert.equal(requestedScope(new Request(origin+'/_serverFn/test',{headers:{'x-mishkat-complex':A,'sec-fetch-site':'same-origin'}})),A);
assert.equal(requestedScope(new Request(origin+'/_serverFn/test',{headers:{'x-mishkat-complex':A,'referer':origin+'/?complex='+B}})),null);
assert.equal(requestedScope(new Request(origin+'/_serverFn/test',{headers:{'x-mishkat-complex':A}})),null);
assert.equal(requestedScope(rpc('https://untrusted.example/?complex='+A)),null);
assert.equal(requestedScope(rpc(origin+'/?complex='+A,'?complex='+B)),null);
assert.equal(requestedScope(rpc(origin+'/?complex=invalid')),null);
assert.throws(()=>scopeSql('SELECT * FROM mishkat_unknown',A));
for(const id of [A,B])for(const sql of schema)assert.ok(!/\bmishkat_/.test(scopeSql(sql,id)));
const {DatabaseSync}=await import('node:sqlite');
const db=new DatabaseSync(':memory:');
for(const id of ['main',A,B])for(const sql of schema)db.exec(scopeSql(sql,id));
const insert='INSERT INTO mishkat_roster(id,username,full_name,role,permissions,circle_id,salt,verifier,created) VALUES(?,?,?,?,?,?,?,?,?)';
for(const [id,student,hash] of [['main','Original','one'],[A,'A student','two'],[B,'B student','three']])db.prepare(scopeSql(insert,id)).run('student-1','same-user',student,'student','[]',null,'salt',hash,0);
const get='SELECT full_name,verifier FROM mishkat_roster WHERE username=?';
for(const [id,student,hash] of [['main','Original','one'],[A,'A student','two'],[B,'B student','three']]){const row=db.prepare(scopeSql(get,id)).get('same-user');assert.equal(row.full_name,student);assert.equal(row.verifier,hash);}
db.prepare(scopeSql('UPDATE mishkat_roster SET full_name=? WHERE id=?',A)).run('changed A','student-1');
assert.equal(db.prepare(scopeSql(get,B)).get('same-user').full_name,'B student');
assert.equal(db.prepare(scopeSql(get,'main')).get('same-user').full_name,'Original');
db.prepare(scopeSql('INSERT INTO mishkat_sessions VALUES(?,?,?)',A)).run('test-session','same-user',Date.now()+60000);
assert.equal(db.prepare(scopeSql('SELECT username FROM mishkat_sessions WHERE id=?',B)).get('test-session'),undefined);
assert.equal(db.prepare(scopeSql('SELECT username FROM mishkat_sessions WHERE id=?','main')).get('test-session'),undefined);
db.prepare(scopeSql('INSERT INTO mishkat_daily_report_delivery(circle_id,student_id,day,sent_hash) VALUES(?,?,?,?)',A)).run('circle','student-1','2026-11-28','hash');
assert.equal(db.prepare(scopeSql('SELECT COUNT(*) n FROM mishkat_daily_report_delivery',B)).get().n,0);
db.prepare(scopeSql('INSERT INTO mishkat_account_freezes VALUES(?,?)',A)).run('student-1',Date.now());
assert.equal(db.prepare(scopeSql('SELECT person_id FROM mishkat_account_freezes WHERE person_id=?',A)).get('student-1').person_id,'student-1');
assert.equal(db.prepare(scopeSql('SELECT person_id FROM mishkat_account_freezes WHERE person_id=?',B)).get('student-1'),undefined);
const loginSql='INSERT INTO mishkat_sessions SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM mishkat_roster r WHERE r.username=? AND NOT EXISTS (SELECT 1 FROM mishkat_account_freezes f WHERE f.person_id=r.id))';
assert.equal(db.prepare(scopeSql(loginSql,A)).run('blocked','same-user',Date.now()+60000,'same-user').changes,0);
assert.equal(db.prepare(scopeSql(loginSql,B)).run('allowed','same-user',Date.now()+60000,'same-user').changes,1);
db.prepare(scopeSql('DELETE FROM mishkat_account_freezes WHERE person_id=?',A)).run('student-1');
assert.equal(db.prepare(scopeSql(loginSql,A)).run('unfrozen','same-user',Date.now()+60000,'same-user').changes,1);
const circleInsert='INSERT INTO mishkat_classes VALUES(?,CASE WHEN EXISTS (SELECT 1 FROM mishkat_classes WHERE teacher_id=?) THEN NULL ELSE ? END,?,?)';
const circleEdit='UPDATE mishkat_classes SET name=CASE WHEN ? IS NOT teacher_id AND EXISTS (SELECT 1 FROM mishkat_classes WHERE teacher_id=? AND id<>?) THEN NULL ELSE ? END,teacher_id=? WHERE id=?';
const add=(scope,id,teacher)=>db.prepare(scopeSql(circleInsert,scope)).run(id,teacher,'Circle '+id,teacher,0);
add(A,'class1','teacher1');
assert.throws(()=>add(A,'class2','teacher1'));
add(B,'class2','teacher1');
add(A,'class2',null);
assert.throws(()=>db.prepare(scopeSql(circleEdit,A)).run('teacher1','teacher1','class2','Second','teacher1','class2'));
assert.equal(db.prepare(scopeSql(circleEdit,A)).run('teacher1','teacher1','class1','Renamed','teacher1','class1').changes,1);
assert.equal(db.prepare(scopeSql(circleEdit,A)).run(null,null,'class1','Released',null,'class1').changes,1);
assert.equal(db.prepare(scopeSql(circleEdit,A)).run('teacher1','teacher1','class2','Second','teacher1','class2').changes,1);
const markSql='INSERT INTO mishkat_teacher_attendance(teacher_id,teacher_name,day,state,recorded_at,actor_id,actor_name) VALUES(?,?,?,?,?,?,?)';
for(const [state,at] of [['حاضر',100],['غائب',200],['مستأذن',300]])db.prepare(scopeSql(markSql,A)).run('teacher1','Teacher','2026-11-29',state,at,'owner','Owner');
assert.throws(()=>db.prepare(scopeSql(markSql,A)).run('teacher1','Teacher','2026-11-29','متأخر',400,'owner','Owner'));
assert.equal(db.prepare(scopeSql('SELECT COUNT(*) n FROM mishkat_teacher_attendance',B)).get().n,0);
assert.equal(db.prepare(scopeSql('SELECT COUNT(*) n FROM mishkat_teacher_attendance',A)).get().n,3);
assert.equal(db.prepare(scopeSql('SELECT recorded_at FROM mishkat_teacher_attendance WHERE teacher_id=? ORDER BY seq DESC LIMIT 1',A)).get('teacher1').recorded_at,300);
// Step 18: scoped synthetic director queries; no live database.
const directorFile=readFileSync(new URL('../src/lib/director.functions.ts',import.meta.url),'utf8');
const readDirector=directorFile.slice(directorFile.indexOf('export const directorSettings='));
assert.ok(readDirector.includes("a.role!=='owner'")&&readDirector.includes('database()'));
const lookupDirector='SELECT person_id FROM mishkat_director WHERE id=1';
const lookupSupervisors="SELECT id,full_name FROM mishkat_roster WHERE role='supervisor' ORDER BY full_name,id";
assert.ok(readDirector.includes(lookupDirector)&&readDirector.includes(lookupSupervisors));
for(const [org,name] of [[A,'Supervisor A'],[B,'Supervisor B']]){
 db.prepare(scopeSql(insert,org)).run('director-synthetic','supervisor-synthetic',name,'supervisor','[]',null,'salt','hash',0);
 db.prepare(scopeSql('INSERT INTO mishkat_director VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET person_id=excluded.person_id,appointed_at=excluded.appointed_at',org)).run('director-synthetic',1);
 assert.equal(db.prepare(scopeSql(lookupSupervisors,org)).all().find(p=>p.id==='director-synthetic')?.full_name,name);
 assert.equal(db.prepare(scopeSql(lookupDirector,org)).get().person_id,'director-synthetic');
}
db.prepare(scopeSql('DELETE FROM mishkat_director WHERE id=1',A)).run();
assert.equal(db.prepare(scopeSql(lookupDirector,A)).get(),undefined);
assert.equal(db.prepare(scopeSql(lookupDirector,B)).get().person_id,'director-synthetic');
const directorUI=readFileSync(new URL('../src/components/ComplexSettings.tsx',import.meta.url),'utf8');
const staffUI=readFileSync(new URL('../src/components/AttendancePanel.tsx',import.meta.url),'utf8');
assert.ok(directorUI.includes('owner&&list&&current&&<DirectorSettings')&&directorUI.includes('await appointDirector'));
assert.ok(!staffUI.includes('appointDirector'));
console.log('Step 18: owner-only director settings and scoped synthetic queries verified');
const schoolSource=readFileSync(new URL('../src/lib/school.ts',import.meta.url),'utf8');
const {ageFromBirthDate,validStudentBirthDate}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(schoolSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
assert.equal(ageFromBirthDate('2014-12-04','2026-12-03'),11);
assert.equal(ageFromBirthDate('2014-12-03','2026-12-03'),12);
assert.equal(ageFromBirthDate('2024-02-30','2026-12-03'),null);
assert.equal(validStudentBirthDate('2027-01-01','2026-12-03'),false);
assert.equal(validStudentBirthDate('2024-12-03','2026-12-03'),false);
assert.equal(validStudentBirthDate('2000-02-29','2026-12-03'),true);
assert.equal(validStudentBirthDate('1925-01-01','2026-12-03'),false);
assert.equal(validStudentBirthDate('1926-12-03','2026-12-03'),true);
for(const org of [A,B])assert.ok(db.prepare(scopeSql('PRAGMA table_info(mishkat_student_details)',org)).all().some(c=>c.name==='birth_date'));
db.prepare(scopeSql('INSERT INTO mishkat_student_details(student_id,age,grade,memorized,birth_date) VALUES(?,?,?,?,?)',A)).run('student-1',12,'أول متوسط','جزء عم','2014-12-03');
assert.equal(db.prepare(scopeSql('SELECT birth_date FROM mishkat_student_details WHERE student_id=?',B)).get('student-1'),undefined);
console.log('Step 19: calendar age, date validation and isolated birth-date storage verified');
db.prepare(scopeSql('UPDATE mishkat_student_details SET nationality=? WHERE student_id=?',A)).run('مصري','student-1');
assert.equal(db.prepare(scopeSql('SELECT nationality FROM mishkat_student_details WHERE student_id=?',A)).get('student-1').nationality,'مصري');
assert.equal(db.prepare(scopeSql('SELECT nationality FROM mishkat_student_details WHERE student_id=?',B)).get('student-1'),undefined);
console.log('Step 20: isolated nationality storage verified');
db.prepare(scopeSql('UPDATE mishkat_student_details SET memorization_start=?,review_start=? WHERE student_id=?',A)).run('الناس: 1','البقرة: 5','student-1');
assert.equal(db.prepare(scopeSql('SELECT memorization_start FROM mishkat_student_details WHERE student_id=?',A)).get('student-1').memorization_start,'الناس: 1');
assert.equal(db.prepare(scopeSql('SELECT review_start FROM mishkat_student_details WHERE student_id=?',A)).get('student-1').review_start,'البقرة: 5');
assert.equal(db.prepare(scopeSql('SELECT memorization_start FROM mishkat_student_details WHERE student_id=?',B)).get('student-1'),undefined);
console.log('Step 21: independent start fields and isolated storage verified');
// Step 23: execute the exact minimal query against two synthetic complex databases.
const transferSource=readFileSync(new URL('../src/lib/transfer-contact.functions.ts',import.meta.url),'utf8');
assert.ok(transferSource.includes("!permit(a,'accounts')||!permit(a,'enroll')"));
const transferSQL=transferSource.match(/\.prepare\("([^"]+)"\)/)?.[1];
assert.ok(transferSQL);
for(const [org,document,phone] of [[A,'DEMO-A','PHONE-A'],[B,'DEMO-B','PHONE-B']]){
 db.prepare(scopeSql('INSERT INTO mishkat_person_contacts(person_id,identity_number,phone) VALUES(?,?,?)',org)).run('student-1',document,phone);
 const result=db.prepare(scopeSql(transferSQL,org)).get('student-1');
 assert.deepEqual({...result},{identityNumber:document,phone});
 assert.equal(db.prepare(scopeSql(transferSQL,org)).get('director-synthetic'),undefined);
}
assert.ok(!transferSource.includes('personDetails'));
const transferUI=readFileSync(new URL('../src/components/AttendancePanel.tsx',import.meta.url),'utf8');
assert.ok(transferUI.includes("can('accounts')&&<TransferStudentContact"));
console.log('Step 23: minimal scoped contact query, student-only rows and permission guards verified');
// Step 24: the authenticated route uses HifzReader, not the old reader or demo writer.
const hifzRoute=readFileSync(new URL('../src/routes/index.tsx',import.meta.url),'utf8');
assert.ok(hifzRoute.includes("user.role==='student'&&view==='read'&&<HifzReader"));
assert.ok(hifzRoute.includes('onMark={saveHifzMark}')&&hifzRoute.includes('await progressSave({data:{surah:s,ayah:a,state}})'));
assert.ok(!hifzRoute.includes('<MushafPage')&&!hifzRoute.includes('<audio ref={audio}'));
const progressSource=readFileSync(new URL('../src/lib/mishkat.functions.ts',import.meta.url),'utf8');
const progressHandler=progressSource.slice(progressSource.indexOf('export const progressSave'),progressSource.indexOf('export const acceptPolicy'));
assert.ok(progressHandler.includes("a.role!=='student'")&&progressHandler.includes('a.username')&&progressHandler.includes('database()'));
const saveSQL="INSERT INTO mishkat_progress VALUES(?,?,?,?,?) ON CONFLICT(username,surah,ayah) DO UPDATE SET state=excluded.state,changed=excluded.changed";
assert.ok(progressHandler.includes(saveSQL));
db.prepare(scopeSql(saveSQL,A)).run('same-user',114,2,'memorized',1);
assert.equal(db.prepare(scopeSql('SELECT state FROM mishkat_progress WHERE username=? AND surah=? AND ayah=?',A)).get('same-user',114,2).state,'memorized');
assert.equal(db.prepare(scopeSql('SELECT state FROM mishkat_progress WHERE username=? AND surah=? AND ayah=?',B)).get('same-user',114,2),undefined);
console.log('Step 24: authenticated reader route, existing progress writer and isolated scoped storage verified');
const rangeSource=readFileSync(new URL('../src/lib/hifz-range.ts',import.meta.url),'utf8');
const {validHifzRange,initialHifzRange}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(rangeSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
const counts=JSON.parse(readFileSync(new URL('../src/surahs.json',import.meta.url),'utf8')).map(s=>s.count);
assert.equal(counts.length,114);
for(let s=1;s<=114;s++){const max=counts[s-1];assert.ok(validHifzRange(1,max,max));assert.ok(validHifzRange(max,max,max));assert.equal(validHifzRange(1,max+1,max),false);assert.equal(validHifzRange(0,1,max),false);assert.deepEqual(initialHifzRange(s,max,counts),{surah:s,from:max,to:max});}
assert.equal(validHifzRange(3,2,4),false);
assert.equal(validHifzRange(1.5,3,4),false);
assert.deepEqual(initialHifzRange(999,999,counts),{surah:1,from:1,to:7});
console.log('Step 25: range validation across all 114 surahs verified');
const listeningSource=readFileSync(new URL('../src/lib/hifz-listening.ts',import.meta.url),'utf8');
const {nextHifzAudio,validHifzRepeat,boundedHifzRepeat}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(listeningSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
assert.deepEqual(nextHifzAudio('single',2,3,3,3),{action:'repeat',remaining:2});
assert.deepEqual(nextHifzAudio('single',2,3,1,3),{action:'stop'});
assert.deepEqual(nextHifzAudio('sequence',2,3,1,3),{action:'advance',ayah:3,remaining:3});
assert.deepEqual(nextHifzAudio('sequence',3,3,1,3),{action:'stop'});
assert.deepEqual(nextHifzAudio('sequence',3,2,1,3),{action:'stop'});
console.log('Step 26: listening sequence and stop boundaries verified');
for(const n of [0,21,2.5,NaN,Infinity])assert.equal(validHifzRepeat(n),false);
for(let n=1;n<=20;n++){assert.ok(validHifzRepeat(n));let remaining=n;for(let completed=1;completed<=n;completed++){const step=nextHifzAudio('sequence',2,3,remaining,n);if(completed<n){assert.equal(step.action,'repeat');remaining=step.remaining;}else assert.deepEqual(step,{action:'advance',ayah:3,remaining:n});}}
assert.equal(boundedHifzRepeat(0),1);assert.equal(boundedHifzRepeat(21),20);assert.equal(boundedHifzRepeat(NaN),3);
console.log('Step 27: all repeat counts 1–20 and per-ayah boundaries verified');
db.close();console.log('Complex schema, routing, account, session and report isolation tests passed.');

{
// M103: execute the real server role and circle authorization functions with isolated synthetic SQL tables.
const fixture=new DatabaseSync(':memory:');
const A1='c_1111111111111111',B1='c_2222222222222222';
for(const scope of [A1,B1])for(const sql of schema)fixture.exec(scopeSql(sql,scope));
const roster="INSERT INTO mishkat_roster(id,username,full_name,role,permissions,circle_id,salt,verifier,created) VALUES(?,?,?,?,?,?,?,?,?)";
const today='2026-12-06';
for(const scope of [A1,B1]){
 fixture.prepare(scopeSql(roster,scope)).run('staff','same-user','Synthetic',scope===A1?'supervisor':'teacher',scope===A1?'["attendance"]':'[]',null,'salt','hash',0);
 fixture.prepare(scopeSql('INSERT INTO mishkat_classes VALUES(?,?,?,?)',scope)).run('same-circle','Synthetic',scope===A1?'other':'staff',0);
}
const authSource=readFileSync(new URL('../src/lib/attendance.server.ts',import.meta.url),'utf8').replace(/^import .*;$/gm,'').replace(/^export \{ownerName\} from .*;$/gm,'');
const stubs="const ownerName='reserved-owner'; const saudiToday=()=> '2026-12-06'; let ctx; export const setContext=x=>ctx=x; const account=async()=>ctx.account; const database=()=>ctx.db;\n";
const authJs=ts.transpileModule(stubs+authSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const auth=await import('data:text/javascript;base64,'+Buffer.from(authJs).toString('base64'));
const setup=(scope,account)=>auth.setContext({account,db:{prepare(sql){return {bind(...args){return {async first(){return fixture.prepare(scopeSql(sql,scope)).get(...args)??null}}}}}}});
const session={username:'same-user',person:'staff'};
setup(A1,session);
const supervisor=await auth.actor();
assert.equal(auth.permit(supervisor,'attendance'),true);
assert.equal(auth.permit(supervisor,'accounts'),false);
assert.equal(await auth.mayRecord(supervisor,'same-circle',today),true);
for(const permissions of ['"attendance"','{"attendance":true}','[1,"attendance"]','null','not json']){
 assert.equal(auth.permit({...supervisor,permissions},'attendance'),false);
}
setup(A1,{...session,person:'different-id'});
await assert.rejects(auth.actor(),/Unauthorized/);
setup(B1,session);
const teacher=await auth.actor();
assert.equal(teacher.role,'teacher');
assert.equal(auth.permit({...teacher,permissions:'["accounts"]'},'accounts'),false);
assert.equal(await auth.mayRecord(teacher,'same-circle',today),true);
assert.equal(await auth.mayRecord(teacher,'same-circle','2026-12-05'),false);
assert.equal(await auth.mayRecord(teacher,'nonexistent',today),false);
fixture.prepare(scopeSql('UPDATE mishkat_classes SET teacher_id=? WHERE id=?',B1)).run('other','same-circle');
assert.equal(await auth.mayRecord(teacher,'same-circle',today),false);
assert.equal(await auth.mayRecord({...teacher,role:'student'},'same-circle',today),false);
setup(B1,null);
await assert.rejects(auth.actor(),/Unauthorized/);
setup(B1,{username:'reserved-owner',person:'staff'});
await assert.rejects(auth.actor(),/Unauthorized/);
fixture.close();
console.log('M103 server authorization: strict permissions, session identity, roles and cross-complex circle isolation passed');
}

// M103/M107: reject explicit cross-origin metadata even when another header suggests same origin.
for(const headers of [
 {'origin':'https://untrusted.example','referer':origin+'/?complex='+A},
 {'origin':'null','x-mishkat-complex':A,'sec-fetch-site':'same-origin'},
 {'sec-fetch-site':'cross-site','referer':origin+'/?complex='+A},
 {'sec-fetch-site':'same-site','origin':origin,'x-mishkat-complex':A}
])assert.equal(requestedScope(new Request(origin+'/_serverFn/test',{method:'POST',headers})),null);
assert.equal(requestedScope(new Request(origin+'/_serverFn/test',{method:'POST',headers:{origin,'sec-fetch-site':'same-origin','x-mishkat-complex':A}})),A);
{
 const sqlSource=readFileSync(new URL('../src/lib/privacy-quota.server.ts',import.meta.url),'utf8');
 const {privacyReservationSql}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(sqlSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
 const fixture=new DatabaseSync(':memory:');
 for(const scope of [A,B])for(const sql of schema)fixture.exec(scopeSql(sql,scope));
 const add=(scope,person,id,now)=>fixture.prepare(scopeSql(privacyReservationSql,scope)).run(id,person,'access','synthetic',now,person,now-86400000).changes;
 for(let i=0;i<5;i++)assert.equal(add(A,'one','a'+i,100000000),1);
 assert.equal(add(A,'one','overflow',100000001),0);
 assert.equal(add(A,'two','other',100000001),1);
 assert.equal(add(B,'one','isolated',100000001),1);
 assert.equal(add(A,'one','expired',200000000),1);
 fixture.close();
 console.log('M103/M107 conflicting origin guards and atomic scoped privacy request cap passed');
}
