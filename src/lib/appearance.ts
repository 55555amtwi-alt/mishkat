import {resolveLayout} from './site-layouts';
import {getPalette,palettes} from './palettes';
export type Appearance='dark'|'light';
export const appearanceKey='mishkat-display-theme';
export const paletteKey='mishkat-display-palette';
export function readDeviceAppearance(fallback:Appearance='light'):Appearance{try{const t=localStorage.getItem(appearanceKey)??localStorage.getItem('mishkat-guest-theme');return t==='light'||t==='dark'?t:fallback;}catch{return fallback;}}
export function readDevicePalette():string{try{return getPalette(localStorage.getItem(paletteKey)??document.documentElement.dataset.mishkatPalette).id;}catch{return getPalette(document.documentElement.dataset.mishkatPalette).id;}}
export function readAppearance(value:unknown):Appearance{return value==='dark'?'dark':'light';}
function syncAppearance(theme:Appearance){const root=document.documentElement,p=getPalette(root.dataset.mishkatPalette),color=p[theme][0];root.dataset.mishkatAppearance=theme;root.style.colorScheme=theme;root.style.backgroundColor=color;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',color);}
export function cacheAppearance(theme:Appearance){try{localStorage.setItem(appearanceKey,theme);}catch{}syncAppearance(theme);}
export function applyPalette(id:string){const chosen=getPalette(id).id;document.documentElement.dataset.mishkatPalette=chosen;try{localStorage.setItem(paletteKey,chosen);}catch{}syncAppearance(readAppearance(document.documentElement.dataset.mishkatAppearance));}
export const appearanceBootstrap="try{var root=document.documentElement;var t='light';try{t=(localStorage.getItem('mishkat-display-theme')||localStorage.getItem('mishkat-guest-theme'))==='dark'?'dark':'light';var saved=localStorage.getItem('mishkat-display-palette');if(saved)root.dataset.mishkatPalette=saved}catch{};var ps="+JSON.stringify(palettes.map(p=>({id:p.id,light:p.light[0],dark:p.dark[0]})))+";var p=ps.find(function(x){return x.id===root.dataset.mishkatPalette})||ps.find(function(x){return x.id==='p11'});root.dataset.mishkatPalette=p.id;root.dataset.mishkatAppearance=t;root.style.colorScheme=t;root.style.backgroundColor=p[t]}catch{}";
export const appearanceMetaBootstrap="document.querySelector('meta[name=theme-color]')?.setAttribute('content',document.documentElement.style.backgroundColor||'#F5F0E6')";

export function applyLayout(id:string){document.documentElement.dataset.mishkatLayout=resolveLayout(id);}
