import {requestComplex,runInComplex} from './lib/complex-scope.server';
import { createStartHandler, defaultStreamHandler, handleStartError } from '@tanstack/react-start/server';
import { createServerEntry } from '@tanstack/react-start/server-entry';

const startHandler = createStartHandler(defaultStreamHandler);
export default createServerEntry({
  async fetch(request, opts) {
    try {
      const scope=await requestComplex(request);if(!scope)return new Response('Invalid complex',{status:400});const response=await runInComplex(scope,()=>startHandler(request,opts));const headers=new Headers(response.headers);headers.set('Referrer-Policy','same-origin');if(request.headers.has('x-tsr-serverFn')||new URL(request.url).pathname.startsWith('/_serverFn/'))headers.set('Cache-Control','no-store');return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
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
