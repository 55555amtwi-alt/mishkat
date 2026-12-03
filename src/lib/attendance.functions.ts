import {inferPhoneCountry,phoneCountry,normalizeAccountPhone} from './phone-country';
import {lineWorkloadWrites} from './workload-history.server';
import {validLoginCode,phoneLoginCode} from './credential-policy';
import {operationBatch} from './operation-history.server';
import {snapshotDeletion,purgeExpiredTrash} from './trash.server';
import {alphabeticalDescending} from './school';
import {measureRecitation,measuredEntry} from './recitation-measure';
import {audit,auditStatements,auditCircleName,guardianStatement,ensureSecurity} from './security.server';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {database,deriveCode} from './mishkat.server';
import {actor,permit,mayRecord,ownerName} from './attendance.server';
import {isReservedOwnerUsername} from './owner-identity.server';
import {milestoneFor} from './milestone-ranges';
import {evaluateDismissals} from './dismissal.server';
import {normalizeDigits} from './normalize';
import {saudiToday,validGrades,ageFromBirthDate,validStudentBirthDate} from './school';
import surahs from '../surahs.json';
const id=z.string().min(1).max(100);
const state=z.enum(['حاضر','غائب','متأخر','مستأذن']);
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const identityNumber=z.string().trim().transform(normalizeDigits).pipe(z.string().min(1).max(60).regex(/^[a-zA-Z0-9_.-]+$/));
const contactPhone=z.string().trim().transform(normalizeDigits).pipe(z.string().regex(/^\+?[0-9]{10,15}$/));
const perms=z.enum(['accounts','classes','enroll','attendance','milestones','audit','whatsapp','summons','milestoneMessages','aiDevelopment','deputyOwner']);
type Circle={id:string;name:string;teacher_id:string|null};
type Person={id:string;username:string;full_name:string;role:string;circle_id:string|null;permissions:string};
type Substitute={circle_id:string;teacher_id:string;starts:string;ends:string};
export const getStaffView=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor(),db=database();await ensureSecurity();
 // Keep dismissal evaluation before any active-roster read. Other independent reads can run in parallel.
 const [director,circles,substitutes,people]=await Promise.all([
 db.prepare("SELECT d.person_id FROM mishkat_director d JOIN mishkat_roster r ON r.id=d.person_id AND r.role='supervisor' WHERE d.id=1").first<{person_id:string}>(),
 (async()=>a.role==='owner'||a.role==='supervisor'?(await db.prepare('SELECT id,name,teacher_id FROM mishkat_classes ORDER BY name').all<Circle>()).results:a.role==='teacher'?(await db.prepare('SELECT id,name,teacher_id FROM mishkat_classes WHERE teacher_id=? OR id IN (SELECT circle_id FROM mishkat_substitutes WHERE teacher_id=? AND starts=? AND ends>=?) ORDER BY name').bind(a.id,a.id,saudiToday(),saudiToday()).all<Circle>()).results:[])(),
 (async()=>permit(a,'classes')?(await db.prepare('SELECT circle_id,teacher_id,starts,ends FROM mishkat_substitutes WHERE starts=? AND ends>=? ORDER BY starts DESC').bind(saudiToday(),saudiToday()).all<Substitute>()).results:[])(),
 (async():Promise<Person[]>=>{if(a.role!=='student')await evaluateDismissals();
 if(a.role==='owner')return (await db.prepare('SELECT id,username,full_name,role,circle_id,permissions FROM mishkat_roster WHERE id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1) ORDER BY created DESC,id DESC').all<Person>()).results;
 if(a.role==='supervisor'&&(permit(a,'accounts')||permit(a,'enroll')||permit(a,'classes')||permit(a,'attendance')))return (await db.prepare("SELECT id,username,full_name,role,circle_id,permissions FROM mishkat_roster WHERE role IN ('teacher','student') AND id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1) ORDER BY created DESC,id DESC").all<Person>()).results;
 return [];})()
 ]);
 const firstContact=permit(a,'accounts')?await db.prepare("SELECT c.phone FROM mishkat_person_contacts c JOIN mishkat_roster r ON r.id=c.person_id WHERE c.phone IS NOT NULL AND c.phone<>'' ORDER BY r.created ASC,r.id ASC LIMIT 1").first<{phone:string}>():null;
 return {defaultPhoneCountry:inferPhoneCountry(firstContact?.phone??'')??'SA' as const,actorId:a.id,directorId:director?.person_id??null,isDirector:director?.person_id===a.id,isDeputy:a.role==='supervisor'&&JSON.parse(a.permissions).includes('deputyOwner'),substitutes,role:a.role,name:a.full_name,permissions:JSON.parse(a.permissions) as string[],circles,people:people.map(p=>({...p,username:permit(a,'accounts')?p.username:''}))};
});
export const getAttendance=createServerFn({method:'POST'}).validator(z.object({circle:id,day})).handler(async({data:x})=>{
 const a=await actor();if(!await mayRecord(a,x.circle,x.day))throw Error('Unauthorized');
 await evaluateDismissals();
 return alphabeticalDescending((await database().prepare("SELECT r.id,r.full_name,t.state,(SELECT m.label FROM mishkat_milestones m WHERE m.student_id=r.id AND m.starts<=tdate.day AND (m.ends IS NULL OR m.ends>tdate.day) ORDER BY m.starts DESC LIMIT 1) milestone,COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='memorization' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),w.memorization_pages*15,30) memorization_lines,COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='review' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),rw.pages*15,30) review_lines FROM mishkat_roster r CROSS JOIN (SELECT ? day) tdate LEFT JOIN mishkat_workload w ON w.student_id=r.id LEFT JOIN mishkat_review_workload rw ON rw.student_id=r.id LEFT JOIN mishkat_attendance t ON t.student_id=r.id AND t.circle_id=r.circle_id AND t.day=tdate.day WHERE r.role='student' AND r.circle_id=? AND r.id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1) ORDER BY r.created DESC,r.id DESC").bind(x.day,x.circle).all<{id:string;full_name:string;state:string|null;milestone:string|null;memorization_lines:number|null;review_lines:number|null}>()).results);
});
export const putAttendance=createServerFn({method:'POST'}).validator(z.object({circle:id,day,rows:z.array(z.object({student:id,state,markedAt:z.number().int().positive().optional()})).max(300)})).handler(async({data:x})=>{
 const a=await actor();if(!await mayRecord(a,x.circle,x.day))throw Error('Unauthorized');const d=database();
 if(new Set(x.rows.map(r=>r.student)).size!==x.rows.length)throw Error('Duplicate student');
 const roster=(await d.prepare("SELECT id FROM mishkat_roster WHERE role='student' AND circle_id=? AND id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1)").bind(x.circle).all<{id:string}>()).results;
 const ids=new Set(roster.map(r=>r.id));if(!ids.size||x.rows.length!==ids.size||x.rows.some(r=>!ids.has(r.student)))throw Error('Complete roster required');
 const savedAt=Date.now(),history=await auditStatements(a.id,'putAttendance',x.circle,{detail:'يوم الحضور: '+x.day+' · عدد الطلاب: '+x.rows.length});
 await operationBatch(a,'putAttendance',x.circle,[{kind:'attendance',keys:[x.circle,x.day]},{kind:'attendanceMark',keys:[x.circle,x.day]},{kind:'attendanceDay',keys:[x.circle,x.day]},{kind:'attendanceSaved',keys:[x.circle,x.day]}],[d.prepare('DELETE FROM mishkat_session_closure WHERE circle_id=? AND day=?').bind(x.circle,x.day),...x.rows.map(r=>d.prepare('INSERT INTO mishkat_attendance_mark_time SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM mishkat_attendance old WHERE old.circle_id=? AND old.student_id=? AND old.day=? AND old.state=?) OR EXISTS (SELECT 1 FROM mishkat_attendance_mark_time old WHERE old.circle_id=? AND old.student_id=? AND old.day=?) ON CONFLICT(circle_id,student_id,day) DO UPDATE SET state=excluded.state,marked_at=CASE WHEN mishkat_attendance_mark_time.state=excluded.state THEN mishkat_attendance_mark_time.marked_at ELSE excluded.marked_at END').bind(x.circle,r.student,x.day,r.state,r.markedAt&&r.markedAt<=savedAt&&savedAt-r.markedAt<86400000&&x.day===saudiToday()&&new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(r.markedAt))===x.day?r.markedAt:savedAt,x.circle,r.student,x.day,r.state,x.circle,r.student,x.day)),...x.rows.map(r=>d.prepare('INSERT INTO mishkat_attendance VALUES(?,?,?,?) ON CONFLICT(circle_id,student_id,day) DO UPDATE SET state=excluded.state').bind(x.circle,r.student,x.day,r.state)),d.prepare('INSERT INTO mishkat_attendance_days VALUES(?,?,?) ON CONFLICT(circle_id,day) DO UPDATE SET saved_at=excluded.saved_at').bind(x.circle,x.day,savedAt),d.prepare('INSERT INTO mishkat_attendance_saved_by VALUES(?,?,?,?,?) ON CONFLICT(circle_id,day) DO UPDATE SET actor_id=excluded.actor_id,actor_name=excluded.actor_name,actor_role=excluded.actor_role').bind(x.circle,x.day,a.id,a.role==='owner'?'المالك':a.full_name,a.role==='supervisor'&&JSON.parse(a.permissions).includes('deputyOwner')?'deputyOwner':a.role),...history]);await evaluateDismissals();return true;
});
export const createClass=createServerFn({method:'POST'}).validator(z.object({name:z.string().trim().min(1).max(100),teacher:id.nullable()})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'classes'))throw Error('Unauthorized');
 if(x.teacher&&!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='teacher'").bind(x.teacher).first())throw Error('Invalid teacher');
 const conflict=async()=>!!x.teacher&&!!await d.prepare('SELECT id FROM mishkat_classes WHERE teacher_id=? LIMIT 1').bind(x.teacher).first();
 if(await conflict())return {ok:false as const};
 const classId=crypto.randomUUID();try{await operationBatch(a,'createClass',classId,[{kind:'circle',keys:[classId]}],[d.prepare('INSERT INTO mishkat_classes VALUES(?,CASE WHEN EXISTS (SELECT 1 FROM mishkat_classes WHERE teacher_id=?) THEN NULL ELSE ? END,?,?)').bind(classId,x.teacher,x.name,x.teacher,Date.now()),...await auditStatements(a.id,'createClass',classId,{targetName:x.name,targetRole:'circle'})]);}catch(e){if(await conflict())return {ok:false as const};throw e;}return true as const;
});
export const enrollStudent=createServerFn({method:'POST'}).validator(z.object({student:id,circle:id,fromCircle:id.nullable()})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'enroll'))throw Error('Unauthorized');if(!await d.prepare('SELECT id FROM mishkat_classes WHERE id=?').bind(x.circle).first())throw Error('Invalid class');
 if(x.fromCircle===x.circle)throw Error('Same circle');
 const fromName=await auditCircleName(x.fromCircle),toName=await auditCircleName(x.circle);
 const [moved]=await operationBatch(a,'enrollStudent',x.student,[{kind:'transfer',keys:[x.student]}],[d.prepare("UPDATE mishkat_roster SET circle_id=? WHERE id=? AND circle_id IS ? AND role='student' AND id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1)").bind(x.circle,x.student,x.fromCircle),d.prepare('DELETE FROM mishkat_session_closure WHERE day=? AND (circle_id=? OR circle_id=?) AND changes()=1').bind(saudiToday(),x.circle,x.fromCircle)]);if(moved.meta.changes!==1)throw Error('Student unavailable or circle changed');await audit(a.id,'enrollStudent',x.student,{detail:'من: '+fromName+' ← إلى: '+toName});return true;
});

