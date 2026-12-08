// Synthetic isolated recovery drill only. No inputs, files, credentials or provider access.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {encryptBackup,decryptBackup} from '../../scripts/encrypted-backup.mjs';
const source=readFileSync(new URL('../../src/lib/complex-schema.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {schema,scopeSql}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const scopes=['main','c_1111111111111111','c_2222222222222222'];
const db=new DatabaseSync(':memory:');const restored=new DatabaseSync(':memory:');
const password='synthetic-m03-fixture-only-2026';
const rows=scopes.map((scope,i)=>({scope,student:'synthetic-student',username:'synthetic-user',name:'Synthetic '+i,verse:i+1,direction:i===1?'descending':'ascending'}));
const insert=(d,scope,sql,...values)=>d.prepare(scopeSql(sql,scope)).run(...values);
const init=d=>{for(const scope of scopes)for(const sql of schema)d.exec(scopeSql(sql,scope));};
const seed=(d,records)=>{for(const row of records){const {scope,student,username,name,verse,direction}=row;
insert(d,scope,'INSERT INTO mishkat_roster(id,username,full_name,role,permissions,circle_id,salt,verifier,created) VALUES(?,?,?,?,?,?,?,?,?)',student,username,name,'student','[]',null,'synthetic-salt','synthetic-hash',0);
insert(d,scope,'INSERT INTO mishkat_progress(username,surah,ayah,state,changed) VALUES(?,?,?,?,?)',username,1,verse,'memorized',0);
insert(d,scope,'INSERT INTO mishkat_learning_directions(student_id,memorization_direction,review_direction) VALUES(?,?,?)',student,direction,'ascending');}};
const snapshot=d=>scopes.map(scope=>({scope,roster:d.prepare(scopeSql('SELECT id,username,full_name FROM mishkat_roster ORDER BY id',scope)).all().map(r=>({...r})),progress:d.prepare(scopeSql('SELECT username,surah,ayah,state,changed FROM mishkat_progress ORDER BY username,surah,ayah',scope)).all().map(r=>({...r})),directions:d.prepare(scopeSql('SELECT student_id,memorization_direction,review_direction FROM mishkat_learning_directions ORDER BY student_id',scope)).all().map(r=>({...r}))}));
try{init(db);seed(db,rows);const before=snapshot(db);assert.equal(before.length,3);assert.equal(new Set(before.map(x=>x.roster[0].full_name)).size,3);const payload=Buffer.from(JSON.stringify(rows));const cipher=encryptBackup(payload,password);assert.ok(!cipher.includes(payload));const decoded=decryptBackup(cipher,password);assert.deepEqual(decoded,payload);init(restored);seed(restored,JSON.parse(decoded.toString()));assert.deepEqual(snapshot(restored),before);assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
const broken=Buffer.from(cipher);broken[broken.length-1]^=1;assert.throws(()=>decryptBackup(broken,password));assert.throws(()=>decryptBackup(cipher,'synthetic-wrong-password'));
insert(restored,scopes[1],'UPDATE mishkat_roster SET full_name=? WHERE id=?','Changed synthetic','synthetic-student');assert.deepEqual(snapshot(db),before);assert.deepEqual(snapshot(restored)[0],before[0]);assert.deepEqual(snapshot(restored)[2],before[2]);console.log('M03 PASS: synthetic three-scope logical fixture, encrypted round-trip, tamper rejection, isolated restore, independent source and scope records. Not a D1 snapshot.');}finally{db.close();restored.close();}
