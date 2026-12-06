// Quote every CSV cell and neutralize untrusted text that a spreadsheet may interpret as a formula.
export function safeCsvCell(value:unknown):string{
 let text=String(value??'');
 if(typeof value!=='number'&&(/^[\t\r\n]/.test(text)||/^[\s\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]*[=+\-@＝＋－＠]/u.test(text)))text="'"+text;
 return '"'+text.replaceAll('"','""')+'"';
}
