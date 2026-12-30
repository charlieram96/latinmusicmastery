import type {QuizQuestion} from '@/types/modules'
import {markedTempoBpm} from './course-tempo'
import {mergePracticeQuestions} from './practice-policy'
type Localized={es:string;en:string}
export type CourseQuestion={pairs?:{left:Localized;right:Localized}[];sequence?:Localized[];traceSymbol?:string;question_es:string;question_en:string;explanation_es:string;explanation_en:string;choices:{es:string;en:string}[];correct:number;writing?:{meter:string;pitch:string;dur:number;mark?:'staccato'|'tenuto'|'accent';label_es:string;label_en:string};metronome?:{meter?:string;irregular?:boolean;bpm:number;readingDurations?:number[];beatsPerBar?:number;beatTimes?:number[]};audio_url?:string;image_url?:string;sourcePage?:number|null;evidence?:string}
function namedMeter(prompt:string){
 const meters=new Set(prompt.match(/\b\d+\/(?:2|4|8|16|32)\b/g))
 return meters.size===1?[...meters][0]:undefined
}
function options(q:CourseQuestion,language:'es'|'en'){
 const meter=q.metronome?.meter??(q.metronome?namedMeter(q.question_es):undefined)
 // In tempo identification clips the authored term is stored in the answer
 // rather than a score row. Keep the source BPM and recorded beat times intact.
 const playbackBpm=q.audio_url?.includes('/solfeo/reading-expression/')
   ?markedTempoBpm(q.choices?.[q.correct]?.es):undefined
 if(q.pairs)return {pairs:q.pairs.map((pair,i)=>({id:String(i),left:pair.left[language],right:pair.right[language]}))}
 if(q.sequence)return {items:q.sequence.map((step,i)=>({id:String(i),text:step[language],correctPosition:i}))}
 return {
  ...(q.traceSymbol?{presentation:'symbol-trace',symbol:q.traceSymbol}:{}),
  ...(q.writing?{presentation:'staff-note-drawing',meter:q.writing.meter,withArticulation:!!q.writing.mark,answerLabel:language==='es'?q.writing.label_es:q.writing.label_en}:{}),
  ...(q.metronome?{metronome:{
    ...q.metronome,
    ...(playbackBpm ? {playbackBpm} : {}),
    // Older recordings specify only the number of beats. Use only a single
    // explicitly stated meter, never the answers to a recognition question.
    ...(meter ? {meter} : {}),
    ...(q.audio_url?.includes('/solfeo/tuplets/') ? {irregular:true} : {}),
  }}:{}),
  choices:q.choices.map((c,j)=>({id:String(j),text:c[language]}))
 }
}
// The two imported tuplet banks share six prompts. Keep the introductory
// concept in 5.6 and the octuplet/nonuplet models with the in-depth class 5.8.
const advancedTuplets=new Set([
 'Observa el octosillo del segundo compás de 6/8. ¿Qué espacio ocupa el grupo completo?',
 'Observa el segundo compás de 4/4. ¿Qué duración total tienen las nueve semicorcheas bajo el arco?',
 'Escucha tres compases de 4/4, con cuatro tiempos de negra por compás. En los dos primeros tiempos del segundo compás, ¿qué grupo escuchas?',
 '¿Qué indica el arco con el número ocho sobre un octosillo?',
 'Al pasar de figuras regulares a un novesillo, ¿qué debes conservar?',
])
export function courseQuestions(book:{id:string;questions?:CourseQuestion[]},locale:string):QuizQuestion[]{
 const es=locale==='es'
 const rows=(book.questions??[]).map<QuizQuestion>((q,i)=>({
  id:`${book.id}-quiz-q${i+1}`,class_item_id:book.id+'-quiz',order_index:i,
  question:es?q.question_es:q.question_en,question_es:q.question_es,
  question_type:q.pairs?'matching_pairs':q.sequence?'ordering_sequence':q.traceSymbol||q.writing?'text_answer':q.audio_url?'audio_choice':'multiple_choice',
  options:options(q,es?'es':'en'),options_es:options(q,'es'),
  correct_answer:q.pairs||q.sequence?null:q.traceSymbol?`traced:${q.traceSymbol}`:q.writing?JSON.stringify({pitch:q.writing.pitch,dur:q.writing.dur,...(q.writing.mark?{mark:q.writing.mark}:{})}):String(q.correct),
  explanation:es?q.explanation_es:q.explanation_en,explanation_es:q.explanation_es,
  audio_url:q.audio_url??null,image_url:q.image_url??null,created_at:null,updated_at:null
 }))
 return mergePracticeQuestions(rows.filter(q=>{
  if(book.id.endsWith('-m04-c06'))return !advancedTuplets.has(q.question_es!)
  if(book.id.endsWith('-m04-c08'))return q.question_es!=='¿Qué cambia al interpretar un grupo de valoración especial?'
  return true
 }),[])
}
