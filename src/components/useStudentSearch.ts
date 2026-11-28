import {useEffect,useState} from 'react';
import {findStudentIdentity} from '../lib/student-search.functions';
import {normalizeDigits} from '../lib/normalize';
import {searchName} from '../lib/school';
export function useStudentSearch(query:string){const q=normalizeDigits(query.trim());const numeric=/^[12]\d{9}$/.test(q);const [match,setMatch]=useState<{q:string;id:string|null}|null>(null);useEffect(()=>{let alive=true;if(numeric)findStudentIdentity({data:q}).then(id=>{if(alive)setMatch({q,id});}).catch(()=>{if(alive)setMatch({q,id:null});});return()=>{alive=false;};},[q,numeric]);return (p:{id?:string;student_id?:string;full_name:string;username?:string})=>numeric?(match?.q===q&&!!match.id&&(p.student_id??p.id)===match.id):searchName(p.full_name,query)||!!p.username&&searchName(p.username,query);}
