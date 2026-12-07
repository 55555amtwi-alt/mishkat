// Explicit saved 'لم يسمع' records only; missing rows are not failures.
// Owner-directed retirement date: historical exemptions before 2026-12-06 only.
export const missingRecitationSql=`WITH daily AS (
 SELECT t.student_id,t.circle_id,t.day,
 MAX(CASE WHEN t.kind='memorization' AND t.from_surah IS NULL AND t.from_ayah IS NULL AND t.to_surah IS NULL AND t.to_ayah IS NULL AND (t.day>='2026-12-06' OR NOT EXISTS (SELECT 1 FROM mishkat_milestones m WHERE m.student_id=t.student_id AND m.starts<=t.day AND (m.ends IS NULL OR m.ends>t.day))) THEN 1 ELSE 0 END) missing_mem,
 MAX(CASE WHEN t.kind='review' AND t.from_surah IS NULL AND t.from_ayah IS NULL AND t.to_surah IS NULL AND t.to_ayah IS NULL THEN 1 ELSE 0 END) missing_review
 FROM mishkat_recitations t WHERE t.day BETWEEN ? AND ? AND (? IS NULL OR t.circle_id=?) AND t.kind IN ('memorization','review')
 GROUP BY t.student_id,t.circle_id,t.day
 )
 SELECT d.student_id id,r.full_name,d.circle_id,COALESCE(c.name,'حلقة غير متاحة') circle_name,d.day,d.missing_mem,d.missing_review,a.state attendance
 FROM daily d JOIN mishkat_roster r ON r.id=d.student_id AND r.role='student'
 LEFT JOIN mishkat_classes c ON c.id=d.circle_id
 LEFT JOIN mishkat_attendance a ON a.student_id=d.student_id AND a.circle_id=d.circle_id AND a.day=d.day
 WHERE ((?='memorization' AND d.missing_mem=1) OR (?='review' AND d.missing_review=1) OR (?='both' AND d.missing_mem=1 AND d.missing_review=1) OR (?='either' AND (d.missing_mem=1 OR d.missing_review=1)))
 AND (?=0 OR a.state IN ('حاضر','متأخر'))
 ORDER BY d.day DESC,r.full_name,d.student_id,d.circle_id LIMIT 5001`;
export type MissingRecitationRow={id:string;full_name:string;circle_id:string;circle_name:string;day:string;missing_mem:number;missing_review:number;attendance:string|null};
export function missingRecitationArgs(start:string,end:string,circle:string|null,kind:'memorization'|'review'|'both'|'either',presentOnly:boolean){return [start,end,circle,circle,kind,kind,kind,kind,presentOnly?1:0] as const;}
