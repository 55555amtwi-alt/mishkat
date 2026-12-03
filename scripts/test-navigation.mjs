import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source=readFileSync('src/lib/ui-motion.ts','utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
let y=0,now=0,reduced=false,next=0;const frames=new Map(),listeners=new Map();
const root={get scrollTop(){return y;},set scrollTop(v){y=v;}};
const win={get scrollY(){return y;},matchMedia:()=>({matches:reduced}),scrollTo:({top})=>{y=top;},addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}};
const context={exports:{},window:win,document:{scrollingElement:root},performance:{now:()=>now},requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},cancelAnimationFrame:id=>frames.delete(id)};
vm.runInNewContext(js,context);
const {returnToPageTop,revealView}=context.exports;
function step(ms){now+=ms;const queued=[...frames.values()];frames.clear();for(const fn of queued)fn(now);}
let done=0;y=800;returnToPageTop(()=>done++);step(100);assert.ok(y>0&&y<800);assert.equal(done,0);step(1000);assert.equal(y,0);assert.equal(done,1);assert.equal(listeners.size,0);
y=400;const cancel=returnToPageTop(()=>done++);cancel();step(600);assert.equal(done,1);assert.equal(y,400);assert.equal(listeners.size,0);
y=300;returnToPageTop(()=>done++);listeners.get('touchstart')();assert.equal(y,0);assert.equal(done,2);assert.equal(frames.size,0);
y=250;reduced=true;returnToPageTop(()=>done++);assert.equal(y,0);assert.equal(done,3);assert.equal(frames.size,0);
reduced=false;y=0;returnToPageTop(()=>done++);assert.equal(done,4);
let animations=0,cancellations=0;const el={isConnected:true,animate:(frames,opts)=>{animations++;assert.equal(opts.duration,800);assert.equal(frames[0].opacity,.35);return {cancel:()=>cancellations++};}};
revealView(el)();assert.equal(animations,1);assert.equal(cancellations,1);reduced=true;assert.equal(revealView(el),undefined);assert.equal(animations,1);
const route=readFileSync('src/routes/index.tsx','utf8');for(const v of ['dashboard','staff','security','notices','home','read','progress','family'])assert.ok(route.includes("onClick={()=>navigate('"+v+"')}"));
console.log('Navigation motion: scroll, cancellation, reduced motion and section wiring passed');

// Regression checks for wiring; these do not replace browser/device testing.
[["src/routes/index.tsx",["ref={navIndicator}","active.offsetLeft","user?.policyAccepted","aria-current={view==="]],["src/components/ManagementDashboard.tsx",["<AttendanceProgress marked={c.marked} students={c.students}/>","<progress value={marked} max={max}","<AnimatedMetric value={n}/>","dashboard-metric-card"]],["src/components/MishkatAssistant.tsx",["aria-busy={busy}","busy?'جارٍ تجهيز الإجابة'","assistant-answer"]],["src/components/AttendancePanel.tsx",["if(el)return revealView(el)"]],["src/components/OperationToasts.tsx",["error?\"toast-symbol-error\":\"toast-symbol-success\""]],["src/mishkat.css",["mishkat-progress-grow","mishkat-skeleton-sweep","prefers-reduced-motion:reduce","--late-ink:#124F87","--excused-ink:#725500","mishkat-nav-travel"]]].forEach(([path,need])=>{const text=readFileSync(path,'utf8');for(const token of need)assert.ok(text.includes(token),path+' missing '+token);});
console.log('Global product motion wiring and attendance color safeguards passed');

reduced=false;y=1000;returnToPageTop(()=>done++,'save');step(500);assert.ok(y>0&&y<1000);assert.equal(done,4);step(1000);assert.equal(y,0);assert.equal(done,5);
console.log('Confirmed-save slow scroll timing passed');
const recitation=readFileSync('src/components/RecitationPanel.tsx','utf8');
assert.ok(recitation.includes("notifySuccess('تم حفظ رصد التسميع.',5000,!autoNext)"));
assert.ok(recitation.includes('<EntryForm autoNext={autoNext}'));
assert.ok(recitation.includes('className="primary save-motion-button"'));
assert.ok(recitation.includes('aria-busy={busy}'));
console.log('Recitation save and fast-mode parity wiring passed');
const drawerSource=readFileSync('src/components/SectionDrawer.tsx','utf8'),drawerCss=readFileSync('src/mishkat.css','utf8');
for(const token of ['showModal()','aria-haspopup="dialog"','aria-expanded={open}','onClose','button.staff-tab'])assert.ok(drawerSource.includes(token),token);
for(const path of ['src/components/AttendancePanel.tsx','src/components/RolePreview.tsx'])assert.ok(readFileSync(path,'utf8').includes('<SectionDrawer'));
assert.ok(drawerCss.includes('mishkat-drawer-in'));assert.ok(drawerCss.includes('mishkat-drawer-row'));assert.ok(drawerCss.includes('prefers-reduced-motion:reduce'));console.log('Accessible RTL section drawer wiring verified');
const pkg=JSON.parse(readFileSync('package.json','utf8'));assert.equal(pkg.dependencies.gsap,'3.15.1');
for(const skill of ['gsap-core','gsap-react','gsap-performance','gsap-timeline'])assert.ok(readFileSync('.agents/skills/'+skill+'/SKILL.md','utf8').includes('name: '+skill));
for(const token of ["import('gsap')",'engine.context','ctx?.revert()','g.timeline','stagger','preloadGSAP','animateDrawerRows','animateSectionCards'])assert.ok(source.includes(token),token);
assert.ok(readFileSync('src/routes/index.tsx','utf8').includes('data-motion-engine={motionEngine}'));
assert.ok(readFileSync('src/components/AnimatedMetric.tsx','utf8').includes('preloadGSAP().then'));
assert.ok(drawerSource.includes('animateDrawerRows(el)'));assert.ok(drawerCss.includes('data-gsap-rows=true'));
console.log('GSAP dependency, official skills, scope cleanup and shared motion wiring passed');

const productSource=readFileSync('src/lib/ui-motion.ts','utf8');
for(const token of ['installProductPolish','MutationObserver','observer.disconnect()','active=new Map','focusin','aria-pressed','data-polish','scopedGSAP'])assert.ok(productSource.includes(token)||drawerCss.includes(token),token);
assert.ok(readFileSync('src/routes/index.tsx','utf8').includes('installProductPolish(el)'));
assert.ok(drawerCss.includes('.account-role-tabs button[aria-pressed=true]::after'));
assert.ok(readFileSync('src/components/Ui.tsx','utf8').includes('search-clear'));
console.log('Product polish wiring, accessible selection and scoped cleanup passed');
const supportSource=readFileSync('src/lib/support-contact.ts','utf8');
assert.ok(supportSource.includes("55555amtwi@gmail.com"));assert.ok(supportSource.includes("encodeURIComponent(SUPPORT_SUBJECT)"));
const supportRoute=readFileSync('src/routes/index.tsx','utf8');assert.ok(supportRoute.includes('<PublicIntro/><SupportContact/><InstallApp/>'));assert.ok(supportRoute.includes('<InstallApp/><SupportContact/></>}'));assert.ok(supportRoute.includes('<SupportLink compact/>'));assert.ok(drawerSource.includes('<SupportLink compact/>'));
assert.ok(drawerCss.includes('.support-link:focus-visible'));assert.ok(drawerCss.includes('.support-email'));

console.log('Support contact: shared mailto, login, account settings and drawer verified');
