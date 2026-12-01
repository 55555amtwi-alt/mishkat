
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const layout=JSON.parse(source('src/quran-layout.json'));
const js=ts.transpileModule(source('src/lib/recitation-measure.ts').replace(/^import .*;$/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replaceAll('export ','');
const {rangeForPages,pageForVerse,measureRecitation,verseInRange,normalizeQuranSearch}=new Function('layout',js+';return {rangeForPages,pageForVerse,measureRecitation,verseInRange,normalizeQuranSearch}')(layout);
for(let p=1;p<=604;p++){const r=rangeForPages(p,p);assert.equal(pageForVerse(r.from),p);assert.equal(pageForVerse(r.to),p);assert.equal(measureRecitation(r).pages,1);assert.ok(measureRecitation(r).lines>0);assert.ok(verseInRange(r.from,r)&&verseInRange(r.to,r));}
const example=rangeForPages(561,570);assert.equal(measureRecitation(example).lines,140);assert.equal(measureRecitation(example).pages,10);
assert.equal(rangeForPages(570,561),null);assert.equal(rangeForPages(0,2),null);assert.equal(rangeForPages(601,605),null);assert.equal(rangeForPages(1.2,2),null);
assert.equal(normalizeQuranSearch('تَبَارَكَ ٱلَّذِي بِيَدِهِ ٱلْمُلْكُ'),normalizeQuranSearch('تبارك الذي بيده الملك'));
assert.ok(source('src/lib/attendance.functions.ts').includes('t.day<? AND t.from_surah IS NOT NULL'));
assert.ok(source('src/components/RecitationPanel.tsx').includes('listPreviousRecitations'));
assert.ok(source('src/components/RecitationPanel.tsx').includes('rangeForPages'));
assert.ok(source('src/components/RecitationMushaf.tsx').includes('search-hit'));
assert.ok(source('scripts/prepare-assets.mjs').includes('quran-search.json'));
console.log('Recitation: all 604 page boundaries, exact lines, search normalization and range wiring passed');