export const createPerson=createServerFn({method:'POST'}).validator(z.object({role:z.enum(['supervisor','teacher','student']),username:z.string().trim().transform(normalizeDigits).pipe(z.string().min(1).max(60).regex(/^[a-zA-Z0-9_.-]+$/)),full_name:z.string().trim().min(3).max(120),phone:z.string().trim().max(24),phoneCountry:z.string().optional(),permissions:z.array(perms).max(11),age:z.number().int().min(3).max(100).optional(),birthDate:z.string().length(10).optional(),nationality:z.string().trim().min(2).max(100).optional(),grade:z.string().trim().min(1).max(60).optional(),memorized:z.string().trim().max(120).optional(),memorizationStart:z.string().trim().min(1).max(120).optional(),reviewStart:z.string().trim().min(1).max(120).optional(),memorizationLines:z.number().int().min(1).max(9060).optional(),reviewLines:z.number().int().min(1).max(9060).optional(),memorizationDirection:z.enum(['legacy','ascending','descending']).optional(),reviewDirection:z.enum(['legacy','ascending','descending']).optional(),guardianConsent:z.boolean().optional(),guardianProcessing:z.boolean().optional(),circle:id.optional()})).handler(async({data:x})=>{
 const a=await actor(),d=database();
 if(x.role==='supervisor'?a.role!=='owner':!permit(a,'accounts'))throw Error('Unauthorized');
 const duplicate=async()=>!!(await d.prepare('SELECT id FROM mishkat_roster WHERE username=? UNION ALL SELECT person_id AS id FROM mishkat_person_contacts WHERE identity_number=? LIMIT 1').bind(x.username,x.username).first());
 const identityConflict={ok:false as const,field:'identity' as const,message:'رقم الهوية أو اسم المستخدم مستخدم مسبقًا.'};
 if(isReservedOwnerUsername(x.username)||await duplicate())return identityConflict;
 const student=x.role==='student';
 if(!student&&(x.memorizationDirection!==undefined||x.reviewDirection!==undefined))throw Error('Invalid learning direction role');
 const memorizationLines=x.memorizationLines??30,reviewLines=x.reviewLines??30;
 if((x.memorizationLines!==undefined||x.reviewLines!==undefined)&&!student)throw Error('Invalid workload role');
 if(student&&(memorizationLines!==30||reviewLines!==30)&&!permit(a,'milestones'))throw Error('Unauthorized workload');
 if(x.circle&&(!student||!permit(a,'enroll')))throw Error('Unauthorized circle assignment');
 if(x.circle&&!await d.prepare('SELECT id FROM mishkat_classes WHERE id=?').bind(x.circle).first())throw Error('Invalid class');
 if(student&&!x.guardianProcessing)throw Error('Guardian authorization required');
 const selectedCountry=phoneCountry(x.phoneCountry);
 const normalizedPhone=x.phoneCountry===undefined?contactPhone.parse(x.phone):selectedCountry?normalizeAccountPhone(x.phone,selectedCountry):null;
 if(!normalizedPhone)throw Error('Invalid phone country or number');
 const loginCode=phoneLoginCode(normalizedPhone);
 if(!validLoginCode(x.role,loginCode))throw Error('Invalid login code');
 if(!student&&(x.birthDate!==undefined||x.nationality!==undefined||x.memorizationStart!==undefined||x.reviewStart!==undefined))throw Error('Invalid student details role');
 if(student&&(x.full_name.split(/\s+/).length<3||!x.birthDate||!validStudentBirthDate(x.birthDate)||!x.nationality||!x.grade||!validGrades.includes(x.grade)||!x.memorizationStart||!x.reviewStart))throw Error('Invalid student details');
 const salt=crypto.randomUUID().replaceAll('-',''),memberId=crypto.randomUUID();
 const insert=d.prepare('INSERT INTO mishkat_roster VALUES(?,?,?,?,?,?,?,?,?)').bind(memberId,x.username,x.full_name,x.role,JSON.stringify(x.role==='supervisor'?x.permissions:[]),student?x.circle??null:null,salt,await deriveCode(loginCode,salt),Date.now());
 const contact=d.prepare('INSERT INTO mishkat_person_contacts(person_id,identity_number,phone) VALUES(?,?,?)').bind(memberId,x.username,normalizedPhone);
 const history=await auditStatements(a.id,'createPerson',memberId,{targetName:x.full_name,targetRole:x.role,detail:student?'الحلقة: '+await auditCircleName(x.circle)+' · الحفظ '+memorizationLines+' سطرًا · المراجعة '+reviewLines+' سطرًا':''});
 try{if(student){await ensureSecurity();await d.batch([insert,contact,d.prepare('INSERT INTO mishkat_student_details(student_id,age,grade,memorized,guardian_consent,guardian_last4,birth_date,nationality,memorization_start,review_start) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(memberId,ageFromBirthDate(x.birthDate!)!,x.grade!,x.memorized??'',x.guardianConsent?1:0,loginCode.slice(-4),x.birthDate!,x.nationality!,x.memorizationStart!,x.reviewStart!),d.prepare('INSERT INTO mishkat_learning_directions(student_id,memorization_direction,review_direction) VALUES(?,?,?)').bind(memberId,x.memorizationDirection??'legacy',x.reviewDirection??'legacy'),...lineWorkloadWrites(a,memberId,'memorization',memorizationLines,true),...lineWorkloadWrites(a,memberId,'review',reviewLines,true),guardianStatement(a.id,memberId,'processing',true),guardianStatement(a.id,memberId,'reports',!!x.guardianConsent),...history]);}else if(!student&&x.age)await d.batch([insert,contact,d.prepare('INSERT INTO mishkat_staff_details VALUES(?,?)').bind(memberId,x.age),...history]);else await d.batch([insert,contact,...history]);}catch(error){if(await duplicate())return identityConflict;throw error;}return true as const;
});
export const changePermissions=createServerFn({method:'POST'}).validator(z.object({id,permissions:z.array(perms).max(11)})).handler(async({data:x})=>{
 const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');const d=database();const permissions=[...new Set(x.permissions)];const [result]=await operationBatch(a,'changePermissions',x.id,[{kind:'permissions',keys:[x.id]}],[d.prepare("UPDATE mishkat_roster SET permissions=? WHERE id=? AND role='supervisor'").bind(JSON.stringify(permissions),x.id)]);if(result.meta.changes!==1)throw Error('Unknown supervisor');await audit(a.id,'changePermissions',x.id,{detail:permissions.join(', ')});return true;
});
export const editPerson=createServerFn({method:'POST'}).validator(z.object({id,full_name:z.string().trim().min(3).max(120),username:z.string().trim().transform(normalizeDigits).pipe(z.string().min(1).max(60).regex(/^[a-zA-Z0-9_.-]+$/)),identityNumber:identityNumber.optional(),phone:contactPhone.optional(),code:z.string().max(128).optional(),age:z.number().int().min(3).max(100).optional(),birthDate:z.string().length(10).optional(),nationality:z.string().trim().min(2).max(100).optional(),grade:z.string().trim().max(60).optional(),memorized:z.string().trim().max(120).optional(),memorizationStart:z.string().trim().min(1).max(120).optional(),reviewStart:z.string().trim().min(1).max(120).optional(),memorizationDirection:z.enum(['legacy','ascending','descending']).optional(),reviewDirection:z.enum(['legacy','ascending','descending']).optional(),guardianConsent:z.boolean().optional(),guardianProcessing:z.boolean().optional()})).handler(async({data:x})=>{
 const a=await actor(),d=database();const old=await d.prepare('SELECT username,role FROM mishkat_roster WHERE id=?').bind(x.id).first<{username:string;role:string}>();
 if(!old||(x.username!==old.username&&isReservedOwnerUsername(x.username))||x.username===ownerName||(old.role==='supervisor'?a.role!=='owner':!permit(a,'accounts')))throw Error('Unauthorized');
 if(a.role!=='owner'&&x.username!==old.username)throw Error('Only the owner may change usernames');
 await ensureSecurity();
 const previous=await d.prepare('SELECT identity_number,phone FROM mishkat_person_contacts WHERE person_id=?').bind(x.id).first<{identity_number:string|null;phone:string|null}>();
 const identityChanged=x.identityNumber!==undefined&&x.identityNumber!==previous?.identity_number;
 if(identityChanged&&a.role!=='owner')throw Error('Only the owner may change identity numbers');
 const nextUsername=identityChanged?x.identityNumber!:x.username;
 if(nextUsername===ownerName||(nextUsername!==old.username&&isReservedOwnerUsername(nextUsername)))throw Error('Reserved username');
 const student=old.role==='student',phoneChanged=x.phone!==undefined&&x.phone!==previous?.phone;
 if(student&&phoneChanged&&x.code&&normalizeDigits(x.code)!==phoneLoginCode(x.phone!))throw Error('Changing student phone sets the code to that phone');
 const c=student?(phoneChanged?phoneLoginCode(x.phone!):normalizeDigits(x.code||'')):x.code||'';
 if(c&&a.role!=='owner'&&!(a.role==='supervisor'&&student&&permit(a,'accounts')))throw Error('Only the owner may reset staff credentials');
 if(student&&x.full_name.split(/\s+/).length<3)throw Error('Invalid student details');
 if(!student&&(x.birthDate!==undefined||x.nationality!==undefined||x.memorizationStart!==undefined||x.reviewStart!==undefined))throw Error('Invalid student details role');
 const priorStudent=student?await d.prepare('SELECT age,birth_date,memorized FROM mishkat_student_details WHERE student_id=?').bind(x.id).first<{age:number;birth_date:string|null;memorized:string}>():null;
 if(x.birthDate!==undefined&&!validStudentBirthDate(x.birthDate))throw Error('Invalid birth date');
 const nextBirthDate=x.birthDate??priorStudent?.birth_date??null;
 const nextAge=nextBirthDate?ageFromBirthDate(nextBirthDate):x.age??priorStudent?.age??null;
 if(student&&(nextAge===null||!x.grade||!validGrades.includes(x.grade)))throw Error('Invalid student details');
 if(c&&!validLoginCode(old.role,c))throw Error('Invalid code');
 const statements=[a.role==='owner'?d.prepare('UPDATE mishkat_roster SET full_name=?,username=? WHERE id=?') .bind(x.full_name,nextUsername,x.id):d.prepare('UPDATE mishkat_roster SET full_name=? WHERE id=?').bind(x.full_name,x.id)];
 if(c){const salt=crypto.randomUUID().replaceAll('-','');statements.push(d.prepare('UPDATE mishkat_roster SET salt=?,verifier=? WHERE id=?').bind(salt,await deriveCode(c,salt),x.id));}
 if(identityChanged||phoneChanged)statements.push(d.prepare('INSERT INTO mishkat_person_contacts(person_id,identity_number,phone) VALUES(?,?,?) ON CONFLICT(person_id) DO UPDATE SET identity_number=COALESCE(excluded.identity_number,mishkat_person_contacts.identity_number),phone=COALESCE(excluded.phone,mishkat_person_contacts.phone)').bind(x.id,identityChanged?x.identityNumber!:null,phoneChanged?x.phone!:null));
 if(c||nextUsername!==old.username)statements.push(d.prepare('DELETE FROM mishkat_sessions WHERE username=?').bind(old.username));
 if(nextUsername!==old.username)statements.push(d.prepare('UPDATE mishkat_preferences SET username=? WHERE username=?').bind(nextUsername,old.username),d.prepare('UPDATE mishkat_progress SET username=? WHERE username=?').bind(nextUsername,old.username));
 if(student)statements.push(d.prepare('INSERT INTO mishkat_student_details(student_id,age,grade,memorized,guardian_consent,guardian_last4,birth_date,nationality,memorization_start,review_start) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(student_id) DO UPDATE SET age=excluded.age,grade=excluded.grade,memorized=excluded.memorized,guardian_consent=excluded.guardian_consent,guardian_last4=COALESCE(excluded.guardian_last4,mishkat_student_details.guardian_last4),birth_date=COALESCE(excluded.birth_date,mishkat_student_details.birth_date),nationality=COALESCE(excluded.nationality,mishkat_student_details.nationality),memorization_start=COALESCE(excluded.memorization_start,mishkat_student_details.memorization_start),review_start=COALESCE(excluded.review_start,mishkat_student_details.review_start)').bind(x.id,nextAge!,x.grade!,x.memorized??priorStudent?.memorized??'',x.guardianConsent?1:0,phoneChanged?x.phone!.slice(-4):null,nextBirthDate,x.nationality??null,x.memorizationStart??null,x.reviewStart??null));
 else if(x.age)statements.push(d.prepare('INSERT INTO mishkat_staff_details VALUES(?,?) ON CONFLICT(person_id) DO UPDATE SET age=excluded.age').bind(x.id,x.age));
 if(!student&&(x.memorizationDirection!==undefined||x.reviewDirection!==undefined))throw Error('Invalid learning direction role');
 const directionChanged=student&&(x.memorizationDirection!==undefined||x.reviewDirection!==undefined);
 if(directionChanged)statements.push(d.prepare("INSERT INTO mishkat_learning_directions(student_id,memorization_direction,review_direction) VALUES(?,COALESCE(?,'legacy'),COALESCE(?,'legacy')) ON CONFLICT(student_id) DO UPDATE SET memorization_direction=COALESCE(?,memorization_direction),review_direction=COALESCE(?,review_direction)").bind(x.id,x.memorizationDirection??null,x.reviewDirection??null,x.memorizationDirection??null,x.reviewDirection??null));
 if(student){await ensureSecurity();if(x.guardianConsent!==undefined)statements.push(guardianStatement(a.id,x.id,'reports',x.guardianConsent));if(x.guardianProcessing!==undefined)statements.push(guardianStatement(a.id,x.id,'processing',x.guardianProcessing));}
 await operationBatch(a,'editPerson',x.id,[{kind:'personName',keys:[x.id]},...(student?[{kind:'learning' as const,keys:[x.id]},...(x.birthDate!==undefined?[{kind:'studentBirthDate' as const,keys:[x.id]}]:[]),...(x.nationality!==undefined?[{kind:'studentNationality' as const,keys:[x.id]}]:[]),...(x.memorizationStart!==undefined?[{kind:'studentMemorizationStart' as const,keys:[x.id]}]:[]),...(x.reviewStart!==undefined?[{kind:'studentReviewStart' as const,keys:[x.id]}]:[]),...(directionChanged?[{kind:'learningDirection' as const,keys:[x.id]}]:[])]:[{kind:'staffDetails' as const,keys:[x.id]}])],[...statements,...await auditStatements(a.id,'editPerson',x.id,{targetName:x.full_name,targetRole:old.role,detail:[nextUsername!==old.username?'تغيير اسم المستخدم':'',identityChanged?'تعديل رقم الوثيقة':'',phoneChanged?'تعديل رقم الجوال':'',c?'تغيير رمز الدخول':''].filter(Boolean).join(' · ')})]);return true;
});
export const editClass=createServerFn({method:'POST'}).validator(z.object({id,name:z.string().trim().min(1).max(100),teacher:id.nullable()})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'classes'))throw Error('Unauthorized');
 if(x.teacher&&!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='teacher'").bind(x.teacher).first())throw Error('Invalid teacher');
 const conflict=async()=>!!x.teacher&&!!await d.prepare('SELECT id FROM mishkat_classes WHERE teacher_id=? AND id<>? AND NOT EXISTS (SELECT 1 FROM mishkat_classes WHERE id=? AND teacher_id=?) LIMIT 1').bind(x.teacher,x.id,x.id,x.teacher).first();
 if(await conflict())return {ok:false as const};
 try{await operationBatch(a,'editClass',x.id,[{kind:'circle',keys:[x.id]}],[d.prepare('UPDATE mishkat_classes SET name=CASE WHEN ? IS NOT teacher_id AND EXISTS (SELECT 1 FROM mishkat_classes WHERE teacher_id=? AND id<>?) THEN NULL ELSE ? END,teacher_id=? WHERE id=?').bind(x.teacher,x.teacher,x.id,x.name,x.teacher,x.id),...await auditStatements(a.id,'editClass',x.id)]);}catch(e){if(await conflict())return {ok:false as const};throw e;}return true as const;
});

export const personDetails=createServerFn({method:'POST'}).validator(z.object({id})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'accounts'))throw Error('Unauthorized');
 const p=await d.prepare('SELECT id,role,full_name,username,circle_id,created FROM mishkat_roster WHERE id=?').bind(x.id).first<{id:string;role:string;full_name:string;username:string;circle_id:string|null;created:number}>();
 if(!p||(p.role==='supervisor'&&a.role!=='owner'))throw Error('Unauthorized');
 await ensureSecurity();
 const directions=p.role==='student'?await d.prepare('SELECT memorization_direction,review_direction FROM mishkat_learning_directions WHERE student_id=?').bind(x.id).first<{memorization_direction:string;review_direction:string}>():null;
 const info=p.role==='student'?await d.prepare('SELECT age,grade,memorized,guardian_consent,guardian_last4,birth_date,nationality,memorization_start,review_start FROM mishkat_student_details WHERE student_id=?').bind(x.id).first<{age:number;grade:string;memorized:string;guardian_consent:number;guardian_last4:string|null;birth_date:string|null;nationality:string|null;memorization_start:string|null;review_start:string|null}>():null;
 const staff=p.role!=='student'?await d.prepare('SELECT age FROM mishkat_staff_details WHERE person_id=?').bind(x.id).first<{age:number}>():null;
 await ensureSecurity();const contact=await d.prepare('SELECT identity_number,phone FROM mishkat_person_contacts WHERE person_id=?').bind(x.id).first<{identity_number:string|null;phone:string|null}>();
 const credentialChange=a.role==='owner'?await d.prepare("SELECT MAX(l.recorded_at) AS changed FROM mishkat_admin_audit l LEFT JOIN mishkat_audit_details v ON v.audit_id=l.id WHERE l.target_id=? AND (l.action='changeOwnCredentials' OR (l.action='editPerson' AND instr(COALESCE(v.detail,''),'تغيير رمز الدخول')>0))").bind(x.id).first<{changed:number|null}>():null;
 return {...p,memorizationDirection:directions?.memorization_direction??'legacy',reviewDirection:directions?.review_direction??'legacy',lastCredentialChange:credentialChange?.changed??null,identityNumber:contact?.identity_number??null,phone:contact?.phone??null,birthDate:info?.birth_date??'',nationality:info?.nationality??'',memorizationStart:info?.memorization_start??'',reviewStart:info?.review_start??'',age:(info?.birth_date?ageFromBirthDate(info.birth_date):info?.age)??staff?.age??null,grade:info?.grade??'',memorized:info?.memorized??'',guardianConsent:!!info?.guardian_consent,guardianLast4:info?.guardian_last4??null};
});
export const setSubstitute=createServerFn({method:'POST'}).validator(z.object({circle:id,teacher:id})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'classes'))throw Error('Unauthorized');
 if(!await d.prepare('SELECT id FROM mishkat_classes WHERE id=?').bind(x.circle).first()||!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='teacher'").bind(x.teacher).first())throw Error('Invalid assignment');
 const assignmentDay=saudiToday();
 await operationBatch(a,'setSubstitute',x.circle,[{kind:'substitute',keys:[x.circle,x.teacher]}],[d.prepare('INSERT INTO mishkat_substitutes VALUES(?,?,?,?) ON CONFLICT(circle_id,teacher_id) DO UPDATE SET starts=excluded.starts,ends=excluded.ends').bind(x.circle,x.teacher,assignmentDay,assignmentDay),...await auditStatements(a.id,'setSubstitute',x.circle)]);return true;
});
export const removeSubstitute=createServerFn({method:'POST'}).validator(z.object({circle:id,teacher:id})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'classes'))throw Error('Unauthorized');await operationBatch(a,'removeSubstitute',x.circle,[{kind:'substitute',keys:[x.circle,x.teacher]}],[database().prepare('DELETE FROM mishkat_substitutes WHERE circle_id=? AND teacher_id=?').bind(x.circle,x.teacher),...await auditStatements(a.id,'removeSubstitute',x.circle)]);return true;
});
const verse=z.object({surah:z.number().int().min(1).max(114),ayah:z.number().int().min(1).max(286)});
const recKind=z.enum(['memorization','review']);
export const listRecitations=createServerFn({method:'POST'}).validator(z.object({circle:id,day})).handler(async({data:x})=>{
 const a=await actor();if(!await mayRecord(a,x.circle,x.day))throw Error('Unauthorized');
 return (await database().prepare('SELECT t.student_id,t.kind,t.from_surah,t.from_ayah,t.to_surah,t.to_ayah,m.lines,m.pages,m.grade FROM mishkat_recitations t LEFT JOIN mishkat_recitation_assessment m ON m.circle_id=t.circle_id AND m.student_id=t.student_id AND m.day=t.day AND m.kind=t.kind JOIN mishkat_roster r ON r.id=t.student_id AND r.circle_id=t.circle_id WHERE t.circle_id=? AND t.day=?').bind(x.circle,x.day).all<{student_id:string;kind:'memorization'|'review';from_surah:number|null;from_ayah:number|null;to_surah:number|null;to_ayah:number|null;lines:number|null;pages:number|null;grade:string|null}>()).results.map(measuredEntry);
});

