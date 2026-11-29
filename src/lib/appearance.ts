import {resolveLayout} from './site-layouts';
import {getPalette,palettes,defaultPalette} from './palettes';
export type Appearance='dark'|'light';
export const appearanceKey='mishkat-display-theme';
export function readAppearance(value:unknown):Appearance{return value==='dark'?'dark':'light';}
function syncAppearance(theme:Appearance){const root=document.documentElement,p=getPalette(root.dataset.mishkatPalette),color=p[theme][0];root.dataset.mishkatAppearance=theme;root.style.colorScheme=theme;root.style.backgroundColor=color;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',color);}
export function cacheAppearance(theme:Appearance){try{localStorage.setItem(appearanceKey,theme);}catch{}syncAppearance(theme);}
export function applyPalette(id:string){document.documentElement.dataset.mishkatPalette=getPalette(id).id;syncAppearance(readAppearance(document.documentElement.dataset.mishkatAppearance));}
export const appearanceBootstrap="try{var root=document.documentElement;var t='light';try{t=localStorage.getItem('mishkat-display-theme')==='dark'?'dark':'light'}catch{};var ps="+JSON.stringify(palettes.map(p=>({id:p.id,light:p.light[0],dark:p.dark[0]})))+";var p=ps.find(function(x){return x.id===root.dataset.mishkatPalette})||ps.find(function(x){return x.id==='p11'});root.dataset.mishkatPalette=p.id;root.dataset.mishkatAppearance=t;root.style.colorScheme=t;root.style.backgroundColor=p[t]}catch{}";
export const appearanceMetaBootstrap="document.querySelector('meta[name=theme-color]')?.setAttribute('content',document.documentElement.style.backgroundColor||'#F5F0E6')";

export function applyLayout(id:string){document.documentElement.dataset.mishkatLayout=resolveLayout(id);}
