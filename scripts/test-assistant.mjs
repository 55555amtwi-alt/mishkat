import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import ts from 'typescript';
import {z} from 'zod';
import {DatabaseSync} from 'node:sqlite';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const compile=(p,strip=false)=>ts.transpileModule(strip?source(p).replace(/^import .*;$/gm,''):source(p),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {scopeSql}=await import('data:text/javascript;base64,'+Buffer.from(compile('src/lib/complex-schema.ts')).toString('base64'));
const sql=new DatabaseSync(':memory:');
const scopes=['main','c_1234567890abcdef'];
// Historical records in an isolated database must not be read, changed or revived.
for(const scope of scopes){sql.exec(scopeSql('CREATE TABLE mishkat_development_requests(id TEXT PRIMARY KEY, description TEXT); CREATE TABLE mishkat_ai_usage(actor_id TEXT, used INTEGER);',scope));sql.prepare(scopeSql('INSERT INTO mishkat_development_requests VALUES(?,?)',scope)).run('historical','synthetic');sql.prepare(scopeSql('INSERT INTO mishkat_ai_usage VALUES(?,?)',scope)).run('staff',3);}
const before=scopes.map(scope=>[sql.prepare(scopeSql('SELECT * FROM mishkat_development_requests',scope)).all(),sql.prepare(scopeSql('SELECT * FROM mishkat_ai_usage',scope)).all()]);
const names=['assistantStatus','askMishkat','developmentAlerts','developmentRequests','submitDevelopment','markDevelopmentPrepared','decideDevelopment'];
const code=source('src/lib/assistant.functions.ts');
assert.ok(!/api\.openai\.com|cloudflare:workers|MISHKAT_AI_API_KEY|database\s*\(/.test(code));
const createServerFn=()=>{const chain={validator:()=>chain,handler:fn=>fn};return chain;};
const retired=new Function('createServerFn','z',compile('src/lib/assistant.functions.ts',true).replaceAll('export ','')+';return {'+names.join(',')+'}')(createServerFn,z);
for(const role of ['owner','supervisor','teacher','student','guardian','anonymous'])for(const name of names)await assert.rejects(()=>retired[name]({data:{role,permissions:['aiDevelopment'],question:'synthetic',useAI:true}}),/Feature retired/,role+': '+name);
assert.deepEqual(scopes.map(scope=>[sql.prepare(scopeSql('SELECT * FROM mishkat_development_requests',scope)).all(),sql.prepare(scopeSql('SELECT * FROM mishkat_ai_usage',scope)).all()]),before);sql.close();
const access=source('src/lib/attendance.server.ts');const accessCode=access.slice(access.indexOf('export function parsePermissions'),access.indexOf('export async function mayRecord'));
const {parsePermissions,permit}=new Function(ts.transpileModule(accessCode,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replaceAll('export ','')+';return {parsePermissions,permit}')();
assert.deepEqual(parsePermissions('["aiDevelopment","attendance","whatsapp","milestones"]'),['attendance','whatsapp','milestones']);
assert.equal(permit({role:'owner',permissions:'[]'},'aiDevelopment'),false);
assert.equal(permit({role:'supervisor',permissions:'["aiDevelopment","attendance"]'},'aiDevelopment'),false);
assert.equal(permit({role:'supervisor',permissions:'["aiDevelopment","attendance"]'},'attendance'),true);
const route=source('src/routes/index.tsx');assert.ok(!/MishkatAssistant|assistant-fab/.test(route));assert.ok(route.includes('sectionHeaderHost={sectionHeaderHost}')&&route.includes('<PolicyFooter signedIn={!!user}/>')&&source('src/components/Policy.tsx').includes('<SupportContact/></div>'));
const notices=source('src/lib/notification-center.functions.ts');assert.ok(!/mishkat_development_requests|dev:/.test(notices));for(const table of ['mishkat_site_notices','mishkat_admin_summons','mishkat_daily_report_history','mishkat_daily_report_delivery','mishkat_notification_reads'])assert.ok(notices.includes(table),table);
for(const path of ['src/components/AttendancePanel.tsx','src/components/RolePreview.tsx','src/lib/attendance.functions.ts'])assert.ok(!source(path).includes('aiDevelopment'),path);
assert.ok(!/assistant-/i.test(source('src/mishkat.css')));
assert.ok(!/mishkat_development_requests|mishkat_ai_usage/.test(source('src/lib/security.server.ts')));
for(const path of ['src/components/MishkatAssistant.tsx','src/components/AssistantWindow.tsx','src/components/AssistantResponse.tsx','src/components/AssistantWaiting.tsx','src/components/useAssistantIconMotion.ts','src/lib/assistant-access.ts','src/lib/assistant-guide.ts','src/lib/assistant-response-motion.ts','src/lib/assistant-window-motion.ts','src/lib/assistant-waiting-motion.ts','src/m94-assistant-icon.css','src/m95-assistant-window.css','src/m96-assistant-responses.css','src/m97-assistant-loading.css'])assert.ok(!existsSync(new URL('../'+path,import.meta.url)),path);
console.log('Stage 02: seven retired RPCs deny every role, scoped history preserved, old grant rejected, ordinary notices and header preserved, dead UI removed');

const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);
for(const path of walk('src').filter(p=>/\.(?:ts|tsx|css|js)$/.test(p))){const s=source(path);assert.ok(!/MishkatAssistant|assistant-fab|assistant-dialog|api\.openai\.com\/v1\/responses|MISHKAT_AI_API_KEY|اسأل مشكاة/.test(s),path+' contains active assistant residue');if(!['src/lib/attendance.server.ts'].includes(path))assert.ok(!s.includes('aiDevelopment'),path+' contains old grant');}
const writes=[],queries=[];
const ordinary=[{id:'notice-test',title:'تنبيه عام',body:'synthetic',at:1}];
const fakeDb={prepare(q){queries.push(q);assert.ok(!q.includes('mishkat_development_requests'));const op={bind(...args){op.args=args;return op;},async all(){return {results:q.includes('FROM mishkat_site_notices')?ordinary:[]};}};return op;},async batch(items){writes.push(...items);}};
let current={role:'owner',id:'owner',username:'synthetic',circle_id:null,permissions:'[]'};
const fnNames=['notificationCenter','readNotices','unreadNoticeSummary','publishNotice'];
const n=new Function('createServerFn','z','actor','permit','database','ensureSecurity','auditStatements','saudiToday','currentComplex','hasRetiredMilestoneText','rejectRetiredMilestones',compile('src/lib/notification-center.functions.ts',true).replaceAll('export ','')+';return {'+fnNames.join(',')+'}')(createServerFn,z,async()=>current,permit,()=>fakeDb,async()=>{},async()=>[],()=> '2026-12-07',()=> 'main',()=>false,()=>{throw Error('retired milestone')});
for(const role of ['owner','supervisor','teacher','student']){current={...current,role,permissions:'["attendance"]'};const result=await n.notificationCenter();assert.deepEqual(result.items.map(x=>x.id),['site:notice-test']);assert.deepEqual((await n.unreadNoticeSummary()).ids,['site:notice-test']);const count=writes.length;await n.readNotices({data:['dev:old:approved','site:notice-test']});assert.equal(writes.length,count+1);assert.equal(writes.at(-1).args[1],'site:notice-test');}
console.log('Ordinary notifications and unread count preserved; stale development notice IDs denied for all roles');
