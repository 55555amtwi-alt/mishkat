import {env} from 'cloudflare:workers';
import {requestComplex,runInComplex} from './lib/complex-scope.server';
import { createStartHandler, defaultStreamHandler, handleStartError } from '@tanstack/react-start/server';
import { createServerEntry } from '@tanstack/react-start/server-entry';

const startHandler = createStartHandler(defaultStreamHandler);
export default createServerEntry({
  async fetch(request, opts) {
    try {
      // Google requires the exact .html URL without the static asset HTML redirect.
      if(new URL(request.url).pathname==='/googlea386f87ff77e3972.html'&&(request.method==='GET'||request.method==='HEAD'))return new Response(request.method==='HEAD'?null:"google-site-verification: googlea386f87ff77e3972.html",{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff'}});
      const scope=await requestComplex(request);if(!scope)return new Response('Invalid complex',{status:400});const response=await runInComplex(scope,()=>startHandler(request,opts));const headers=new Headers(response.headers);headers.set('Referrer-Policy','same-origin');
      const url=new URL(request.url),rpc=request.headers.has('x-tsr-serverFn')||url.pathname.startsWith('/_serverFn/'),session=/(?:^|;\s*)mishkat_session=/.test(request.headers.get('cookie')??''),html=(headers.get('Content-Type')??'').includes('text/html'),publicHome=url.pathname==='/'&&!url.search&&!session&&!rpc&&response.status===200;
      if(rpc||session||html&&url.search){headers.set('Cache-Control','no-store');}
      if(rpc||session||html&&!publicHome){headers.set('X-Robots-Tag','noindex, nofollow');}
      else if(html&&publicHome){headers.set('X-Robots-Tag','index, follow');headers.append('Link','<'+url.origin+'/>; rel="canonical"');}
      const output=new Response(response.body,{status:response.status,statusText:response.statusText,headers});
      const token=(env as {MISHKAT_GOOGLE_VERIFICATION?:string}).MISHKAT_GOOGLE_VERIFICATION?.trim();
      if(html&&publicHome&&token&&/^[A-Za-z0-9_-]{10,250}$/.test(token)){const markup=await output.text();headers.delete('Content-Length');return new Response(markup.replace('</head>','<meta name="google-site-verification" content="'+token+'"></head>'),{status:response.status,statusText:response.statusText,headers});}
      return output;
    } catch (error) {
      if (error instanceof Error) {
        console.error('Mishkat runtime:', error.name, error.message, error.stack);
      } else {
        console.error('Mishkat runtime: non-Error thrown');
      }
      return handleStartError(error);
    }
  },
});
