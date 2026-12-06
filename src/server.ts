import {secureResponse} from './lib/security-headers';
import {publicPage,publicPaths} from './lib/public-seo';
import {env} from 'cloudflare:workers';
import {readPalette,readLayout} from './lib/palette-store.server';
import {defaultPalette} from './lib/palettes';
import {requestComplex,runInComplex} from './lib/complex-scope.server';
import { createStartHandler, defaultStreamHandler, handleStartError } from '@tanstack/react-start/server';
import { createServerEntry } from '@tanstack/react-start/server-entry';

const startHandler = createStartHandler(defaultStreamHandler);
export default createServerEntry({
  async fetch(request, opts) {
    const handle=async()=>{
    try {
      // M101: deny requests for deployment secrets and repository metadata.
      let protectedPath=new URL(request.url).pathname;
      try {
        for(let i=0;i<4;i++){const decoded=decodeURIComponent(protectedPath);if(decoded===protectedPath)break;protectedPath=decoded;}
      } catch {return new Response(null,{status:404,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});}
      if(protectedPath.replace(/\\/g,'/').split('/').some(part=>/^(?:\.git|\.env(?:\..*)?|\.dev\.vars(?:\..*)?)$/i.test(part))||/%[0-9a-f]{2}/i.test(protectedPath))return new Response(null,{status:404,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}});
      // Google requires the exact .html URL without the static asset HTML redirect.
      if(new URL(request.url).pathname==='/googlea386f87ff77e3972.html'&&(request.method==='GET'||request.method==='HEAD'))return new Response(request.method==='HEAD'?null:"google-site-verification: googlea386f87ff77e3972.html",{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff'}});
      const publicUrl=new URL(request.url);
      const publicResponse=publicPage(request);if(publicResponse)return publicResponse;
      // Public crawler resources must not depend on SSR, sessions, or database availability.
      if((request.method==='GET'||request.method==='HEAD')&&['/sitemap.xml','/sitemap.xml/','/robots.txt','/robots.txt/'].includes(publicUrl.pathname)){
        const sitemap=publicUrl.pathname.startsWith('/sitemap.xml');
        const origin=publicUrl.origin;
        const xmlOrigin=origin.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
        const body=sitemap?'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+publicPaths.map(path=>'  <url><loc>'+xmlOrigin+path+'</loc></url>').join('\n')+'\n</urlset>\n':'User-agent: *\nAllow: /\nDisallow: /_serverFn/\nDisallow: /*?complex=\n\nSitemap: '+origin+'/sitemap.xml\n';
        return new Response(request.method==='HEAD'?null:body,{status:200,headers:{'Content-Type':sitemap?'application/xml; charset=utf-8':'text/plain; charset=utf-8','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
      }
      const scope=await requestComplex(request);if(!scope)return new Response('Invalid complex',{status:400});const response=await runInComplex(scope,()=>startHandler(request,opts));const headers=new Headers(response.headers);headers.set('Referrer-Policy','same-origin');
      const url=new URL(request.url),rpc=request.headers.has('x-tsr-serverFn')||url.pathname.startsWith('/_serverFn/'),session=/(?:^|;\s*)mishkat_session=/.test(request.headers.get('cookie')??''),html=(headers.get('Content-Type')??'').includes('text/html'),publicHome=url.pathname==='/'&&!url.search&&!session&&!rpc&&response.status===200;
      if(rpc||session||html&&url.search){headers.set('Cache-Control','no-store');}
      if(rpc||session||html&&!publicHome){headers.set('X-Robots-Tag','noindex, nofollow');}
      else if(html&&publicHome){headers.set('X-Robots-Tag','index, follow');headers.append('Link','<'+url.origin+'/>; rel="canonical"');}
      const output=new Response(response.body,{status:response.status,statusText:response.statusText,headers});
      const token=(env as {MISHKAT_GOOGLE_VERIFICATION?:string}).MISHKAT_GOOGLE_VERIFICATION?.trim();
      if(html&&!rpc&&request.method==='GET'){let palette=defaultPalette,layout='classic';try{palette=await readPalette(scope);layout=await readLayout(scope);}catch{ /* Public home remains available during storage outages. */ }let markup=await output.text();markup=markup.replace(/<head(?:\s[^>]*)?>/i,head=>head+'<script>document.documentElement.dataset.mishkatPalette='+JSON.stringify(palette)+';document.documentElement.dataset.mishkatLayout='+JSON.stringify(layout)+'</script>');if(publicHome&&token&&/^[A-Za-z0-9_-]{10,250}$/.test(token))markup=markup.replace('</head>','<meta name="google-site-verification" content="'+token+'"></head>');headers.delete('Content-Length');headers.set('Cache-Control','no-store');return new Response(markup,{status:response.status,statusText:response.statusText,headers});}
      return output;
    } catch (error) {
      // M107: do not print exception messages, stack traces or request contents.
      console.error('Mishkat runtime: request failed');
      const handled=await handleStartError(error);
      return handled.status<500?handled:new Response('Internal server error',{status:500,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}});
    }
    };
    return secureResponse(request,await handle());
  },
});
