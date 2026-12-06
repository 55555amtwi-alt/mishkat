import {secureResponse} from './lib/security-headers';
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
      if((env as {MISHKAT_ENVIRONMENT?:string}).MISHKAT_ENVIRONMENT!=='preview')return new Response('Preview configuration missing',{status:503,headers:{'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}});
      const previewUrl=new URL(request.url);
      if(previewUrl.pathname==='/preview-message-disabled')return new Response(request.method==='HEAD'?null:'بيئة اختبار — الإرسال الخارجي متوقف',{headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}});
      if(previewUrl.pathname==='/robots.txt'||previewUrl.pathname==='/robots.txt/')return new Response(request.method==='HEAD'?null:'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}});
      if(previewUrl.pathname==='/sitemap.xml'||previewUrl.pathname==='/sitemap.xml/'||previewUrl.pathname.startsWith('/googlea386f87ff77e3972.html'))return new Response(request.method==='HEAD'?null:'Not available in preview',{status:404,headers:{'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}});
      const scope=await requestComplex(request);if(!scope)return new Response('Invalid complex',{status:400});const response=await runInComplex(scope,()=>startHandler(request,opts));const headers=new Headers(response.headers);headers.set('Referrer-Policy','same-origin');
      const url=new URL(request.url),rpc=request.headers.has('x-tsr-serverFn')||url.pathname.startsWith('/_serverFn/'),session=/(?:^|;\s*)mishkat_session=/.test(request.headers.get('cookie')??''),html=(headers.get('Content-Type')??'').includes('text/html');
      if(rpc||session||html&&url.search){headers.set('Cache-Control','no-store');}
      headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');

      const output=new Response(response.body,{status:response.status,statusText:response.statusText,headers});
      if(html&&!rpc&&request.method==='GET'){let palette=defaultPalette,layout='classic';try{palette=await readPalette(scope);layout=await readLayout(scope);}catch{ /* Public home remains available during storage outages. */ }let markup=await output.text();markup=markup.replace(/<head(?:\s[^>]*)?>/i,head=>head+'<script>document.documentElement.dataset.mishkatPalette='+JSON.stringify(palette)+';document.documentElement.dataset.mishkatLayout='+JSON.stringify(layout)+'</script>');headers.delete('Content-Length');headers.set('Cache-Control','no-store');return new Response(markup,{status:response.status,statusText:response.statusText,headers});}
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
