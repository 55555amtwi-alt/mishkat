// M104: enforce low-risk baseline; stricter script policy is report-only until nonce support is validated.
export function secureResponse(request:Request,response:Response){
 const headers=new Headers(response.headers);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('X-Frame-Options','DENY');
 headers.set('Referrer-Policy','same-origin');
 headers.set('Permissions-Policy','payment=(), usb=()');
 if(new URL(request.url).protocol==='https:')headers.set('Strict-Transport-Security','max-age=31536000');
 // Preserve any stricter policy already supplied by the framework.
 headers.append('Content-Security-Policy',"object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; script-src-attr 'none'");
 if((headers.get('Content-Type')??'').includes('text/html')){
  headers.set('Content-Security-Policy-Report-Only',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; media-src 'self' https: blob:; connect-src 'self' https:; worker-src 'self' blob:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
 }
 // Defense in depth: early returns and public routes must not cache session-bearing or RPC traffic.
 const url=new URL(request.url),rpc=request.headers.has('x-tsr-serverFn')||url.pathname.startsWith('/_serverFn/'),session=/(?:^|;\s*)mishkat_session=/.test(request.headers.get('cookie')??'');
 if(rpc||session){headers.set('Cache-Control','private, no-store');headers.set('X-Robots-Tag','noindex, nofollow');}
 else if(response.status>=400||headers.has('Set-Cookie'))headers.set('Cache-Control','no-store');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
