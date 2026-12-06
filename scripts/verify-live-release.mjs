// Read-only public checks. Exact trusted HTTPS origin and expected build content hash are required.
import {pathToFileURL} from 'node:url';
export function target(value,version){
 const url=new URL(value);
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||! /^[a-f0-9]{20}$/.test(version))throw Error('Supply verified HTTPS origin and expected 20-character build hash');
 return url;
}
export async function verifyLive(value,version,fetcher=fetch){
 const origin=target(value,version),results=[];
 const add=(name,pass)=>results.push({name,pass:!!pass});
 const get=(path,method='GET',base=origin)=>fetcher(new URL(path,base),{method,redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(15000)});
 const http=new URL(origin);http.protocol='http:';
 try{const res=await get('/','GET',http);const location=res.headers.get('location');add('HTTP redirect to verified HTTPS origin',[301,302,307,308].includes(res.status)&&!!location&&new URL(location,http).origin===origin.origin);}catch{add('HTTP redirect to verified HTTPS origin',false);}
 try{const res=await get('/');const h=res.headers,csp=h.get('content-security-policy')??'';add('Homepage HTML',res.ok&&h.get('content-type')?.includes('text/html'));add('HSTS',/max-age=([1-9][0-9]*)/i.test(h.get('strict-transport-security')??''));add('Baseline security headers',h.get('x-frame-options')==='DENY'&&h.get('x-content-type-options')==='nosniff'&&csp.includes("frame-ancestors 'none'")&&csp.includes("script-src-attr 'none'"));}catch{add('Homepage and security headers',false);}
 try{const res=await get('/app-version.json');add('Exact expected build content hash',res.ok&&(await res.json()).version===version);}catch{add('Exact expected build content hash',false);}
 try{const res=await get('/manifest.webmanifest');const m=await res.json();add('PWA manifest',res.ok&&m.display==='standalone'&&m.start_url==='/'&&Array.isArray(m.icons)&&m.icons.length>0);}catch{add('PWA manifest',false);}
 try{const res=await get('/sw.js');add('Network-only service worker',res.ok&&(await res.text()).includes("cache:'no-store'"));}catch{add('Network-only service worker',false);}
 for(const path of ['/.env','/.git/config','/.dev.vars']){try{const res=await get(path,'HEAD');add('Sensitive path denied: '+path,res.status===404);}catch{add('Sensitive path denied: '+path,false);}}
 return {origin:origin.origin,expectedVersion:version,passed:results.every(x=>x.pass),results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const [url,version,...rest]=process.argv.slice(2);if(rest.length)throw Error('Invalid input');const report=await verifyLive(url,version);console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;}catch{console.error('Live verification incomplete; supply verified HTTPS origin and expected build hash');process.exitCode=1;}
}
