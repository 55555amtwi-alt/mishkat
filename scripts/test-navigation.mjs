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
[["src/routes/index.tsx",["ref={navIndicator}","bindActiveIndicator(nav,indicator)","user?.policyAccepted","aria-current={view==="]],["src/lib/active-indicator-motion.ts",["active.offsetLeft","active.offsetTop","button[aria-current=\"page\"]","ResizeObserver","ctx.revert()"]],["src/components/ManagementDashboard.tsx",["<AttendanceProgress marked={c.marked} students={c.students}/>","<progress value={marked} max={max}","<AnimatedMetric value={n}/>","dashboard-metric-card"]],["src/components/AttendancePanel.tsx",["if(el)return revealView(el)"]],["src/components/OperationToasts.tsx",["error?\"toast-symbol-error\":\"toast-symbol-success\""]],["src/mishkat.css",["mishkat-progress-grow","mishkat-skeleton-sweep","prefers-reduced-motion:reduce","--late-ink:#124F87","--excused-ink:#725500","mishkat-nav-travel"]]].forEach(([path,need])=>{const text=readFileSync(path,'utf8');for(const token of need)assert.ok(text.includes(token),path+' missing '+token);});
console.log('Global product motion wiring and attendance color safeguards passed');

reduced=false;y=1000;returnToPageTop(()=>done++,'save');step(500);assert.ok(y>0&&y<1000);assert.equal(done,4);step(1000);assert.equal(y,0);assert.equal(done,5);
console.log('Confirmed-save slow scroll timing passed');

const dashboard=readFileSync('src/components/ManagementDashboard.tsx','utf8');assert.ok(dashboard.includes("returnToPageTop(finish,'save')"));assert.ok(dashboard.includes("notifySuccess('تم حفظ ترتيب بطاقاتي.',5000,false)"));assert.ok(dashboard.includes("className=\"primary save-motion-button\" disabled={prefBusy} aria-busy={prefBusy}"));console.log('Dashboard preferences: retain form until slow scroll completes and show pending state');

const accountPanel=readFileSync('src/components/AttendancePanel.tsx','utf8'),complexSettings=readFileSync('src/components/ComplexSettings.tsx','utf8'),directorApi=readFileSync('src/lib/director.functions.ts','utf8');assert.ok(route.includes('className="mode appearance-icon-only"'));assert.ok(!route.includes("<span>{theme==='dark'?'الوضع النهاري':'الوضع الليلي'}</span>"));assert.ok(accountPanel.includes("p.role===accountRole&&matchesAccount(p)"));assert.ok(accountPanel.includes("accountRows.map(p=>"));assert.ok(!accountPanel.includes('appointDirector'));assert.ok(complexSettings.includes('{owner&&<DirectorSettings/>}'));assert.ok(directorApi.includes("if(a.role!=='owner')throw Error('Unauthorized')"));console.log('Header icons, role-separated accounts and owner-only director settings wiring passed');

const accountsMarkup=accountPanel.slice(accountPanel.indexOf('accountRows.map(p=>'),accountPanel.indexOf("{tab==='classes'&&can('classes')"));
assert.ok(accountsMarkup.includes("can('accounts')&&details?.id===p.id&&editing!==p.id&&<AccountInfoRegion"));assert.ok(accountsMarkup.indexOf('<AccountInfoButton')>=0&&accountsMarkup.indexOf('<AccountInfoButton')<accountsMarkup.indexOf('<AccountInfoRegion'));
assert.ok(accountsMarkup.includes("editing===p.id&&can('accounts')&&<AccountEditRegion"));assert.ok(accountsMarkup.indexOf('<AccountEditButton')>=0&&accountsMarkup.indexOf('<AccountEditButton')<accountsMarkup.indexOf('<AccountEditRegion'));
assert.ok(accountsMarkup.indexOf('حفظ التعديل')<accountsMarkup.indexOf('حذف الحساب'));
console.log('Inline disclosure order checks passed');

assert.ok(route.includes('className="login-input-shell"'));assert.ok(route.includes('className="login-input-shell login-password-shell"'));assert.ok(route.includes('className="login-eye"'));assert.ok(accountPanel.includes("selectedPeople.length>20"));assert.ok(accountPanel.includes("await deletePerson({data:{id:p.id}})"));assert.ok(accountPanel.includes("bulkReview"));console.log('Login field and explicit bulk deletion wiring passed');

