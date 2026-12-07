// Owner-authorized retirement. Keep legacy RPCs fail-closed for stale clients.
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
const id=z.string().uuid();
const retired=():never=>{throw Error('Feature retired');};
type RequestRow={id:string;requester_id:string;requester_name:string;description:string;created_at:number;state:'submitted'|'prepared'|'approved'|'rejected';prepared_ref:string|null;prepared_sha:string|null;prepared_at:number|null;decision_at:number|null;decision_note:string|null};
export const assistantStatus=createServerFn({method:'GET'}).handler(async():Promise<{canRequest:boolean;owner:boolean;aiConfigured:boolean}>=>retired());
export const askMishkat=createServerFn({method:'POST'}).validator(z.object({question:z.string().trim().min(2).max(1200),useAI:z.boolean()})).handler(async():Promise<{answer:string;source:'guide'|'ai'}>=>retired());
export const developmentAlerts=createServerFn({method:'GET'}).handler(async():Promise<{id:string;state:string}[]>=>retired());
export const developmentRequests=createServerFn({method:'GET'}).handler(async():Promise<RequestRow[]>=>retired());
export const submitDevelopment=createServerFn({method:'POST'}).validator(z.string().trim().min(10).max(1500)).handler(async():Promise<boolean>=>retired());
export const markDevelopmentPrepared=createServerFn({method:'POST'}).validator(z.object({id,ref:z.string().max(200),sha:z.string().regex(/^[a-f0-9]{40}$/)})).handler(async():Promise<boolean>=>retired());
export const decideDevelopment=createServerFn({method:'POST'}).validator(z.object({id,decision:z.enum(['approved','rejected']),note:z.string().trim().max(500),sha:z.string().regex(/^[a-f0-9]{40}$/).nullable()})).handler(async():Promise<boolean>=>retired());
