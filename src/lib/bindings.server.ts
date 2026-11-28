import { env } from 'cloudflare:workers';
import type { D1Database } from '@cloudflare/workers-types';
export function bindings(){return env as {DB?:D1Database;MISHKAT_OWNER_CODE?:string;MISHKAT_OWNER_USERNAME?:string};}
