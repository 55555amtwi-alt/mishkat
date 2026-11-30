// Approximate client labels only; never retain the full user agent or IP.
export function loginClientMetadata(ua:string,ip:string){
 const device=/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)?'جهاز لوحي':/Mobile|iPhone|Android/i.test(ua)?'هاتف':/Windows|Macintosh|Linux|CrOS/i.test(ua)?'كمبيوتر':'غير معروف';
 const browser=/Edg(?:e|A|iOS)?\//i.test(ua)?'Edge':/OPR\//i.test(ua)?'Opera':/SamsungBrowser\//i.test(ua)?'Samsung Internet':/Firefox\/|FxiOS\//i.test(ua)?'Firefox':/Chrome\/|CriOS\//i.test(ua)?'Chrome':/Safari\//i.test(ua)?'Safari':'غير معروف';
 const v4=ip.split('.');let network='غير متاح';if(v4.length===4&&v4.every(x=>/^\d{1,3}$/.test(x)&&Number(x)<=255))network=v4.slice(0,3).join('.')+'.0/24';else if(/^[a-f0-9]{1,4}:[a-f0-9]{1,4}:[a-f0-9]{1,4}:/i.test(ip)&&/^[a-f0-9:]+$/i.test(ip))network=ip.split(':').slice(0,3).join(':')+'::/48';
 return {device,browser,network};
}
