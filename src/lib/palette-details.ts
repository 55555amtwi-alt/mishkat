import data from './palette-tokens.json';
export type Mode='light'|'dark';
type TokenKey=keyof typeof data.p11.light;
export function paletteTokens(id:string,mode:Mode){return (data[id as keyof typeof data]??data.p11)[mode];}
export const brandRoles:[string,TokenKey][]=[
 ['خلفية الموقع وشاشة التحميل','bg'],['البطاقات والشريط العلوي والسفلي','panel'],['الشعار والأرقام والأيقونة النشطة والأزرار','accent'],['النص والعناوين','ink'],['النص الثانوي والتلميحات','muted'],['الحدود والفواصل','line'],['حقول الكتابة والبحث','input'],['خلفية المرور على العناصر','hover'],['خلفية العنصر المحدد','soft'],['نص الزر الأساسي','on-accent'],['نهاية تدرج اللون الأساسي','accent-end']
];
export const semantic={
 light:{success:'#246347',danger:'#A52B39',present:'#145C36',presentBg:'#DFF3E6',presentLine:'#268052',absent:'#92252E',absentBg:'#FCE4E6',absentLine:'#B23B45',late:'#80500A',lateBg:'#FFEDC5',lateLine:'#A36B16',excused:'#285840',excusedBg:'#E2EEE4',excusedLine:'#527C64',milestone:'#563281',milestoneBg:'#EEE5FA',milestoneLine:'#8961B6'},
 dark:{success:'#9BE5B5',danger:'#FFB5BC',present:'#9AF0BA',presentBg:'#153E32',presentLine:'#54B77A',absent:'#FFB9BB',absentBg:'#482C3A',absentLine:'#D77780',late:'#FFDC9B',lateBg:'#463922',lateLine:'#CBA454',excused:'#C8EDCF',excusedBg:'#25483A',excusedLine:'#79B694',milestone:'#D8C0FF',milestoneBg:'#342D50',milestoneLine:'#AC8DE1'}
};
export const semanticRoles:[string,keyof typeof semantic.light][]=[['نجاح العملية','success'],['خطأ العملية والحقل','danger'],['حضور — نص','present'],['حضور — خلفية','presentBg'],['حضور — حدود','presentLine'],['غياب — نص','absent'],['غياب — خلفية','absentBg'],['غياب — حدود','absentLine'],['تأخر — نص','late'],['تأخر — خلفية','lateBg'],['تأخر — حدود','lateLine'],['عذر — نص','excused'],['عذر — خلفية','excusedBg'],['عذر — حدود','excusedLine'],['مرحلية — نص','milestone'],['مرحلية — خلفية','milestoneBg'],['مرحلية — حدود','milestoneLine']];

// Only the default petrol identity changes semantic colors. Other themes retain their own previous appearance.
export const p11Semantic={
  "light": {
    "danger": "#9A2C20",
    "absent": "#9A2C20",
    "absentBg": "#F4EDE1",
    "absentLine": "#A64B35",
    "milestone": "#38546A",
    "milestoneBg": "#E5EDF1",
    "milestoneLine": "#658397"
  },
  "dark": {
    "danger": "#FFAA91",
    "absent": "#FFAA91",
    "absentBg": "#3D2C25",
    "absentLine": "#C27E59",
    "milestone": "#C3DAE8",
    "milestoneBg": "#293D49",
    "milestoneLine": "#87A9BE"
  }
} as const;
export function semanticFor(id:string,mode:Mode){return id==='p11'?{...semantic[mode],...p11Semantic[mode]}:semantic[mode];}
