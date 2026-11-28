import {useEffect,useState} from 'react';
import {findStudentIdentity} from '../lib/student-search.functions';
import {normalizeDigits} from '../lib/normalize';
import {searchName} from '../lib/school';
export function useStudentSearch(query:string){
 const q=normalizeDigits(query.trim()),lookup=/^[a-zA-Z0-9_.-]{1,60}$/.test(q);
 const [match,setMatch]=useState<{q:string;id:string|null}|null>(null);
 useEffect(()=>{let alive=true;const timer=lookup?setTimeout(()=>{findStudentIdentity({data:q}).then(id=>{if(alive)setMatch({q,id});}).catch(()=>{if(alive)setMatch({q,id:null});});},250):undefined;return()=>{alive=false;if(timer!==undefined)clearTimeout(timer);};},[q,lookup]);
 return (p:{id?:string;student_id?:string;full_name:string;username?:string})=>searchName(p.full_name,query)||!!p.username&&searchName(p.username,query)||!!(lookup&&match?.q===q&&match.id&&(p.student_id??p.id)===match.id);
}
