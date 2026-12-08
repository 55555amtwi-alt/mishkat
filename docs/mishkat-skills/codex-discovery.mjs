// Real offline Codex App Server discovery; never start a model turn.
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {readdirSync,readFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
const cwd=resolve(process.argv[2]||'/review');
const bin=process.argv[3]||'/bin-tools/codex';
const expected=new Set(readdirSync(join(cwd,'.agents/skills'),{withFileTypes:true}).filter(x=>x.isDirectory()).flatMap(x=>{
 const f=join(cwd,'.agents/skills',x.name,'SKILL.md');
 if(!existsSync(f))return [];
 const m=readFileSync(f,'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
 const n=m?.[1].match(/^name:\s*([a-z0-9-]+)\s*$/m)?.[1];
 if(!n)throw Error('Missing skill name: '+f); return [n];
}));
if(expected.size!==42)throw Error('Expected 42 unique skill definitions, found '+expected.size);
mkdirSync('/tmp/codex-home',{recursive:true});
const child=spawn(bin,['app-server','--listen','stdio://'],{cwd,env:{PATH:process.env.PATH,HOME:'/tmp',CODEX_HOME:'/tmp/codex-home',XDG_CACHE_HOME:'/tmp/cache',TOKIO_WORKER_THREADS:'2'},stdio:['pipe','pipe','pipe']});
let stderr=''; child.stderr.on('data',d=>{if(stderr.length<4000)stderr+=d.toString()});
const lines=createInterface({input:child.stdout});
let timer; let settled=false;
const result=await new Promise((ok,no)=>{
 const fail=e=>{if(!settled){settled=true;no(e)}};
 timer=setTimeout(()=>fail(Error('Codex discovery timeout: '+stderr.slice(-1000))),90000);
 child.on('error',fail);child.on('exit',code=>fail(Error('App server exited '+code+': '+stderr.slice(-1000))));
 const send=m=>child.stdin.write(JSON.stringify(m)+'\n');
 child.stdin.on('error',fail);
 lines.on('line',line=>{
   let m;try{m=JSON.parse(line)}catch{return}
   if(m.id===1){if(m.error)return fail(Error(JSON.stringify(m.error)));send({method:'initialized'});send({id:2,method:'skills/list',params:{cwds:[cwd],forceReload:true}})}
   if(m.id===2){if(m.error)return fail(Error(JSON.stringify(m.error)));settled=true;ok(m.result)}
 });
 send({id:1,method:'initialize',params:{clientInfo:{name:'mishkat-skill-discovery-test',version:'1.0.0'},capabilities:{experimentalApi:true}}});
}).finally(()=>{clearTimeout(timer);lines.close();child.kill('SIGTERM')});
const rows=result?.data;
if(!Array.isArray(rows)||rows.length!==1)throw Error('Unexpected skills/list response');
const found=new Set(rows[0].skills?.filter(s=>typeof s.path==='string'&&s.path.startsWith(cwd+'/.agents/skills/')).map(s=>s.name));
const missing=[...expected].filter(n=>!found.has(n));
if(missing.length)throw Error('Missing skills: '+missing.join(', '));
const errors=rows[0].errors||[];
if(errors.some(e=>JSON.stringify(e).includes(cwd+'/.agents/skills/')))throw Error('Project skill parsing errors: '+JSON.stringify(errors));
console.log('PASS: official Codex app-server discovered '+expected.size+' project skill definitions via skills/list.');
console.log([...expected].sort().join('\n'));
console.log('No inference, hooks or tool invocation occurred.');