assert.ok(route.includes('src="/assets/mishkat-login-original.webp" width={1122} height={1402}')||route.includes('width={1122} height={1402} fetchPriority="high"'));
assert.ok(route.includes('className="login-wrap login-full-layout"'));
assert.ok(route.includes('className="login-journey-art"'));
assert.ok(!route.includes('src="/assets/mishkat-login-journey.webp"'));
const originalArtwork=readFileSync('public/assets/mishkat-login-original.webp');
assert.equal(originalArtwork.length,217562);
assert.equal(originalArtwork.subarray(0,4).toString(),'RIFF');
assert.equal(originalArtwork.subarray(8,12).toString(),'WEBP');
console.log('Full original Quran artwork and responsive layout wiring passed');

const noticeHook=readFileSync('src/lib/use-unread-notices.ts','utf8'),noticeApi=readFileSync('src/lib/notification-center.functions.ts','utf8'),noticeCenter=readFileSync('src/components/NotificationCenter.tsx','utf8'),noticeCss=readFileSync('src/mishkat.css','utf8');
assert.ok(route.includes("<NotificationBell key={noticeScope} count={unread.count} arrival={unread.arrival} ready={unread.revision!==''}/>"));assert.ok(readFileSync('src/components/NotificationBell.tsx','utf8').includes('nav-unread-badge'));assert.ok(route.includes('incoming-notice-popup'));assert.ok(route.includes('revision={unread.revision}'));assert.ok(noticeApi.includes('ids:(await notices(a)).filter(n=>!n.read)'));assert.ok(noticeHook.includes('result.scope!==scope'));assert.ok(noticeHook.includes('30000'));assert.ok(noticeCenter.includes('noticeChanged();await load()'));assert.ok(noticeCss.includes('aspect-ratio:2.15/1'));assert.ok(noticeCss.includes('object-position:50% 69%'));
console.log('Responsive cropped login banner and scoped unread notification wiring passed');

const compactLoginHeader=route.split('className="login-header"')[1].split('</header>')[0];assert.ok(!compactLoginHeader.includes('login-identity'));assert.ok(!compactLoginHeader.includes('منصة تحفيظ القرآن الكريم'));assert.ok(!compactLoginHeader.includes('رحلتك مع القرآن تبدأ بآية'));assert.ok(compactLoginHeader.includes('{mode}'));assert.ok(route.includes("<figcaption><span className=\"journey-rule\" aria-hidden=\"true\"/><strong><span className=\"journey-word journey-word-1\">رحلتك</span>{' '}<span className=\"journey-word journey-word-2\">مع</span>{' '}<span className=\"journey-word journey-word-3\">القرآن</span></strong><span><span className=\"journey-word journey-word-4\">تبدأ</span>{' '}<span className=\"journey-word journey-word-5\">بآية</span></span></figcaption>"));console.log('Compact login header keeps brand and toggle while preserving artwork caption');

const hifzSource=readFileSync('src/components/HifzReader.tsx','utf8'),rolePreviewSource=readFileSync('src/components/RolePreview.tsx','utf8');assert.ok(route.includes('<HifzReader key='));assert.ok(route.includes("user.role==='owner'&&view==='rolePreview'"));assert.ok(route.includes("if(next==='rolePreview'&&user?.role!=='owner')"));assert.ok(hifzSource.includes("parts.map(p=>p.text).join('')!==canonical"));assert.ok(hifzSource.includes('nextHifzAudio(kind,index.current,to,remaining.current,repeat)'));assert.ok(hifzSource.includes('const writer=demo?onDemoMark:onMark'));assert.ok(route.includes('onMark={saveHifzMark}'));assert.ok(rolePreviewSource.includes('<HifzReader demo onDemoMark='));assert.ok(!rolePreviewSource.includes('.functions'));assert.ok(noticeCss.includes('grid-template-columns:minmax(0,1.18fr) minmax(0,1fr)'));console.log('Hifz range, text verification, isolated role preview and desktop banner wiring passed');

