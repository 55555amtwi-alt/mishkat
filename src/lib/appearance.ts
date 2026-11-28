export type Appearance='dark'|'light';
export const appearanceKey='mishkat-display-theme';
export function readAppearance(value:unknown):Appearance{return value==='dark'?'dark':'light';}
export function cacheAppearance(theme:Appearance){try{localStorage.setItem(appearanceKey,theme);}catch{}document.documentElement.setAttribute('data-mishkat-appearance',theme);}
export const appearanceBootstrap="try{document.documentElement.setAttribute('data-mishkat-appearance',localStorage.getItem('mishkat-display-theme')==='dark'?'dark':'light')}catch{}";
