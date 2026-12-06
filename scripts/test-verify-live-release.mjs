import assert from 'node:assert/strict';
import {verifyLive,target} from './verify-live-release.mjs';
const url='https://fixture.example.invalid/',version='a'.repeat(20);
const mock=async u=>{
 if(u.protocol==='http:')return new Response(null,{status:308,headers:{location:url}});
 if(u.pathname==='/')return new Response('fixture',{headers:{'content-type':'text/html','strict-transport-security':'max-age=31536000','x-frame-options':'DENY','x-content-type-options':'nosniff','content-security-policy':"frame-ancestors 'none'; script-src-attr 'none'"}});
 if(u.pathname==='/app-version.json')return Response.json({version});
 if(u.pathname==='/manifest.webmanifest')return Response.json({display:'standalone',start_url:'/',icons:[{}]});
 if(u.pathname==='/sw.js')return new Response("fetch(request,{cache:'no-store'})");
 return new Response(null,{status:404});
};
assert.equal((await verifyLive(url,version,mock)).passed,true);
assert.equal((await verifyLive(url,'b'.repeat(20),mock)).passed,false);
assert.equal((await verifyLive(url,version,async()=>{throw Error('offline')})).passed,false);
assert.throws(()=>target('http://fixture.example.invalid/',version));
assert.throws(()=>target('https://user:password@fixture.example.invalid/',version));
assert.throws(()=>target(url,'unknown'));
console.log('M109 simulated live acceptance rejects wrong version, offline results and untrusted URL forms');
