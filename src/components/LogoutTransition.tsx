import {useEffect,useRef} from 'react';
import {animateLogoutTransition} from '../lib/logout-transition-motion';
import '../m20-logout-transition.css';

export function LogoutTransition(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return animateLogoutTransition(root.current);},[]);
 return <div ref={root} className="m20-logout-confirmation" role="status" aria-live="polite" aria-atomic="true">
  <span className="m20-logout-symbol" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" focusable="false"><circle cx="24" cy="24" r="21"/><path pathLength="1" d="M14 24l7 7 14-15"/></svg></span>
  <span className="m20-logout-copy"><strong>تم تسجيل الخروج بنجاح</strong><small>يمكنك تسجيل الدخول مجددًا.</small></span>
 </div>;
}
