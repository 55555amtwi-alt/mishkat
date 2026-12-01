import {schema,scopeSql} from './complex-schema';
import {globalDatabase,scopedDatabase} from './complex-scope.server';
import {saudiToday} from './school';
import {policyVersion} from './security-policy';

export async function ensureDemoSchema(){
 const db=globalDatabase();
 await db.batch(schema.map(sql=>db.prepare(scopeSql(sql,'demo'))));
}
function dayOffset(base:string,offset:number){
 const [y,m,d]=base.split('-').map(Number);
 return new Date(Date.UTC(y,m-1,d+offset)).toISOString().slice(0,10);
}
function ageAt(date:string){
 const [y,m,d]=date.split('-').map(Number),now=new Date(),n=now.getUTCFullYear()-y;
 return n-(now.getUTCMonth()+1<m||now.getUTCMonth()+1===m&&now.getUTCDate()<d?1:0);
}
async function batch(db:ReturnType<typeof scopedDatabase>,items:Parameters<ReturnType<typeof db.prepare>['bind']> extends never?never:unknown[]){}
export async function seedDemoData(){
 const d=scopedDatabase('demo');
 if(await d.prepare('SELECT id FROM mishkat_roster LIMIT 1').first())return;
 const today=saudiToday(),now=Date.now();
 const supervisors=[
  {id:'demo-supervisor-01',username:'demo-supervisor',full_name:'فهد عبدالله القحطاني'},
  {id:'demo-supervisor-02',username:'demo-supervisor-02',full_name:'سارة محمد الشهري'}
 ];
 const teachers=[
  {id:'demo-teacher-01',username:'demo-teacher',full_name:'الشيخ أحمد عبدالله'},
  {id:'demo-teacher-02',username:'demo-teacher-02',full_name:'الشيخ محمد سعيد'},
  {id:'demo-teacher-03',username:'demo-teacher-03',full_name:'الشيخ عبدالعزيز علي'},
  {id:'demo-teacher-04',username:'demo-teacher-04',full_name:'الشيخ إبراهيم حسن'}
 ];
 const circles=[
  {id:'demo-circle-01',name:'حلقة الفجر التجريبية',teacher:teachers[0].id},
  {id:'demo-circle-02',name:'حلقة النور التجريبية',teacher:teachers[1].id},
  {id:'demo-circle-03',name:'حلقة الهدى التجريبية',teacher:teachers[2].id},
  {id:'demo-circle-04',name:'حلقة الإتقان التجريبية',teacher:teachers[3].id}
 ];
 const firstNames=['عبدالله','يوسف','إبراهيم','عمر','أنس','معاذ','سلمان','زيد','خالد','محمد','بلال','يحيى','سعد','فارس','راكان','تركي','زياد','نايف','مازن','حمزة','بدر','وليد','علي','حسن','فهد','ريان','عبدالرحمن','طارق','صالح','نواف','مشعل','أيمن','جابر','عادل','باسل','سامي'];
 const familyNames=['العسيري','القحطاني','الشهري','الغامدي','الزهراني','الحربي','العمري','القرني','المالكي','السلمي','الجهني','البلوي'];
 const grades=['سادس ابتدائي','أول متوسط','ثاني متوسط','ثالث متوسط','أول ثانوي'];
 const nationalities=['سعودي','يمني','مصري','سوداني','سوري','أردني'];
 const students=firstNames.map((name,i)=>{
  const id='demo-student-'+String(i+1).padStart(2,'0'),username=i===0?'demo-student':id;
  const circle=circles[i%circles.length].id,birthDate=new Date(Date.UTC(2010+i%7,i%12,3+(i*3)%24)).toISOString().slice(0,10);
  return {id,username,full_name:name+' '+familyNames[i%familyNames.length]+' '+familyNames[(i+3)%familyNames.length],circle,birthDate,nationality:nationalities[i%nationalities.length],grade:grades[i%grades.length],memStart:'سورة '+(i%2?'البقرة':'الفاتحة')+'، الآية '+(1+i%5),reviewStart:'سورة '+(i%3?'الناس':'الإخلاص')+'، الآية 1',phone:'0500001'+String(100+i).slice(-3),identity:String(1000000001+i),guardianConsent:i%7!==0};
 });
 const people=[
  ...supervisors.map(x=>({...x,role:'supervisor' as const,circle:null,permissions:'[]'})),
  ...teachers.map(x=>({...x,role:'teacher' as const,circle:circles.find(c=>c.teacher===x.id)!.id,permissions:'[]'})),
  ...students.map(x=>({...x,role:'student' as const,permissions:'[]'}))
 ];
 const statements=[];
 for(const c of circles)statements.push(d.prepare('INSERT INTO mishkat_classes(id,name,teacher_id,created) VALUES(?,?,?,?)').bind(c.id,c.name,c.teacher,now-90*86400000));
 for(const p of people)statements.push(d.prepare('INSERT INTO mishkat_roster(id,username,full_name,role,permissions,circle_id,salt,verifier,created) VALUES(?,?,?,?,?,?,?,?,?)').bind(p.id,p.username,p.full_name,p.role,p.permissions,p.circle,'demo-only-salt','demo-only-verifier',now-(people.indexOf(p)+1)*3600000));
 for(const p of people){
  statements.push(d.prepare('INSERT INTO mishkat_preferences(username,theme) VALUES(?,?)').bind(p.username,'light'));
  statements.push(d.prepare('INSERT OR IGNORE INTO mishkat_policy_acceptance(person_id,version,accepted_at) VALUES(?,?,?)').bind(p.id,policyVersion,now-30*86400000));
  statements.push(d.prepare('INSERT INTO mishkat_person_contacts(person_id,identity_number,phone) VALUES(?,?,?)').bind(p.id,p.role==='student'?students.find(s=>s.id===p.id)!.identity:'2000000'+people.indexOf(p),p.role==='student'?students.find(s=>s.id===p.id)!.phone:'0500002'+String(people.indexOf(p)).padStart(3,'0')));
  if(p.role!=='student')statements.push(d.prepare('INSERT INTO mishkat_staff_details(person_id,age) VALUES(?,?)').bind(p.id,p.role==='teacher'?28:35));
 }
 for(const s of students){
  const age=ageAt(s.birthDate);
  statements.push(d.prepare('INSERT INTO mishkat_student_details(student_id,age,grade,memorized,guardian_consent,guardian_last4) VALUES(?,?,?,?,?,?)').bind(s.id,age,s.grade,s.memStart,s.guardianConsent?1:0,s.phone.slice(-4)));
  statements.push(d.prepare('INSERT INTO mishkat_student_profile_v2(student_id,birth_date,nationality,memorization_start,review_start) VALUES(?,?,?,?,?)').bind(s.id,s.birthDate,s.nationality,s.memStart,s.reviewStart));
  statements.push(d.prepare('INSERT INTO mishkat_guardian_consent_log(id,student_id,recorded_by,consent_kind,granted,version,recorded_at) VALUES(?,?,?,?,?,?,?)').bind('demo-consent-p-'+s.id,s.id,supervisors[0].id,'processing',1,policyVersion,now-25*86400000));
  statements.push(d.prepare('INSERT INTO mishkat_guardian_consent_log(id,student_id,recorded_by,consent_kind,granted,version,recorded_at) VALUES(?,?,?,?,?,?,?)').bind('demo-consent-r-'+s.id,s.id,supervisors[0].id,'reports',s.guardianConsent?1:0,policyVersion,now-25*86400000));
  statements.push(d.prepare('INSERT INTO mishkat_workload(student_id,memorization_pages,updated) VALUES(?,?,?)').bind(s.id,1+s.id.length%3,now-86400000));
  statements.push(d.prepare('INSERT INTO mishkat_review_workload(student_id,pages) VALUES(?,?)').bind(s.id,2+s.id.length%3));
  statements.push(d.prepare('INSERT INTO mishkat_next_plans(student_id,surah,ayah,updated) VALUES(?,?,?,?)').bind(s.id,2,1+s.id.length%10,now-86400000));
  if(Number(s.id.slice(-2))%5===0)statements.push(d.prepare('INSERT INTO mishkat_milestones(id,student_id,label,starts,ends,created_by) VALUES(?,?,?,?,?,?)').bind('demo-milestone-'+s.id,s.id,'جزء عم',dayOffset(today,-14),null,supervisors[0].id));
 }
 for(const c of circles)for(let n=0;n<14;n++){
  const day=dayOffset(today,-n);
  statements.push(d.prepare('INSERT INTO mishkat_attendance_days(circle_id,day,saved_at) VALUES(?,?,?)').bind(c.id,day,Date.parse(day+'T18:00:00Z')));
  const roster=students.filter(s=>s.circle===c.id);
  for(let j=0;j<roster.length;j++){
   const s=roster[j],state=n===0&&j===2?'غائب':(n+j)%13===0?'متأخر':(n+j)%19===0?'مستأذن':'حاضر';
   statements.push(d.prepare('INSERT INTO mishkat_attendance(circle_id,student_id,day,state) VALUES(?,?,?,?)').bind(c.id,s.id,day,state));
   statements.push(d.prepare('INSERT INTO mishkat_attendance_mark_time(circle_id,student_id,day,state,marked_at) VALUES(?,?,?,?,?)').bind(c.id,s.id,day,state,Date.parse(day+'T07:35:00Z')));
   if(n<7&&state==='حاضر')for(const kind of ['memorization','review']){
    const fromAyah=1+(j%4),toAyah=Math.min(7,fromAyah+2),pages=kind==='memorization'?1+(j%2):1;
    statements.push(d.prepare('INSERT INTO mishkat_recitations(circle_id,student_id,day,kind,from_surah,from_ayah,to_surah,to_ayah,recorded_by) VALUES(?,?,?,?,?,?,?,?,?)').bind(c.id,s.id,day,kind,1,fromAyah,1,toAyah,c.teacher));
    statements.push(d.prepare('INSERT INTO mishkat_recitation_assessment(circle_id,student_id,day,kind,lines,pages,grade) VALUES(?,?,?,?,?,?,?)').bind(c.id,s.id,day,kind,6+j%8,pages,['ممتاز','جيد جدًا','جيد'][j%3]));
   }
  }
 }
 const demoStudent=students[0];
 for(let a=1;a<=22;a++)statements.push(d.prepare('INSERT INTO mishkat_progress(username,surah,ayah,state,changed) VALUES(?,?,?,?,?)').bind(demoStudent.username,1,a,a<=17?'memorized':'review',now-a*60000));
 statements.push(d.prepare('INSERT INTO mishkat_director(id,person_id,appointed_at) VALUES(1,?,?)').bind(supervisors[0].id,now-60*86400000));
 statements.push(d.prepare('INSERT INTO mishkat_complex_settings(id,name) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').bind('مشكاة التجريبية'));
 for(const [i,title,body,audience] of [
  [1,'مرحبًا بك في مشكاة التجريبية','هذه بيانات تدريبية وهمية. يمكنك تجربة الأقسام والعمليات بحرية.','all'],
  [2,'تكليف الحفظ القادم','حفظ خمس آيات من سورة البقرة ومراجعة وجهين.','student'],
  [3,'اجتماع الشيوخ','يرجى الاطلاع على خطة الحلقة للأسبوع القادم.','teacher'],
  [4,'تحديث إداري','تم تحديث جدول الحلقات التجريبية.','supervisor'],
  [5,'تنبيه حلقة الفجر','يرجى الالتزام بموعد الحلقة.','circle']
 ] as const)statements.push(d.prepare('INSERT INTO mishkat_site_notices(id,title,body,audience,circle_id,created_by,created_at) VALUES(?,?,?,?,?,?,?)').bind('demo-notice-'+i,title,body,audience,audience==='circle'?circles[0].id:null,supervisors[0].id,now-i*3600000));
 for(let i=0;i<12;i++){
  const day=dayOffset(today,-i),teacher=teachers[i%teachers.length];
  statements.push(d.prepare('INSERT INTO mishkat_teacher_attendance(teacher_id,teacher_name,day,state,recorded_at,actor_id,actor_name) VALUES(?,?,?,?,?,?,?)').bind(teacher.id,teacher.full_name,day,i%9===0?'غائب':i%7===0?'مستأذن':'حاضر',Date.parse(day+'T06:45:00Z'),supervisors[0].id,supervisors[0].full_name));
 }
 for(let i=0;i<8;i++){
  const s=students[i],examId='demo-exam-'+i,day=dayOffset(today,-(i%5+1));
  statements.push(d.prepare('INSERT INTO mishkat_milestone_exams(id,student_id,number,exam_day,created_at,created_by,sent_at,sent_by,cancelled_at) VALUES(?,?,?,?,?,?,?,?,NULL)').bind(examId,s.id,1,day,Date.parse(day+'T08:00:00Z'),supervisors[0].id,Date.parse(day+'T08:10:00Z'),supervisors[0].id));
  statements.push(d.prepare('INSERT INTO mishkat_exam_results(exam_id,student_id,circle_id,result_day,result,recorded_by,recorded_at) VALUES(?,?,?,?,?,?,?)').bind(examId,s.id,s.circle,day,i%4===0?'failed':'passed',supervisors[0].id,Date.parse(day+'T09:00:00Z')));
 }
 for(let i=0;i<6;i++){
  const s=students[i],day=dayOffset(today,-(i%3+1)),token='demo-report-'+i;
  statements.push(d.prepare('INSERT INTO mishkat_daily_report_history(token,circle_id,student_id,day,body,correction,prepared_by,prepared_at,opened_at,finished_by,finished_at,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(token,s.circle,s.id,day,'تقرير تجريبي للطالب '+s.full_name+' · الحضور: حاضر · الحفظ والمراجعة مرصودان.',0,teachers[0].id,Date.parse(day+'T18:00:00Z'),Date.parse(day+'T18:10:00Z'),teachers[0].id,Date.parse(day+'T18:11:00Z'),'confirmed'));
  statements.push(d.prepare('INSERT INTO mishkat_daily_report_delivery(circle_id,student_id,day,sent_hash,sent_at,sent_by,sent_count,pending_hash,pending_token,pending_at,pending_by) VALUES(?,?,?,?,?,?,?,NULL,NULL,NULL,NULL)').bind(s.circle,s.id,day,'demo-hash-'+i,Date.parse(day+'T18:12:00Z'),teachers[0].id,1));
 }
 for(let i=0;i<8;i++){
  const id='demo-audit-'+i,actor=i%2?teachers[0]:supervisors[0],target=students[i];
  statements.push(d.prepare('INSERT INTO mishkat_admin_audit(id,actor_id,action,target_id,recorded_at) VALUES(?,?,?,?,?)').bind(id,actor.id,i%2?'saveRecitation':'putAttendance',target.id,now-i*7200000));
  statements.push(d.prepare('INSERT INTO mishkat_audit_details(audit_id,actor_name,actor_role,target_name,target_role,detail) VALUES(?,?,?,?,?,?)').bind(id,actor.full_name,actor===teachers[0]?'teacher':'supervisor',target.full_name,'student','سجل توضيحي تجريبي'));
 }
 await d.batch(statements.slice(0,40));
 for(let i=40;i<statements.length;i+=40)await d.batch(statements.slice(i,i+40));
}
