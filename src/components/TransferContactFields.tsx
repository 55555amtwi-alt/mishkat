export type TransferContact={identityNumber:string|null;phone:string|null};
export function TransferContactFields({contact}:{contact:TransferContact}){
 return <div className="transfer-contact-fields" role="group" aria-label="بيانات التحقق من الطالب"><div><small>رقم الهوية أو الجواز</small><b dir="ltr">{contact.identityNumber||'غير مسجل'}</b></div><div><small>جوال ولي الأمر</small><b dir="ltr">{contact.phone||'غير مسجل'}</b></div></div>;
}
