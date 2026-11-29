import {globalDatabase} from './complex-scope.server';
import {resolvePalette,defaultPalette} from './palettes';
export async function paletteDatabase(){const d=globalDatabase();await d.prepare('CREATE TABLE IF NOT EXISTS mishkat_palette_preferences (scope_id TEXT PRIMARY KEY, palette_id TEXT NOT NULL, updated_at INTEGER NOT NULL)').run();return d;}
export async function readPalette(scope:string){const d=await paletteDatabase();const rows=(await d.prepare("SELECT scope_id,palette_id FROM mishkat_palette_preferences WHERE scope_id IN (?, '*')").bind(scope).all<{scope_id:string;palette_id:string}>()).results;return resolvePalette(rows.find(r=>r.scope_id===scope)?.palette_id,rows.find(r=>r.scope_id==='*')?.palette_id??defaultPalette);}

import {resolveLayout} from './site-layouts';
export async function layoutDatabase(){const d=globalDatabase();await d.prepare('CREATE TABLE IF NOT EXISTS mishkat_layout_preferences (scope_id TEXT PRIMARY KEY, layout_id TEXT NOT NULL, updated_at INTEGER NOT NULL)').run();return d;}
export async function readLayout(scope:string){const d=await layoutDatabase();const rows=(await d.prepare("SELECT scope_id,layout_id FROM mishkat_layout_preferences WHERE scope_id IN (?, '*')").bind(scope).all<{scope_id:string;layout_id:string}>()).results;return resolveLayout(rows.find(r=>r.scope_id===scope)?.layout_id,rows.find(r=>r.scope_id==='*')?.layout_id);}

import {validPalette} from './palettes';
export async function personalPaletteDatabase(){const d=globalDatabase();await d.prepare('CREATE TABLE IF NOT EXISTS mishkat_personal_palettes (scope_id TEXT NOT NULL, person_id TEXT NOT NULL, palette_id TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY(scope_id,person_id))').run();return d;}
export async function readPersonalPalette(scope:string,person:string){const d=await personalPaletteDatabase();const row=await d.prepare('SELECT palette_id FROM mishkat_personal_palettes WHERE scope_id=? AND person_id=?').bind(scope,person).first<{palette_id:string}>();return validPalette(row?.palette_id)?row.palette_id:null;}
export async function effectivePalette(scope:string,person:string){return (await readPersonalPalette(scope,person))??await readPalette(scope);}