export const listPreviousRecitations=createServerFn({method:'POST'}).validator(z.object({circle:id,day})).handler(async({data:x})=>{
 const a=await actor();if(!await mayRecord(a,x.circle,x.day))throw Error('Unauthorized');
 const sql="SELECT student_id,kind,day,from_surah,from_ayah,to_surah,to_ayah,lines,pages,grade FROM (SELECT t.student_id,t.kind,t.day,t.from_surah,t.from_ayah,t.to_surah,t.to_ayah,m.lines,m.pages,m.grade,ROW_NUMBER() OVER(PARTITION BY t.student_id,t.kind ORDER BY t.day DESC,t.rowid DESC) rn FROM mishkat_recitations t JOIN mishkat_roster r ON r.id=t.student_id AND r.circle_id=t.circle_id AND r.role='student' LEFT JOIN mishkat_recitation_assessment m ON m.circle_id=t.circle_id AND m.student_id=t.student_id AND m.day=t.day AND m.kind=t.kind WHERE t.circle_id=? AND t.day<? AND t.from_surah IS NOT NULL AND t.from_ayah IS NOT NULL AND t.to_surah IS NOT NULL AND t.to_ayah IS NOT NULL AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1)) WHERE rn=1";
 return (await database().prepare(sql).bind(x.circle,x.day).all<{student_id:string;kind:'memorization'|'review';day:string;from_surah:number;from_ayah:number;to_surah:number;to_ayah:number;lines:number|null;pages:number|null;grade:string|null}>()).results.map(measuredEntry);
});

