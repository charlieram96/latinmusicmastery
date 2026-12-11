import { drawingAnswer } from './rhythm-drawing'
export type PracticeActivity = {
 id:string; template:string; title:string; title_es:string; instruction:string; instruction_es:string;
 meter?:number[]; measures?:number; meterMode?:'compose'|'barlines'|'conduct'|'equivalence'; routine:number; sequence?:number[]; notes?:string[]; rest?:boolean; audio_url?:string; image_url?:string;
}
export const figureNames = ['Redonda','Blanca','Negra','Corchea','Semicorchea','Fusa','Semifusa','Garrapatea','Semigarrapatea']
export const figureNamesEn = ['Whole note','Half note','Quarter note','Eighth note','Sixteenth note','Thirty-second note','Sixty-fourth note','128th note','256th note']
export const practiceTemplates = [
 ['reading-sing','Escribe y canta ocho compases','Name and sing eight measures'],
 ['dotted-workshop','El puntillo: desglosa y completa','Dotted notes: split and complete'],
 ['compound-workshop','6/8 y comparación con 3/4','6/8 and comparison with 3/4'],
 ['metric-unit-pair','Unidades métricas: dos rutinas en una página','Metric units: two routines on one page'],
 ['metric-units','Unidades métricas: escuchar y trazar','Metric units: listen and trace'],
 ['meter','Compases: construir, trazar y marcar','Measures: build, trace and conduct'],
 ['note-names','Escuchar y cantar notas','Listen and sing notes'],
 ['staff','Pentagrama: trazar, señalar y colorear','Staff: trace, mark and color'],
 ['clef','Clave de Sol y ubicación de notas','Treble clef and note positions'],
 ['ledger','Líneas adicionales y registros','Ledger lines and registers'],
 ['rhythm','Figuras y silencios: escritura guiada','Notes and rests: guided writing'],
 ['duration','Relaciones de duración: escritura','Duration relationships: writing'],
 ['trace','Trazar una figura o un silencio','Trace a note or rest'],
] as const
export function traceQuestion(index:number,rest=false){
 const name=figureNames[index],en=figureNamesEn[index]
 const parts=rest?(index===0?['whole-rest']:index===1?['half-rest']:index===2?['quarter-rest']:['rest-stem',...Array.from({length:index-2},(_,i)=>`rest-flag-${i+1}`)]):['head',...(index>0?['stem']:[]),...Array.from({length:Math.max(0,index-2)},(_,i)=>`flag-${i+1}`)]
 return {question_type:'text_answer' as const,question:`Draw ${rest?'the rest for ':''}${en.toLowerCase()}. Select its strokes and finish.`,question_es:`Dibuja ${rest?'el silencio de ':''}${name.toLowerCase()}. Selecciona sus trazos y pulsa Terminar.`,options:{presentation:'rhythm-drawing' as const,rest,templateIndex:index,answerLabel:rest?`${en} rest`:en},options_es:{answerLabel:rest?`Silencio de ${name.toLowerCase()}`:name},correct_answer:drawingAnswer(parts,!rest&&index>=2),explanation:`Use only the strokes for ${rest?'the rest for ':''}${en.toLowerCase()}.`,explanation_es:`Usa solamente los trazos de ${rest?'silencio de ':''}${name.toLowerCase()}.`}
}
export function validateActivities(value:unknown):asserts value is PracticeActivity[]{
 if(!Array.isArray(value)||value.length>60)throw Error('Invalid routines')
 const ids=new Set<string>()
 for(const a of value){
  if(!a||typeof a.id!=='string'||ids.has(a.id)||!practiceTemplates.some(t=>t[0]===a.template))throw Error('Invalid template')
  ids.add(a.id)
  for(const f of ['title','title_es','instruction','instruction_es'])if(typeof a[f]!=='string'||a[f].length>10000)throw Error('Invalid bilingual text')
  const limits:Record<string,number>={'reading-sing':3,'note-names':3,staff:0,clef:2,ledger:2,rhythm:4,duration:3,trace:8,meter:8,'metric-units':7,'metric-unit-pair':3,'dotted-workshop':0,'compound-workshop':0}
  if(!Number.isInteger(a.routine)||a.routine<0||a.routine>limits[a.template])throw Error('Invalid routine')
  if(a.meter&&(!Array.isArray(a.meter)||a.meter.length!==2||![2,3,4,6].includes(a.meter[0])||![1,2,4,8].includes(a.meter[1])))throw Error('Invalid meter')
  if(a.measures!==undefined&&(!Number.isInteger(a.measures)||a.measures<1||a.measures>8))throw Error('Invalid measure count')
  if(a.meterMode&&!['compose','barlines','conduct','equivalence'].includes(a.meterMode))throw Error('Invalid meter mode')
  if(a.sequence&&(!Array.isArray(a.sequence)||!a.sequence.length||a.sequence.length>9||a.sequence.some((n:unknown)=>!Number.isInteger(n)||Number(n)<0||Number(n)>8)))throw Error('Invalid figures')
  if(a.notes&&(!Array.isArray(a.notes)||!a.notes.length||a.notes.length>32||a.notes.some((n:unknown)=>typeof n!=='string'||!/^([A-G])([b#]{0,2})[0-8]$/.test(n))))throw Error('Invalid notes')
  for(const f of ['audio_url','image_url'])if(a[f]&&!(typeof a[f]==='string'&&(/^(https?:\/\/|\/local-course-assets\/)/).test(a[f])))throw Error('Invalid media URL')
 }
}
