// Local only: never run with real data in CI or commit the resulting files.
import {randomBytes,scryptSync,createCipheriv,createDecipheriv} from 'node:crypto';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const magic=Buffer.from('MISHKAT-ENC-1\n'), saltBytes=16,ivBytes=12,tagBytes=16;
const max=128*1024*1024;
function key(password,salt){
 if(typeof password!=='string'||password.length<16||password.length>1024)throw Error('Use a strong local passphrase of 16–1024 characters');
 return scryptSync(password,salt,32,{N:131072,r:8,p:1,maxmem:256*1024*1024});
}
export function encryptBackup(data,password){
 if(!Buffer.isBuffer(data)||data.length>max)throw Error('Backup exceeds supported size');
 const salt=randomBytes(saltBytes),iv=randomBytes(ivBytes),header=Buffer.concat([magic,salt,iv]),k=key(password,salt);
 try{const cipher=createCipheriv('aes-256-gcm',k,iv);cipher.setAAD(header);const ciphertext=Buffer.concat([cipher.update(data),cipher.final()]);return Buffer.concat([header,cipher.getAuthTag(),ciphertext]);}finally{k.fill(0);}
}
export function decryptBackup(data,password){
 const h=magic.length+saltBytes+ivBytes;
 if(!Buffer.isBuffer(data)||data.length<h+tagBytes||data.length>max+h+tagBytes||!data.subarray(0,magic.length).equals(magic))throw Error('Invalid encrypted backup');
 const header=data.subarray(0,h),salt=header.subarray(magic.length,magic.length+saltBytes),iv=header.subarray(magic.length+saltBytes),k=key(password,salt);
 try{const cipher=createDecipheriv('aes-256-gcm',k,iv);cipher.setAAD(header);cipher.setAuthTag(data.subarray(h,h+tagBytes));return Buffer.concat([cipher.update(data.subarray(h+tagBytes)),cipher.final()]);}finally{k.fill(0);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [action,input,output,...extra]=process.argv.slice(2);
  if(!['encrypt','decrypt'].includes(action)||!input||!output||extra.length)throw Error('Usage: node scripts/encrypted-backup.mjs encrypt|decrypt INPUT OUTPUT');
  if(statSync(input).size>max+1024)throw Error('Backup exceeds supported size');
  const password=process.env.MISHKAT_BACKUP_PASSPHRASE;
  const data=readFileSync(input);
  const result=action==='encrypt'?encryptBackup(data,password):decryptBackup(data,password);
  // Exclusive create; never overwrite an existing backup or plaintext.
  writeFileSync(output,result,{flag:'wx',mode:0o600});
  data.fill(0);result.fill(0);console.log('Backup operation succeeded; verify storage permissions and retention locally.');
 }catch{console.error('Backup operation failed; no authenticated output was accepted. Check local paths, size and passphrase.');process.exitCode=1;}
}
