import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const handlers={};
let options;
const scope={self:{location:{origin:'https://mishkat.test'},addEventListener:(n,fn)=>handlers[n]=fn},URL,Response,fetch:async(r,o)=>{options=o;throw Error('offline')}};
vm.runInNewContext(source('public/sw.js'),scope);
let result;handlers.fetch({request:{url:'https://mishkat.test/',method:'GET',mode:'navigate'},respondWith:p=>result=p});
const res=await result;assert.equal(res.status,503);assert.equal(res.headers.get('cache-control'),'no-store');assert.equal(options.cache,'no-store');
const html=await res.text();assert.match(html,/font-family:Tajawal/);assert.match(html,/data:font\/ttf;base64,/);assert.match(html,/location\.reload\(\)/);
const script=html.match(/<script>(.*?)<\/script>/s)[1];
const palettes=JSON.parse(source('src/lib/palettes.json'));
for(const mode of ['light','dark'])for(const id of ['p11','p2','p7']){const props={};const root={style:{setProperty:(k,v)=>props[k]=v}};const meta={};vm.runInNewContext(script,{localStorage:{getItem:k=>k==='mishkat-display-theme'?mode:k==='mishkat-display-palette'?id:null},document:{documentElement:root,querySelector:()=>meta}});assert.equal(props['--bg'],palettes.find(p=>p.id===id)[mode][0]);assert.equal(root.style.colorScheme,mode);}
let intercepted=false;handlers.fetch({request:{url:'https://mishkat.test/_serverFn/private',method:'POST',mode:'cors'},respondWith:()=>intercepted=true});assert.equal(intercepted,false);
const route=source('src/routes/index.tsx');assert.ok(route.includes('readDeviceAppearance(theme)'));assert.ok(!route.includes("applyPalette(user?.organizationPalette??'p11')"));assert.ok(route.includes('applyPalette(readDevicePalette())'));
const preview=JSON.parse(source('wrangler.jsonc')).name==='mishkat-preview';assert.equal(route.includes('demo-entry-button'),preview);
console.log('Offline public shell, device appearance and separated demo entry checks passed.');
