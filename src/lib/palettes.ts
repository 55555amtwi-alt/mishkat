import data from './palettes.json';
export const palettes=data;
export const defaultPalette='p11';
export function validPalette(value:unknown):value is string{return typeof value==='string'&&palettes.some(p=>p.id===value);}
export function getPalette(value:unknown){return palettes.find(p=>p.id===value)??palettes[10];}
export function resolvePalette(override:unknown,global:unknown){return getPalette(validPalette(override)?override:global).id;}