// Execute the pure decoder from the component using synthetic non-Quran strings.
const {transpileModule,ModuleKind,ScriptTarget}=await import('typescript');const decoderStart=hifzSource.indexOf('const rules:'),decoderEnd=hifzSource.indexOf('export function HifzReader');const decoderJS=transpileModule(hifzSource.slice(decoderStart,decoderEnd),{compilerOptions:{module:ModuleKind.ESNext,target:ScriptTarget.ES2022}}).outputText;const {parseTajweed}=await import('data:text/javascript;base64,'+Buffer.from(decoderJS).toString('base64'));assert.deepEqual(parseTajweed('A[g[B]C','ABC'),[{text:'A'},{text:'B',rule:'g'},{text:'C'}]);assert.equal(parseTajweed('A[g[X]C','ABC'),null);assert.equal(parseTajweed('A[g[B','AB'),null);assert.equal(parseTajweed('[g:123[B]','B')[0].rule,'g');console.log('Tajweed decoder preserves exact original text and rejects malformed data');

const uiSource=readFileSync('src/components/Ui.tsx','utf8'),sessionApi=readFileSync('src/lib/account-sessions.functions.ts','utf8'),sessionAuth=readFileSync('src/lib/mishkat.server.ts','utf8');assert.ok(uiSource.includes('inputMode="search" dir="rtl"'));assert.ok(accountPanel.includes('<TransferStudentContact key={p.id} student={p.id}/>'));assert.ok(sessionApi.includes("if(a.role!=='owner')throw Error('Unauthorized')"));assert.ok(sessionApi.includes("WHERE id=? AND username=?"));assert.ok(sessionApi.includes('auditStatements'));assert.ok(sessionAuth.includes('INSERT INTO mishkat_login_history SELECT'));assert.ok(rolePreviewSource.includes('className="workspace"'));assert.ok(rolePreviewSource.includes('className="mishkat-main-nav"'));assert.ok(rolePreviewSource.includes('setProgress(old=>'));assert.ok(!rolePreviewSource.includes('.functions'));const metadataJS=transpileModule(readFileSync('src/lib/login-client-metadata.ts','utf8'),{compilerOptions:{module:ModuleKind.ESNext,target:ScriptTarget.ES2022}}).outputText;const {loginClientMetadata}=await import('data:text/javascript;base64,'+Buffer.from(metadataJS).toString('base64'));assert.deepEqual(loginClientMetadata('Mozilla Android Mobile Chrome/120','192.0.2.123'),{device:'هاتف',browser:'Chrome',network:'192.0.2.0/24'});assert.equal(loginClientMetadata('Windows Edg/123','2001:db8:1234::1').browser,'Edge');assert.equal(loginClientMetadata('Windows Edg/123','2001:db8:1234::1').network,'2001:db8:1234::/48');assert.equal(loginClientMetadata('','invalid').network,'غير متاح');console.log('RTL search, compact transfer, owner-scoped sessions, masked network and synthetic preview checks passed');
const drawerSource=readFileSync('src/components/SectionDrawer.tsx','utf8'),drawerCss=readFileSync('src/mishkat.css','utf8');
for(const token of ['showModal()','aria-haspopup="dialog"','aria-expanded={open}','onClose','button.staff-tab'])assert.ok(drawerSource.includes(token),token);
for(const path of ['src/components/AttendancePanel.tsx','src/components/RolePreview.tsx'])assert.ok(readFileSync(path,'utf8').includes('<SectionDrawer'));
assert.ok(drawerCss.includes('mishkat-drawer-in'));assert.ok(drawerCss.includes('mishkat-drawer-row'));assert.ok(drawerCss.includes('prefers-reduced-motion:reduce'));console.log('Accessible RTL section drawer wiring verified');
const pkg=JSON.parse(readFileSync('package.json','utf8'));assert.equal(pkg.dependencies.gsap,'3.15.1');
for(const skill of ['gsap-core','gsap-react','gsap-performance','gsap-timeline'])assert.ok(readFileSync('.agents/skills/'+skill+'/SKILL.md','utf8').includes('name: '+skill));
for(const token of ["import('gsap')",'engine.context','ctx?.revert()','g.timeline','stagger','preloadGSAP','animateDrawerRows','animateSectionCards'])assert.ok(source.includes(token),token);
assert.ok(readFileSync('src/routes/index.tsx','utf8').includes('data-motion-engine={motionEngine}'));
assert.ok(readFileSync('src/components/AnimatedMetric.tsx','utf8').includes('startMetricCount(from,f.target'));
assert.ok(readFileSync('src/lib/metric-count-motion.ts','utf8').includes('preloadGSAP().then'));
assert.ok(readFileSync('src/lib/metric-count-motion.ts','utf8').includes('tween?.kill()'));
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
const supportRoute=readFileSync('src/routes/index.tsx','utf8');
assert.ok(!/SupportLink|SupportContact/.test(supportRoute));assert.ok(!/SupportLink|SupportContact/.test(drawerSource));assert.ok(supportRoute.includes('<PublicIntro/><InstallApp/>'));assert.ok(supportRoute.includes('<PolicyFooter signedIn={!!user}/>'));
const footer=readFileSync('src/components/Policy.tsx','utf8'),support=readFileSync('src/components/SupportContact.tsx','utf8');
assert.ok(footer.includes('className="footer-contact-links"'));assert.ok(footer.includes('<SupportContact/></div>'));assert.ok(footer.includes('href="https://wa.me/966500980496"'));assert.ok(footer.includes('rel="noopener noreferrer"'));assert.ok(footer.includes('footer-contact-privacy'));assert.ok(support.includes('href={SUPPORT_MAILTO}'));assert.ok(support.includes('{SUPPORT_EMAIL}'));assert.ok(!/useEffect|fetch\(|sessionStorage|localStorage/.test(support));
assert.ok(readFileSync('src/m100-footer.css','utf8').includes('footer-contact-links>a:focus-visible'));
assert.ok(readFileSync('src/lib/public-seo.ts','utf8').includes('escapeHtml(SUPPORT_MAILTO)'));
console.log('Stage 03: shared mailto moved to footer beside unchanged WhatsApp; no navigation duplicates; public contact preserved');

assert.ok(route.includes('className="staff-header-slot" ref={setSectionHeaderHost}'));assert.ok(route.includes('sectionHeaderHost={sectionHeaderHost}'));assert.ok(accountPanel.includes('headerHost={sectionHeaderHost}'));assert.ok(drawerSource.includes('createPortal(trigger,headerHost)'));assert.ok(drawerSource.includes('!headerHost&&trigger'));assert.ok(readFileSync('src/components/RolePreview.tsx','utf8').includes('headerHost={sectionHeaderHost}'));console.log('Stage 01: single RTL header section trigger, same native dialog and isolated role preview');

// Owner-authorized retirement: production entry point must not mount or import assistant.
assert.ok(!route.includes('MishkatAssistant'));
for(const path of ['src/components/AttendancePanel.tsx','src/components/RolePreview.tsx','src/lib/attendance.functions.ts'])assert.ok(!readFileSync(path,'utf8').includes('aiDevelopment'),path+' must not offer retired grant');
const retirementAccess=readFileSync('src/lib/attendance.server.ts','utf8');
assert.ok(retirementAccess.includes("parsed.filter(p=>p!=='milestoneMessages'&&p!=='aiDevelopment')"));
assert.ok(retirementAccess.includes("return p!=='milestoneMessages'&&p!=='aiDevelopment'&&"));
const retiredSource=readFileSync('src/lib/assistant.functions.ts','utf8');
assert.ok(!['fetch(', 'cloudflare:workers', 'database(', 'MISHKAT_AI_API_KEY'].some(token=>retiredSource.includes(token)));
const retiredJs=ts.transpileModule(retiredSource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const schemaStub=new Proxy({}, {get(){return ()=>schemaStub;}});
const retiredModule={exports:{},require:name=>{if(name==='zod')return {z:schemaStub};if(name==='@tanstack/react-start')return {createServerFn:()=>{const chain={validator:()=>chain,handler:fn=>fn};return chain;}};throw Error('Unexpected retired dependency: '+name);}};
vm.runInNewContext(retiredJs,retiredModule);
for(const name of ['assistantStatus','askMishkat','developmentAlerts','developmentRequests','submitDevelopment','markDevelopmentPrepared','decideDevelopment'])await assert.rejects(()=>retiredModule.exports[name](),/Feature retired/);
console.log('Stage 02: assistant absent from production route, permission retired, all seven legacy handlers fail closed without network or database');