export const saveRecitation=createServerFn({method:'POST'}).validator(z.object({circle:id,day,student:id,kind:recKind,range:z.object({from:verse,to:verse}).nullable(),assessment:z.object({grade:z.enum(['ممتاز','جيد جدًا','جيد','ضعيف'])}).nullable()}).refine(x=>!!x.range===!!x.assessment)).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!await mayRecord(a,x.circle,x.day))throw Error('Unauthorized');
 if(!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND circle_id=? AND role='student' AND id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1)").bind(x.student,x.circle).first())throw Error('Invalid student');
 const milestone=await d.prepare('SELECT label FROM mishkat_milestones WHERE student_id=? AND starts<=? AND (ends IS NULL OR ends>?) ORDER BY starts DESC LIMIT 1').bind(x.student,x.day,x.day).first<{label:string}>();
 if(x.kind==='memorization'&&milestone)throw Error('Review-only milestone');
 const mr=milestoneFor(milestone?.label);
 if(mr&&x.range&&[x.range.from,x.range.to].some(v=>v.surah<mr.end||v.surah>mr.start))throw Error('Verse outside milestone');
 if(x.range&&[x.range.from,x.range.to].some(v=>v.ayah>surahs[v.surah-1].count))throw Error('Invalid verse');
 const r=x.range,m=r&&x.assessment?{...measureRecitation(r),grade:x.assessment.grade}:null;const history=await auditStatements(a.id,'saveRecitation',x.student,{detail:(x.kind==='memorization'?'الحفظ':'المراجعة')+' · يوم التسميع: '+x.day+(m?' · '+m.lines+' سطر · '+m.pages+' صفحة · '+m.grade:' · لم يسمع')});await operationBatch(a,'saveRecitation',x.student,[{kind:'recitation',keys:[x.circle,x.student,x.day,x.kind]},{kind:'recAssessment',keys:[x.circle,x.student,x.day,x.kind]}],[d.prepare('DELETE FROM mishkat_session_closure WHERE circle_id=? AND day=?').bind(x.circle,x.day),d.prepare('INSERT INTO mishkat_recitations VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(circle_id,student_id,day,kind) DO UPDATE SET from_surah=excluded.from_surah,from_ayah=excluded.from_ayah,to_surah=excluded.to_surah,to_ayah=excluded.to_ayah,recorded_by=excluded.recorded_by').bind(x.circle,x.student,x.day,x.kind,r?.from.surah??null,r?.from.ayah??null,r?.to.surah??null,r?.to.ayah??null,a.id),m?d.prepare('INSERT INTO mishkat_recitation_assessment VALUES(?,?,?,?,?,?,?) ON CONFLICT(circle_id,student_id,day,kind) DO UPDATE SET lines=excluded.lines,pages=excluded.pages,grade=excluded.grade').bind(x.circle,x.student,x.day,x.kind,m.lines,m.pages,m.grade):d.prepare('DELETE FROM mishkat_recitation_assessment WHERE circle_id=? AND student_id=? AND day=? AND kind=?').bind(x.circle,x.student,x.day,x.kind),...history]);return {lines:m?.lines??null,pages:m?.pages??null};
});

