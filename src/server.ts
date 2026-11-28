import {requestComplex,runInComplex} from './lib/complex-scope.server';
import { createStartHandler, defaultStreamHandler, handleStartError } from '@tanstack/react-start/server';
import { createServerEntry } from '@tanstack/react-start/server-entry';

const startHandler = createStartHandler(defaultStreamHandler);
export default createServerEntry({
  async fetch(request, opts) {
    try {
      const scope=await requestComplex(request);if(!scope)return new Response('Invalid complex',{status:400});return await runInComplex(scope,()=>startHandler(request,opts));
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
