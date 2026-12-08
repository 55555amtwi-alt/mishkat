import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {z} from 'zod';
const source=p=>readFileSync(p,'utf8');
const surahs=JSON.parse(source('src/surahs.json'));
const compile=code=>ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
const ex={};new Function('exports','require',compile(source('src/lib/learning-start.ts')))(ex,n=>{assert.equal(n,'../surahs.json');return surahs;});
const {validLearningStart,parseLearningStart,formatLearningStart,learningStartSelection}=ex;
let total=0;assert.equal(surahs.length,114);
for(const s of surahs){for(let ayah=1;ayah<=s.count;ayah++){const v={surah:s.number,ayah};const text=formatLearningStart(v);assert.ok(text.length<=120);assert.deepEqual(parseLearningStart(text),v);total++;}assert.equal(learningStartSelection(s.number,s.count+1),'');}
for(const v of [null,undefined,{}, {surah:0,ayah:1},{surah:115,ayah:1},{surah:2,ayah:287},{surah:114,ayah:7},{surah:1,ayah:0},{surah:1,ayah:1.5},{surah:'1',ayah:1}])assert.equal(validLearningStart(v),false);
for(const value of ['', 'legacy unstructured',surahs[0].name+'، الآية 8',surahs[0].name+'، الآية 01',surahs[0].name+'، الآية 1 extra'])assert.equal(parseLearningStart(value),null);
console.log('Stage 04: canonical round-trip for '+total+' Quran verses; invalid and incomplete starts rejected');
// Exercise the actual createPerson validator and handler in an isolated synthetic environment.
const attendance=source('src/lib/attendance.functions.ts');
const start=attendance.indexOf('export const createPerson='),end=attendance.indexOf('export const changePermissions=',start);
assert.ok(start>=0&&end>start);
const handler=attendance.slice(start,end);
const deps={
 z,normalizeDigits:s=>s,contactPhone:z.string(),perms:z.enum(['accounts','classes','enroll','attendance','milestones','audit','whatsapp','summons','deputyOwner']),id:z.string(),
 parseLearningStart,validBirthDate:()=>true,validGrades:['test'],isReservedOwnerUsername:()=>false,phoneLoginCode:s=>s,validLoginCode:()=>true,deriveCode:async()=> 'synthetic-hash',
 auditStatements:async()=>[],auditCircleName:async()=>'',ensureSecurity:async()=>{},lineWorkloadWrites:()=>[],guardianStatement:()=>({query:'synthetic-consent'}),
};
let role='owner',batches=[];
deps.actor=async()=>({id:'synthetic-actor',role});deps.permit=a=>a.role==='owner';
deps.database=()=>({prepare(query){const p={query,args:[],bind(...args){p.args=args;return p;},async first(){return null;}};return p;},async batch(writes){batches.push(writes);}});
deps.createServerFn=()=>({validator:schema=>({handler:fn=>async({data})=>fn({data:schema.parse(data)})})});
const result={};new Function('exports',...Object.keys(deps),compile(handler))(result,...Object.values(deps));
const good={role:'student',username:'synthetic',full_name:'طالب تجريبي وهمي',phone:'0000000000',permissions:[],birthDate:'2000-01-01',nationality:'test',grade:'test',memorizationStart:formatLearningStart({surah:114,ayah:6}),reviewStart:formatLearningStart({surah:2,ayah:286}),memorizationDirection:'descending',reviewDirection:'ascending',guardianProcessing:true};
for(const bad of [{memorizationStart:''},{reviewStart:surahs[113].name+'، الآية 7'},{memorizationStart:'legacy text'},{reviewStart:undefined}])await assert.rejects(()=>result.createPerson({data:{...good,...bad}}));
assert.equal(batches.length,0);
role='teacher';await assert.rejects(()=>result.createPerson({data:good}),/Unauthorized/);assert.equal(batches.length,0);
role='owner';assert.equal(await result.createPerson({data:good}),true);assert.equal(batches.length,1);
const row=batches[0].find(s=>s.query.includes('INSERT INTO mishkat_student_details'));assert.deepEqual(row.args.slice(-2),[good.memorizationStart,good.reviewStart]);
const direction=batches[0].find(s=>s.query.includes('INSERT INTO mishkat_learning_directions'));assert.deepEqual(direction.args.slice(-2),['descending','ascending']);
const edit=attendance.slice(attendance.indexOf('export const editPerson='));assert.ok(!edit.includes('parseLearningStart('),'Legacy edit path must remain compatible');
const panel=source('src/components/AttendancePanel.tsx'),preview=source('src/components/RolePreview.tsx');
for(const token of ['title="بداية الحفظ" value={memorizationStart} onChange={setMemorizationStart} direction={memorizationDirection}','title="بداية المراجعة" value={reviewStart} onChange={setReviewStart} direction={reviewDirection}',"setMemorizationStart('')","setReviewStart('')","setMemorizationLines('30')","setReviewLines('30')"])assert.ok(panel.includes(token),token);
assert.equal(panel.split('setLearningStartReset(v=>v+1)').length-1,2,'Reset on confirmed creation and role change');
for(const token of ['key={"memorization-"+learningStartReset}','key={"review-"+learningStartReset}'])assert.ok(panel.includes(token),token);
for(const token of ['key={"demo-memorization-"+demoLearningStartReset}','key={"demo-review-"+demoLearningStartReset}','setDemoLearningStartReset(v=>v+1)'])assert.ok(preview.includes(token),token);
assert.ok(preview.includes('value={newDemoMem}')&&preview.includes('value={newDemoReview}')&&!preview.includes('createPerson('));
console.log('Stage 04: real create handler rejects invalid starts and unauthorized actor before writes; valid pair and directions stored together; legacy edit preserved');
