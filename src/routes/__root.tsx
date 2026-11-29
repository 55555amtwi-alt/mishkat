import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {Outlet,createRootRouteWithContext,HeadContent,Scripts} from '@tanstack/react-router';
import type {ReactNode} from 'react';
import {appearanceBootstrap} from '../lib/appearance';
import {PwaRegistration} from '../components/InstallApp';
import css from '../styles.css?url';
export const Route=createRootRouteWithContext<{queryClient:QueryClient}>()({
 head:()=>({meta:[{charSet:'utf-8'},{name:'viewport',content:'width=device-width, initial-scale=1'},{title:'مشكاة | منصة تحفيظ القرآن الكريم'},{name:'description',content:'مشكاة منصة تحفيظ القرآن الكريم لإدارة الحلقات والجهات القرآنية ومتابعة الحضور والتسميع والحفظ والمراجعة والمرحليات والتقارير لأولياء الأمور.'},{name:'referrer',content:'same-origin'},{name:'theme-color',content:'#F5EFE3'},{name:'apple-mobile-web-app-capable',content:'yes'}],links:[{rel:'stylesheet',href:css},{rel:'icon',href:'/assets/mishkat-mark.png'},{rel:'manifest',href:'/manifest.webmanifest'},{rel:'apple-touch-icon',href:'/assets/mishkat-icon-192.png'}]}),
 shellComponent:Shell,component:Root,
 notFoundComponent:()=> <main className="fallback"><h1>الصفحة غير موجودة</h1><a href="/">العودة إلى مشكاة</a></main>,
 errorComponent:()=> <main className="fallback"><h1>تعذر تحميل الصفحة</h1><a href="/">إعادة المحاولة</a></main>
});
function Shell({children}:{children:ReactNode}){return <html lang="ar" dir="rtl" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:appearanceBootstrap}}/><HeadContent/><script dangerouslySetInnerHTML={{__html:"document.querySelector('meta[name=theme-color]')?.setAttribute('content',document.documentElement.dataset.mishkatAppearance==='dark'?'#102721':'#F5EFE3')"}}/></head><body>{children}<Scripts/></body></html>}
function Root(){const {queryClient}=Route.useRouteContext();return <QueryClientProvider client={queryClient}><PwaRegistration/><Outlet/></QueryClientProvider>}
