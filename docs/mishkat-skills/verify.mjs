import {readFileSync,lstatSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,relative} from 'node:path';
const root=resolve(import.meta.dirname,'../..');
const manifest=JSON.parse(readFileSync(resolve(import.meta.dirname,'upstream-lock.json'),'utf8'));
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
assert(manifest.schema===1,'unexpected manifest schema');
assert(manifest.upstream.length===55,'expected 55 upstream files');
assert(manifest.custom.length===30,'expected 30 custom skill files');
const seen=new Set();
for(const entry of [...manifest.upstream,...manifest.custom]){
  assert(/^\.agents\/skills\/[a-z0-9-]+\/[a-zA-Z0-9_.\/-]+$/.test(entry.path)&&!entry.path.split('/').includes('..'),'invalid path');
  assert(!seen.has(entry.path),'duplicate '+entry.path);seen.add(entry.path);
  const full=resolve(root,entry.path);assert(lstatSync(full).isFile()&&!lstatSync(full).isSymbolicLink(),'not regular file '+entry.path);
  const bytes=readFileSync(full);
  const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert(sha===entry.blob,'blob mismatch '+entry.path);
  if(entry.path.endsWith('/SKILL.md')){
    const fm=bytes.toString('utf8').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    assert(fm,'missing frontmatter '+entry.path);
    assert(fm[1].includes('name: '+entry.path.split('/')[2]),'skill name mismatch '+entry.path);
    assert(/^description:/m.test(fm[1]),'missing description '+entry.path);
    assert(!/^hooks:/m.test(fm[1]),'automatic hook not permitted '+entry.path);
  }
}
const official=new Set(manifest.upstream.filter(x=>x.path.endsWith('/SKILL.md')).map(x=>x.path.split('/')[2]));
assert(official.size===6,'expected six official skill definitions');
const walk=(p)=>readdirSync(p,{withFileTypes:true}).flatMap(x=>{const f=resolve(p,x.name);return x.isDirectory()?walk(f):[relative(root,f).split('\\').join('/')]});
for(const name of official)for(const file of walk(resolve(root,'.agents/skills',name)))assert(seen.has(file),'unlocked upstream file '+file);
for(const name of ['gsap-core','gsap-react','gsap-timeline','gsap-performance'])assert(lstatSync(resolve(root,'.agents/skills',name,'SKILL.md')).isFile(),'existing GSAP skill missing '+name);
console.log('PASS: 55 exact upstream blobs, 30 custom skill blobs, 6 upstream and 30 custom skill definitions, 4 existing GSAP skills. No top-level skill hooks. Static checks only.');
