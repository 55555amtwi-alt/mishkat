import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const source=readFileSync(new URL('../src/routes/index.tsx',import.meta.url),'utf8');
const art=readFileSync(new URL('../public/assets/mishkat-login-original.webp',import.meta.url));
const hash=createHash('sha1').update('blob '+art.length+'\0').update(art).digest('hex');
assert.equal(hash,'5c083bdba651a55a22ce19a8d2b7734eba54e9a6');
assert.ok(source.includes('<figure className="login-original-art"><img src="/assets/mishkat-login-original.webp"'));
assert.ok(source.includes('بيئة مشكاة التجريبية'));
assert.ok(source.includes('demo-entry-button'));
console.log('Original login artwork matches production byte for byte.');

assert.ok(source.includes("<figcaption><span className=\"journey-rule\" aria-hidden=\"true\"/><strong>رحلتك مع القرآن</strong><span>تبدأ بآية</span></figcaption>"));
const css=readFileSync(new URL('../src/mishkat.css',import.meta.url),'utf8');
assert.ok(css.includes('.mishkat .login-original-art figcaption{position:absolute'));
assert.ok(css.includes('.mishkat .login-original-art{position:relative}'));
console.log('Original login caption markup and overlay verified.');
