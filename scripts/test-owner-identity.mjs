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
