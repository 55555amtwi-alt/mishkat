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
for(const [role,permissions,expected] of [['owner',[],false],['teacher',['milestoneMessages'],false],['student',['milestoneMessages'],false],['supervisor',['attendance'],false],['supervisor',['milestones'],false],['supervisor',['milestoneMessages'],false]])assert.equal(permit({role,permissions:JSON.stringify(permissions)},'milestoneMessages'),expected);
assert.ok(source('src/lib/private-messages.functions.ts').includes("isPrivateExamKind(x.kind)?!permit(a,'milestoneMessages')"));
for(const fn of ['confirmExamNotice','prepareExamNotice','saveExamDraft']){const part=source('src/lib/milestone-exams.functions.ts').split('export const '+fn+'=')[1];assert.ok(part.slice(0,350).includes('await noticeAccess()'));}
const retired=ts.transpileModule(source('src/lib/retired-milestones.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {rejectRetiredMilestones,isRetiredMessageKind,hasRetiredMilestoneText,visibleHistoricalReportBody}=await import('data:text/javascript;base64,'+Buffer.from(retired).toString('base64'));
assert.throws(()=>rejectRetiredMilestones(),/Feature retired/);
for(const kind of ['exam','reminder','success','examAbsent','examFailed','suspensionExam'])assert.ok(isRetiredMessageKind(kind));
for(const kind of ['followup','absence','late','excused','escape','general'])assert.ok(!isRetiredMessageKind(kind));
assert.ok(permit({role:'supervisor',permissions:'["milestones"]'},'milestones'));
assert.ok(!source('src/components/AttendancePanel.tsx').includes('<MilestonePanel'));
assert.ok(source('src/lib/milestone-exams.functions.ts').includes('async function access(){rejectRetiredMilestones();'));
for(const fn of ['milestoneView','assignMilestone','finishMilestone'])assert.ok(source('src/lib/milestones.functions.ts').split('export const '+fn+'=')[1].slice(0,350).includes('rejectRetiredMilestones();'));
assert.ok(source('src/lib/operation-history.server.ts').includes("p.kind IN ('milestones','examSchedule','examResult','examDraft')"));
assert.ok(source('src/lib/trash.server.ts').includes("!['mishkat_milestones','mishkat_milestone_exams','mishkat_exam_results','mishkat_exam_notice_drafts'].includes(s.table)"));
console.log('Retirement: all roles denied milestone messages, normal workload preserved, old RPC/undo/trash guards checked');

for(const body of ['اختبار المرحلية','المرحليات','المَرْحَلِيَّة','المرحلـية']){assert.ok(hasRetiredMilestoneText(body));assert.ok(!hasRetiredMilestoneText(visibleHistoricalReportBody(body)));assert.notEqual(visibleHistoricalReportBody(body),body);}
const ordinary='الحفظ والمراجعة اليومية';assert.equal(hasRetiredMilestoneText(ordinary),false);assert.equal(visibleHistoricalReportBody(ordinary),ordinary);
const templateJS=ts.transpileModule(source('src/lib/message-templates.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const templateModule={exports:{}};new Function('exports','require','module',templateJS)(templateModule.exports,name=>{if(name==='./retired-milestones')return {hasRetiredMilestoneText,isRetiredMessageKind};if(name==='./message-dates')return {dualDate:()=>''};throw Error(name);},templateModule);
const {validTemplate,withCircleVariable,defaults}=templateModule.exports;
const legacy='{{student}} اختبار المرحلية';const routine='{{student}} متابعة الحفظ والمراجعة';
assert.equal(validTemplate('followup',legacy),false);assert.equal(withCircleVariable('followup',legacy),defaults.followup);assert.equal(validTemplate('followup',routine),true);assert.equal(withCircleVariable('followup',routine),routine);
assert.ok(source('src/lib/daily-report.functions.ts').includes('body:visibleHistoricalReportBody(h.body)'));
console.log('Historical body masking and active template fallback passed');

// All-role general notices and family views share the normalized retirement guard.
const notificationSource=source('src/lib/notification-center.functions.ts');
assert.ok(notificationSource.includes('hasRetiredMilestoneText(x.title)||hasRetiredMilestoneText(x.body)'));
assert.ok(notificationSource.includes('general.filter(n=>!hasRetiredMilestoneText(n.title)&&!hasRetiredMilestoneText(n.body))'));
assert.ok(source('src/lib/family.functions.ts').includes('body:visibleHistoricalReportBody(report.body)'));

// Active Excel exports exclude retired message settings, custom templates and normalized historical text; no database deletion.
const exportSource=source('src/lib/export-records.functions.ts');
assert.ok(exportSource.includes("name==='إعدادات الرسائل'?!isRetiredMessageKind(String(row[1]))"));
assert.ok(exportSource.includes("name==='القوالب المخصصة'?!isRetiredMessageKind(String(row[0]))&&!hasRetiredMilestoneText"));
assert.ok(exportSource.includes("name==='سجل العمليات'?!hasRetiredMilestoneText"));
