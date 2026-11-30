import {env} from 'cloudflare:workers';
import {readPalette,readLayout} from './lib/palette-store.server';
import {defaultPalette} from './lib/palettes';
import {requestComplex,runInComplex} from './lib/complex-scope.server';
import { createStartHandler, defaultStreamHandler, handleStartError } from '@tanstack/react-start/server';
import { createServerEntry } from '@tanstack/react-start/server-entry';

const startHandler = createStartHandler(defaultStreamHandler);
export default createServerEntry({
  async fetch(request, opts) {
    try {
      const previewUrl=new URL(request.url);
      if(previewUrl.pathname==='/robots.txt'||previewUrl.pathname==='/robots.txt/')return new Response(request.method==='HEAD'?null:'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}});
      if(previewUrl.pathname==='/sitemap.xml'||previewUrl.pathname==='/sitemap.xml/'||previewUrl.pathname.startsWith('/googlea386f87ff77e3972.html'))return new Response(request.method==='HEAD'?null:'Not available in preview',{status:404,headers:{'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}});
      // Google requires the exact .html URL without the static asset HTML redirect.
      if(new URL(request.url).pathname==='/googlea386f87ff77e3972.html'&&(request.method==='GET'||request.method==='HEAD'))return new Response(request.method==='HEAD'?null:"google-site-verification: googlea386f87ff77e3972.html",{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff'}});
      const publicUrl=new URL(request.url);
      // Public crawler resources must not depend on SSR, sessions, or database availability.
      if((request.method==='GET'||request.method==='HEAD')&&['/sitemap.xml','/sitemap.xml/','/robots.txt','/robots.txt/'].includes(publicUrl.pathname)){
        const sitemap=publicUrl.pathname.startsWith('/sitemap.xml');
        const origin=publicUrl.origin;
        const xmlOrigin=origin.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
        const body=sitemap?'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>'+xmlOrigin+'/</loc></url>\n</urlset>\n':'User-agent: *\nAllow: /\nDisallow: /_serverFn/\nDisallow: /*?complex=\n\nSitemap: '+origin+'/sitemap.xml\n';
        return new Response(request.method==='HEAD'?null:body,{status:200,headers:{'Content-Type':sitemap?'application/xml; charset=utf-8':'text/plain; charset=utf-8','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
      }
      const scope=await requestComplex(request);if(!scope)return new Response('Invalid complex',{status:400});const response=await runInComplex(scope,()=>startHandler(request,opts));const headers=new Headers(response.headers);headers.set('Referrer-Policy','same-origin');
      const url=new URL(request.url),rpc=request.headers.has('x-tsr-serverFn')||url.pathname.startsWith('/_serverFn/'),session=/(?:^|;\s*)mishkat_session=/.test(request.headers.get('cookie')??''),html=(headers.get('Content-Type')??'').includes('text/html'),publicHome=url.pathname==='/'&&!url.search&&!session&&!rpc&&response.status===200;
      if(rpc||session||html&&url.search){headers.set('Cache-Control','no-store');}
      headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');

      const output=new Response(response.body,{status:response.status,statusText:response.statusText,headers});
      const token=(env as {MISHKAT_GOOGLE_VERIFICATION?:string}).MISHKAT_GOOGLE_VERIFICATION?.trim();
      if(html&&!rpc&&request.method==='GET'){let palette=defaultPalette,layout='classic';try{palette=await readPalette(scope);layout=await readLayout(scope);}catch{ /* Public home remains available during storage outages. */ }let markup=await output.text();markup=markup.replace(/<head(?:\s[^>]*)?>/i,head=>head+'<script>document.documentElement.dataset.mishkatPalette='+JSON.stringify(palette)+';document.documentElement.dataset.mishkatLayout='+JSON.stringify(layout)+'</script>');if(false&&publicHome&&token&&/^[A-Za-z0-9_-]{10,250}$/.test(token))markup=markup.replace('</head>','<meta name="google-site-verification" content="'+token+'"></head>');headers.delete('Content-Length');headers.set('Cache-Control','no-store');return new Response(markup,{status:response.status,statusText:response.statusText,headers});}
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
