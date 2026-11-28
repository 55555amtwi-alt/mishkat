export function canAsk(role:string){return ['owner','supervisor','teacher'].includes(role);}
export function canRequest(role:string,permissions:string[]){return role==='owner'||role==='supervisor'&&permissions.includes('aiDevelopment');}
export function safeQuestion(value:string){return !/(?:[0-9٠-٩۰-۹][\s+().-]*){8,}|\bsk-[A-Za-z0-9_-]{12,}|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value);}
export function validPreparedRef(value:string){return /^https:\/\/github\.com\/55555amtwi-alt\/mishkat\/pull\/[1-9][0-9]*$/.test(value);}
