import {globalDatabase} from './complex-scope.server';
import {resolvePalette,defaultPalette} from './palettes';
export async function paletteDatabase(){const d=globalDatabase();await d.prepare('CREATE TABLE IF NOT EXISTS mishkat_palette_preferences (scope_id TEXT PRIMARY KEY, palette_id TEXT NOT NULL, updated_at INTEGER NOT NULL)').run();return d;}
export async function readPalette(scope:string){const d=await paletteDatabase();const rows=(await d.prepare("SELECT scope_id,palette_id FROM mishkat_palette_preferences WHERE scope_id IN (?, '*')").bind(scope).all<{scope_id:string;palette_id:string}>()).results;return resolvePalette(rows.find(r=>r.scope_id===scope)?.palette_id,rows.find(r=>r.scope_id==='*')?.palette_id??defaultPalette);}
