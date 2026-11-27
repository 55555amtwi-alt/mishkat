import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
function scan(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (/\.[cm]?[jt]sx?$/.test(p) && /\.inputValidator\s*\(/.test(readFileSync(p, 'utf8'))) {
      throw new Error('Removed TanStack Start validator API in ' + p);
    }
  }
}
scan('src');
console.log('Framework compatibility check passed: no removed inputValidator calls.');
