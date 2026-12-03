import {SUPPORT_EMAIL,SUPPORT_MAILTO} from '../lib/support-contact';
export function SupportLink({compact=false}:{compact?:boolean}){
 return <a className={'support-link'+(compact?' support-link-compact':'')} href={SUPPORT_MAILTO}><svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg><span>{compact?'الدعم والتواصل':'راسلنا عبر البريد الإلكتروني'}</span></a>;
}
export function SupportContact(){
 return <section className="support-contact" aria-label="الدعم والتواصل"><span className="support-eyebrow">نحن هنا لمساعدتك</span><h2>الدعم والتواصل</h2><p>يسعدنا استقبال استفساراتكم ومقترحاتكم ومساعدتكم في استخدام منصة مِشْكَاة.</p><a className="support-email" href={SUPPORT_MAILTO} dir="ltr">{SUPPORT_EMAIL}</a><SupportLink/><small>حفاظًا على خصوصيتكم، لا ترسلوا رموز الدخول أو بيانات الطلاب الشخصية عبر البريد.</small></section>;
}
