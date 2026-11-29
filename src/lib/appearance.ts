export type Appearance='dark'|'light';
export const appearanceKey='mishkat-display-theme';
export function readAppearance(value:unknown):Appearance{return value==='dark'?'dark':'light';}
export function cacheAppearance(theme:Appearance){try{localStorage.setItem(appearanceKey,theme);}catch{}document.documentElement.setAttribute('data-mishkat-appearance',theme);document.documentElement.style.colorScheme=theme;document.documentElement.style.backgroundColor=theme==='dark'?'#102721':'#F5EFE3';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#102721':'#F5EFE3');}
export const appearanceBootstrap="try{var t=localStorage.getItem('mishkat-display-theme')==='dark'?'dark':'light';document.documentElement.setAttribute('data-mishkat-appearance',t);document.documentElement.style.colorScheme=t;document.documentElement.style.backgroundColor=t==='dark'?'#102721':'#F5EFE3'}catch{}";
