import {env} from 'cloudflare:workers';
import {resolveOwnerUsername,reservedOwnerUsername} from './owner-identity';
export function ownerLoginName(){return resolveOwnerUsername((env as {MISHKAT_OWNER_USERNAME?:string}).MISHKAT_OWNER_USERNAME);}
export function isReservedOwnerUsername(username:string){return reservedOwnerUsername(username,ownerLoginName());}
