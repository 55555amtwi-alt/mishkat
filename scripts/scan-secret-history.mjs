import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {pathToFileURL} from 'node:url';
// High-confidence formats only. Never emit matches, file contents, or historical diffs.
const patterns=[/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/,/\bgh[pousr]_[A-Za-z0-9]{36,}\b/,/\bgithub_pat_[A-Za-z0-9_]{40,}\b/,/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,/\bsk-(?:proj|svcacct)-[A-Za-z0-9_-]{40,}\b/];
export const matchesSecret=line=>patterns.some(pattern=>pattern.test(line));
export async function scanHistory(cwd=process.cwd()){
 const git=spawn('git',['log','--all','--root','-m','-p','--no-ext-diff','--no-textconv','--no-renames','--format=','--'],{cwd,stdio:['ignore','pipe','ignore']});
 const done=new Promise((resolve,reject)=>{git.once('error',reject);git.once('close',resolve);});
 let hits=0;
 for await(const line of createInterface({input:git.stdout,crlfDelay:Infinity})){
  if((line.startsWith('+')||line.startsWith('-')||line.startsWith(' '))&&matchesSecret(line))hits++;
 }
 if(await done!==0)throw Error('History scan incomplete');
 return hits;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const hits=await scanHistory();console.log('M101 historical text diff high-confidence matches (redacted, not unique secrets): '+hits);if(hits)process.exitCode=1;}catch{console.error('M101 history scan incomplete; no contents printed');process.exitCode=1;}
}
