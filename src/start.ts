import {createStart,createCsrfMiddleware} from '@tanstack/react-start';
import type {CustomFetch} from '@tanstack/react-start';
const csrf=createCsrfMiddleware({filter:ctx=>ctx.handlerType==='serverFn'});
const scopedFetch:CustomFetch=(url,init)=>{
 const headers=new Headers(init?.headers);
 if(typeof window!=='undefined')headers.set('x-mishkat-complex',new URL(window.location.href).searchParams.get('complex')??'main');
 return fetch(url,{...init,headers});
};
export const startInstance=createStart(()=>({requestMiddleware:[csrf],serverFns:{fetch:scopedFetch}}));
