import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor} from './attendance.server';
import {complexes,currentComplex} from './complex-scope.server';
import {paletteDatabase,readPalette} from './palette-store.server';
import {defaultPalette,resolvePalette,validPalette} from './palettes';
async function owner(){const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');}
export const paletteSettings=createServerFn({method:'GET'}).handler(async()=>{await owner();const d=await paletteDatabase(),items=await complexes();const rows=(await d.prepare('SELECT scope_id,palette_id FROM mishkat_palette_preferences').all<{scope_id:string;palette_id:string}>()).results;const global=resolvePalette(undefined,rows.find(r=>r.scope_id==='*')?.palette_id??defaultPalette);return {current:currentComplex(),global,items:items.map(c=>({...c,palette:resolvePalette(rows.find(r=>r.scope_id===c.id)?.palette_id,global)}))};});
export const savePalette=createServerFn({method:'POST'}).validator(z.object({target:z.string().regex(/^(all|main|c_[a-f0-9]{16})$/),palette:z.string().refine(validPalette)})).handler(async({data:x})=>{await owner();const d=await paletteDatabase();if(x.target!=='all'&&!(await complexes()).some(c=>c.id===x.target))throw Error('Invalid complex');const scope=x.target==='all'?'*':x.target;const set=d.prepare('INSERT INTO mishkat_palette_preferences VALUES(?,?,?) ON CONFLICT(scope_id) DO UPDATE SET palette_id=excluded.palette_id,updated_at=excluded.updated_at').bind(scope,x.palette,Date.now());await d.batch(x.target==='all'?[d.prepare("DELETE FROM mishkat_palette_preferences WHERE scope_id<>'*'"),set]:[set]);return {palette:await readPalette(currentComplex())};});
