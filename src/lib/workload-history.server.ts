import {database} from './mishkat.server';
import type {Staff} from './attendance.server';
export type WorkloadKind='memorization'|'review';
export function workloadWrites(a:Staff,student:string,kind:WorkloadKind,value:number){
 const d=database(),now=Date.now(),mem=kind==='memorization';
 const previous=mem?'SELECT memorization_pages FROM mishkat_workload WHERE student_id=?':'SELECT pages FROM mishkat_review_workload WHERE student_id=?';
 const updated=mem?'(SELECT updated FROM mishkat_workload WHERE student_id=?)':'NULL';
 const history=d.prepare('INSERT INTO mishkat_workload_changes(id,student_id,kind,before_value,before_updated,after_value,actor_id,actor_role,actor_name,created_at) VALUES(?,?,?,('+previous+'),'+updated+',?,?,?,?,?)').bind(crypto.randomUUID(),student,kind,student,...(mem?[student]:[]),value,a.id,a.role,a.full_name,now);
 return [history,mem?d.prepare('INSERT INTO mishkat_workload VALUES(?,?,?) ON CONFLICT(student_id) DO UPDATE SET memorization_pages=excluded.memorization_pages,updated=excluded.updated').bind(student,value,now):d.prepare('INSERT INTO mishkat_review_workload VALUES(?,?) ON CONFLICT(student_id) DO UPDATE SET pages=excluded.pages').bind(student,value)];
}

 // Line assignments are recorded in the existing append-only recovery journal.
 // Legacy page assignments remain intact and are used only when no line assignment exists.
 export function lineWorkloadWrites(a:Staff,student:string,kind:WorkloadKind,value:number,initial=false){
 const d=database(),now=Date.now();
 const previous="SELECT after_value FROM mishkat_workload_changes WHERE student_id=? AND kind=? AND id LIKE 'lines-%' AND reverted_at IS NULL ORDER BY seq DESC LIMIT 1";
 return [d.prepare('INSERT INTO mishkat_workload_changes(id,student_id,kind,before_value,before_updated,after_value,actor_id,actor_role,actor_name,created_at) VALUES(?,?,?,('+previous+'),NULL,?,?,?,?,?)').bind((initial?'lines-init-':'lines-')+crypto.randomUUID(),student,kind,student,kind,value,a.id,a.role,a.full_name,now)];
 }
 