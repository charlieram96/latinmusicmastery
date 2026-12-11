import type {QuizQuestion} from '@/types/modules'

/** Presentation only: never rewrite IDs, answers, meters, pitches or audio timing. */
export function durationLanguage(text:string,locale:string='es',bare=false):string{
 if(typeof text!=='string')return text
 const es=locale==='es'
 const integers=es?['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve']:['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty']
 const integer=(n:number):string=>integers[n]??(n<100?((es?['','','veinte','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa']:['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'])[Math.floor(n/10)]+(n%10?(es?' y ':'-')+integer(n%10):'')):String(n))
 const duration=(n:number):string|undefined=>{
  if(!Number.isFinite(n)||n<0||n>=100||!Number.isInteger(n*256))return undefined
  const whole=Math.floor(n);let rest=n-whole
  let result=whole?(es?(whole===1?'un tiempo':integer(whole)+' tiempos'):integer(whole)+(whole===1?' beat':' beats')):''
  for(const [part,spanish,english] of [[.5,'medio tiempo','half a beat'],[.25,'un cuarto de tiempo','one quarter of a beat'],[.125,'un octavo de tiempo','one eighth of a beat'],[.0625,'un dieciseisavo de tiempo','one sixteenth of a beat'],[.03125,'un treintaidosavo de tiempo','one thirty-second of a beat'],[.015625,'un sesentaicuatroavo de tiempo','one sixty-fourth of a beat'],[.0078125,'un ciento veintiochoavo de tiempo','one hundred twenty-eighth of a beat'],[.00390625,'un doscientos cincuentaiseisavo de tiempo','one two hundred fifty-sixth of a beat']] as const){
   if(rest<part)continue
   rest-=part
   if(part===.5&&whole){result=es?result+' y medio':integer(whole)+' and a half beats';continue}
   result+=(result?(es?' más ':' plus '):'')+(es?spanish:english)
  }
  return result||(es?'cero tiempos':'zero beats')
 }
 const fraction:Record<string,number>={'½':.5,'¼':.25,'¾':.75,'⅛':.125,'⅜':.375,'⅝':.625,'⅞':.875}
 const key=(s:string)=>{const m=s.match(/^(\d*)\s*([½¼¾⅛⅜⅝⅞])$/);return m?String(Number(m[1]||0)+fraction[m[2]]):s.replace(',','.')}
 const value=(s:string)=>duration(Number(key(s)))
 // A whole numeric choice is a duration only when its question asks about duration.
 if(bare&&/^\d+(?:[.,]\d+)?$/.test(text.trim())){const n=Number(key(text.trim()));if(Number.isInteger(n)&&n<100)return integer(n);return value(text.trim())??text}
 text=text.replace(/(?<![\w./])((?:\d+(?:[.,]\d+)?)|(?:\d*\s*[½¼¾⅛⅜⅝⅞]))\s*(tiempos?|pulsos?|beats?)(?!\w)/g,(all,n)=>value(n)??all)
 text=text.replace(/\b1[.,]5 negras\b/g,'una negra y media').replace(/\b1\.5 quarter notes\b/g,'one and a half quarter notes')
 text=text.replace(/1[.,]5 \+ 0[.,]5 = 2 negras\./g,'Una negra con puntillo más una corchea equivalen a dos negras.').replace(/1\.5 \+ 0\.5 = 2 quarter notes\./g,'A dotted quarter note plus an eighth note equal two quarter notes.')
 return text
}
export function assessmentDurationLanguage(q:QuizQuestion,locale:string):QuizQuestion{
 const rhythmic=/tiempo|duraci[oó]n|dura\b|puntillo|negras?|corcheas?|beats?|duration|dotted|quarter note/i.test(q.question)
 const options=q.options as {choices?:{id:string;text:string}[]}|null
 return {...q,question:durationLanguage(q.question,locale),explanation:q.explanation?durationLanguage(q.explanation,locale):q.explanation,
 ...(options?.choices?{options:{...options,choices:options.choices.map(c=>({...c,text:durationLanguage(c.text,locale,rhythmic)}))}}:{})}
}
