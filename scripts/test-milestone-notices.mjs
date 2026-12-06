import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const js=ts.transpileModule(source('src/lib/private-exam-notices.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {matchesPrivateExam}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const today='2026-11-28';
for(const result of [null,'passed','failed','absent'])for(const kind of ['exam','success','examFailed','examAbsent']){
 assert.equal(matchesPrivateExam(kind,{exam_day:today,result,result_day:result?today:null},today),({exam:null,success:'passed',examFailed:'failed',examAbsent:'absent'})[kind]===result);
}
assert.equal(matchesPrivateExam('success',{exam_day:today,result:'passed',result_day:'2026-11-29'},today),false);
assert.equal(matchesPrivateExam('exam',{exam_day:'2026-11-27',result:null,result_day:null},today),false);
const authorizationSource=source('src/lib/attendance.server.ts');
const permitSource=authorizationSource.slice(authorizationSource.indexOf('export function parsePermissions('),authorizationSource.indexOf('export async function mayRecord('));
assert.ok(permitSource.includes('export function permit('));
const permitJS=ts.transpileModule(permitSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {permit}=await import('data:text/javascript;base64,'+Buffer.from(permitJS).toString('base64'));
for(const [role,permissions,expected] of [['owner',[],true],['teacher',['milestoneMessages'],false],['student',['milestoneMessages'],false],['supervisor',['attendance'],false],['supervisor',['milestones'],false],['supervisor',['milestoneMessages'],true]])assert.equal(permit({role,permissions:JSON.stringify(permissions)},'milestoneMessages'),expected);
assert.ok(source('src/lib/private-messages.functions.ts').includes("isPrivateExamKind(x.kind)?!permit(a,'milestoneMessages')"));
for(const fn of ['confirmExamNotice','prepareExamNotice','saveExamDraft']){const part=source('src/lib/milestone-exams.functions.ts').split('export const '+fn+'=')[1];assert.ok(part.slice(0,350).includes('await noticeAccess()'));}
console.log('Milestone message permission and outcome tests passed');
