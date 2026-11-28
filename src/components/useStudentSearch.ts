import {useEffect,useState} from 'react';
import {findStudentIdentity} from '../lib/student-search.functions';
import {normalizeDigits} from '../lib/normalize';
import {searchName} from '../lib/school';
export const personSearchPlaceholder='الاسم أو الهوية / الجواز أو الجوال';
export function useStudentSearch(query:string){
 const q=normalizeDigits(query).replace(/\s+/g,' '),lookup=!!q&&q.length<=80&&/^[a-zA-Z0-9_.+()\s-]+$/.test(q);
 const [match,setMatch]=useState<{q:string;ids:string[]}|null>(null);
 useEffect(()=>{let alive=true;const timer=lookup?setTimeout(()=>{findStudentIdentity({data:q}).then(ids=>{if(alive)setMatch({q,ids});}).catch(()=>{if(alive)setMatch({q,ids:[]});});},180):undefined;return()=>{alive=false;if(timer!==undefined)clearTimeout(timer);};},[q,lookup]);
 return (p:{id?:string;student_id?:string;full_name:string;username?:string})=>searchName(p.full_name,query)||!!p.username&&searchName(p.username,query)||!!(lookup&&match?.q===q&&match.ids.includes(p.student_id??p.id??''));
}
