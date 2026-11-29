export const siteLayouts=[{id:'classic',name:'الكلاسيكي',description:'التصميم الحالي ببطاقات مستديرة ومساحات متوازنة'},{id:'modern',name:'العصري',description:'بطاقات واسعة وناعمة وأزرار بارزة'},{id:'compact',name:'العملي',description:'مساحات أقل وقوائم أكثر كثافة لتسهيل الرصد'},{id:'minimal',name:'البسيط',description:'حدود هادئة وبطاقات مرتبة وقوائم رأسية'}] as const;
export type SiteLayout=typeof siteLayouts[number]['id'];
export function validLayout(x:unknown):x is SiteLayout{return siteLayouts.some(l=>l.id===x);}
export function resolveLayout(x:unknown,fallback:unknown='classic'):SiteLayout{return validLayout(x)?x:validLayout(fallback)?fallback:'classic';}
export function canCustomize(role:string,appointed:boolean){return role==='owner'||(role==='supervisor'&&appointed);}
export function canCustomizeTarget(owner:boolean,current:string,target:string){return owner||target===current;}

export function canViewDesign(role:string){return role==='owner'||role==='supervisor'||role==='teacher'||role==='student';}
