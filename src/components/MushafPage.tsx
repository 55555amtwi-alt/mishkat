import {useState} from 'react';
const source='https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/';
export function MushafPage({page}:{page:number}){
 const [failed,setFailed]=useState(false);
 const url=source+String(page).padStart(3,'0')+'.svg';
 return <figure className="mushaf-page"><figcaption>صفحة {page} · مصحف المدينة النبوية، رواية حفص عن عاصم</figcaption>{!failed?<img loading="lazy" referrerPolicy="no-referrer" src={url} alt={'صفحة المصحف رقم '+page} onError={()=>setFailed(true)}/>:<p>تعذر تحميل الصفحة. <a href={url} target="_blank" rel="noreferrer">فتح الصورة</a></p>}<small>طبعة مجمع الملك فهد لطباعة المصحف الشريف — الصور المتجهية من Quranpedia / Quran.ws.</small><a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noreferrer">المصدر الرسمي للطبعة</a></figure>;
}
