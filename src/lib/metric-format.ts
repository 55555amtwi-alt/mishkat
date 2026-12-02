// Only explicit statistical values are animated. Preserve the exact final display.
const western=(s:string)=>s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776));
export function metricFormat(value:string|number){
 const raw=String(value),normalized=western(raw),match=normalized.match(/^(-?\d+(?:[.٫]\d+)?)([%٪]?)$/);
 if(!match)return null;
 const target=Number(match[1].replace('٫','.'));if(!Number.isFinite(target))return null;
 const decimals=match[1].split(/[.٫]/)[1]?.length??0,arabic=/[٠-٩]/.test(raw),persian=/[۰-۹]/.test(raw);
 return {target,frame(n:number){if(n===target)return raw;let s=n.toFixed(decimals);if(raw.includes('٫'))s=s.replace('.','٫');if(arabic||persian)s=s.replace(/\d/g,d=>String.fromCharCode((arabic?1632:1776)+Number(d)));return s+match[2];}};
}
