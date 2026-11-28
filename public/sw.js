// Deliberately no Cache Storage: private student records and authenticated responses must never be cached here.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||r.mode!=='navigate'||u.origin!==self.location.origin||u.pathname!=='/')return;
 e.respondWith(fetch(r,{cache:'no-store'}).catch(()=>new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>مشكاة – دون اتصال</title><body style="background:#10243d;color:#fff;font:18px Tahoma,sans-serif;padding:32px;text-align:center"><h1>مشكاة</h1><p>لا يوجد اتصال بالإنترنت. بيانات الحساب غير متاحة دون اتصال. أعد المحاولة بعد عودة الشبكة.</p><a style="color:#d6b785" href="/">إعادة المحاولة</a></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}})));
});
