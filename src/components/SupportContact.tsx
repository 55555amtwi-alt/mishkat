import {SUPPORT_EMAIL,SUPPORT_MAILTO} from '../lib/support-contact';

// Public support contact only; do not append session, account or organization data.
export function SupportContact(){
 return <a className="support-link footer-support" href={SUPPORT_MAILTO} aria-describedby="footer-contact-privacy"><svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg><span>الدعم والتواصل</span><small dir="ltr" className="support-email">{SUPPORT_EMAIL}</small></a>;
}