export const deletePerson=createServerFn({method:'POST'}).validator(z.object({id,creationAudit:id.optional()})).handler(async({data:x})=>{
 const a=await actor(),d=database();const p=await d.prepare('SELECT role,username FROM mishkat_roster WHERE id=? AND id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1)').bind(x.id).first<{role:string;username:string}>();
 if(!p||x.id===a.id||p.username===ownerName||(x.creationAudit&&a.role!=='owner')||(p.role==='supervisor'?a.role!=='owner':!permit(a,'accounts')))throw Error('Unauthorized');
 await ensureSecurity();await purgeExpiredTrash();
 const history=await auditStatements(a.id,'deletePerson',x.id,{detail:x.creationAudit?'التراجع عن إنشاء الحساب؛ محفوظ في سلة المحذوفات':''});
 await d.batch([
 ...snapshotDeletion('account',x.id,p.username,a.id,x.creationAudit),...history,
 d.prepare('DELETE FROM mishkat_sessions WHERE username=?').bind(p.username),
 d.prepare('DELETE FROM mishkat_preferences WHERE username=?').bind(p.username),
 d.prepare('DELETE FROM mishkat_progress WHERE username=?').bind(p.username),
 d.prepare('DELETE FROM mishkat_director WHERE person_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_person_contacts WHERE person_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_student_message_pause WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_learning_directions WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_student_details WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_exam_notice_drafts WHERE exam_id IN (SELECT id FROM mishkat_milestone_exams WHERE student_id=?)').bind(x.id),d.prepare('DELETE FROM mishkat_exam_results WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_milestone_exams WHERE student_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_staff_details WHERE person_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_next_plans WHERE student_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_report_api_attempts WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_student_archive WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_notification_reads WHERE person_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_daily_report_history WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_daily_report_delivery WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_attendance_mark_time WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_workload_changes WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_review_workload WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_attendance WHERE student_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_recitation_assessment WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_recitations WHERE student_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_substitutes WHERE teacher_id=?').bind(x.id),
 d.prepare('UPDATE mishkat_classes SET teacher_id=NULL WHERE teacher_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_blacklist WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_dismissal_log WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_milestones WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_workload WHERE student_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_roster WHERE id=?').bind(x.id)]);return true;
});
export const deleteClass=createServerFn({method:'POST'}).validator(z.object({id})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'classes'))throw Error('Unauthorized');
 await ensureSecurity();await purgeExpiredTrash();
 const history=await auditStatements(a.id,'deleteClass',x.id);
 await d.batch([...snapshotDeletion('circle',x.id,'',a.id),...history,d.prepare('UPDATE mishkat_roster SET circle_id=NULL WHERE circle_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_substitutes WHERE circle_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_recitation_assessment WHERE circle_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_recitations WHERE circle_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_report_api_attempts WHERE circle_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_session_closure WHERE circle_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_daily_report_history WHERE circle_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_daily_report_delivery WHERE circle_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_attendance_mark_time WHERE circle_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_attendance WHERE circle_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_attendance_days WHERE circle_id=?').bind(x.id),d.prepare('DELETE FROM mishkat_attendance_saved_by WHERE circle_id=?').bind(x.id),
 d.prepare('DELETE FROM mishkat_classes WHERE id=?').bind(x.id)]);return true;
});
