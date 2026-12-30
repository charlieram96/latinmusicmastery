import type {QuizQuestion,MultipleChoiceOptions} from '@/types/modules'
import {drawingAnswer} from './rhythm-drawing'
import source from './module-one-book.json'
import type { ManualBlock, ManualPage } from '@/components/solfeo/manual-book-page'

export const moduleOneIntroduction = source.lessons[0].pages.slice(0, 3) as ManualPage[]

// Stable manual IDs in teaching order, including the exam. Standalone previews lack the course outline.
export { moduleOneSequence } from './hybrid'

// Note anatomy is shown inline with note values and rests.
export const moduleOneTeachingLessons: {number:number;title:string;pages:import('@/components/solfeo/manual-book-page').ManualPage[];practice:import('@/components/solfeo/manual-book-page').ManualPage[]}[] = source.lessons.slice(0,6).map((lesson,index)=>({
 ...lesson,
 pages:index===0?lesson.pages.slice(3):index===2?[...lesson.pages,{title:"Así se escribe la clave de Sol",blocks:[{type:"treble-writing",text:(lesson.pages[0].blocks as {type:string;text?:string}[]).find(b=>b.type==='p')?.text??''}]}]:lesson.pages,
 practice:index===4?[{title:lesson.title,blocks:[
  {type:'h',text:'Identificación de figuras y silencios'},
  ...source.lessons[7].practice[0].blocks.filter(b=>b.type==='diagram'),
  {type:'p',text:'Copia A y escribe el nombre de cada figura. Dibuja al lado el silencio correspondiente. Compara sus duraciones tomando la redonda como referencia.'},
 ]}]:lesson.practice,
}))
function question(id:string,text:string,type:QuizQuestion['question_type'],options:QuizQuestion['options'],answer:string|null,explanation:string):QuizQuestion{
 return {id,class_item_id:id.split('-q')[0],order_index:0,question:text,question_es:text,question_type:type,options,options_es:options as unknown as Record<string,unknown>,correct_answer:answer,explanation,explanation_es:explanation,audio_url:null,image_url:null,created_at:null,updated_at:null}
}
function choice(id:string,text:string,choices:string[],answer:number,explanation:string){return question(id,text,'multiple_choice',{choices:choices.map((text,i)=>({id:String(i),text}))},String(answer),explanation)}
function ordering(id:string,text:string,items:string[],explanation:string){return question(id,text,'ordering_sequence',{...(id==='3b'?{presentation:'staff-spaces' as const}:{}),items:items.map((text,i)=>({id:String(i),text,correctPosition:i}))},null,explanation)}
const banks = [
 [choice('1a','¿Qué letra corresponde a Do?',['A','C','D'],1,'Do corresponde a C.'),ordering('1b','Ordena los nombres desde Do hasta Si.',['Do','Re','Mi','Fa','Sol','La','Si'],'La serie es Do, Re, Mi, Fa, Sol, La, Si.')],
 [choice('2a','¿Cuántas líneas y espacios interiores tiene el pentagrama?',['5 líneas y 4 espacios','4 líneas y 5 espacios','5 líneas y 5 espacios'],0,'El pentagrama tiene cinco líneas y cuatro espacios interiores.'),choice('2b','¿Desde dónde se cuentan las líneas?',['Arriba','Abajo','Desde la clave'],1,'Se cuentan de abajo hacia arriba.')],
 [choice('3a','¿Qué nota fija la clave de Sol en la segunda línea?',['Mi4','Sol4','Si4'],1,'La clave de Sol fija Sol4 en la segunda línea.'),ordering('3b','Coloca cada nota en su espacio del pentagrama, de abajo hacia arriba.',['Fa4','La4','Do5','Mi5'],'De abajo hacia arriba, los cuatro espacios en clave de Sol son Fa4, La4, Do5 y Mi5.')],
 [choice('4a','¿Dónde se escribe Do4 en clave de Sol?',['Primera línea adicional inferior','Primer espacio','Tercera línea'],0,'Do4 se escribe en la primera línea adicional inferior.'),choice('4b','¿Para qué sirven las líneas adicionales?',['Cambiar el tempo','Escribir alturas fuera del pentagrama','Indicar silencio'],1,'Extienden el pentagrama para escribir otras alturas.')],
 [ordering('5a','Ordena las figuras de mayor a menor duración.',['Redonda','Blanca','Negra','Corchea','Semicorchea'],'Cada figura dura la mitad de la anterior.'),choice('5b','¿El silencio de blanca dura lo mismo que una blanca?',['Sí','No'],0,'Cada silencio tiene el mismo valor que su figura.')],
 [choice('6a','¿Cuántas corcheas equivalen a una blanca?',['2','4','8'],1,'Una blanca equivale a dos negras o cuatro corcheas.'),choice('6b','¿Cuántas negras equivalen a una redonda?',['2','4','8'],1,'Una redonda equivale a cuatro negras.')],
 [choice('7a','¿Cómo se llama el trazo vertical de una nota?',['Cabeza','Plica','Corchete'],1,'La plica es el trazo vertical unido a la cabeza.'),choice('7b','¿Qué pueden sustituir las barras de unión?',['Las cabezas','Los corchetes de notas agrupadas','Las líneas adicionales'],1,'Las barras unen figuras con corchetes, conservando sus valores.')],
]
// Visual matching keeps the shared quiz grading and connection-line interaction.
const rhythmNames=['Redonda','Blanca','Negra','Corchea','Semicorchea','Fusa','Semifusa','Garrapatea','Semigarrapatea']
for(const [group,indices] of [[0,[0,1,2,3,4]],[1,[5,6,7,8]]] as const){
 banks[4].push(question(`5-match-${group}`,group===0?'Une cada silencio con la figura que tiene su misma duración.':'Une los silencios de las figuras más breves con sus figuras.','matching_pairs',{pairs:indices.map((index,i)=>({id:`rhythm-${index}`,left:`Silencio ${String.fromCharCode(65+i)}`,right:rhythmNames[index],leftRhythm:index,rightRhythm:index}))},null,'Cada silencio corresponde a una figura del mismo valor. Observa su forma y el número de corchetes.'))
}
export function moduleOneQuiz(number:number):QuizQuestion[]{return (banks[number-1]??[]).map((q,i)=>({...q,id:`local-solfeo-m01-c${String(number).padStart(2,'0')}-quiz-q${i+1}`,class_item_id:`local-solfeo-m01-c${String(number).padStart(2,'0')}-quiz`,order_index:i}))}
const examQuestions:QuizQuestion[]=[
 banks[0][0],
 {...choice('ear','Escucha Do4 como referencia y después la segunda nota. ¿Cuál es la segunda nota?',['Fa4','Sol4','La4'],0,'La segunda nota es Fa4: está una cuarta justa por encima de Do4.'),question_type:'audio_choice' as const,audio_url:'/local-course-assets/module-one-exam-do-fa.wav'},
 banks[1][0],
 question('parts','Relaciona las partes de la nota con su función.','matching_pairs',{pairs:[{id:'head',left:'Cabeza',right:'Indica la posición de altura'},{id:'stem',left:'Plica',right:'Trazo vertical unido a la cabeza'},{id:'flag',left:'Corchete',right:'Trazo curvo unido a la plica'}]},null,'Cabeza: posición; plica: trazo vertical; corchete: trazo curvo.'),
 banks[2][0],
 question('draw-note','Dibuja las cuatro figuras: redonda, fusa, semicorchea y negra.','text_answer',{presentation:'rhythm-drawing-grid',items:[{id:'whole',text:'Redonda'},{id:'32nd',text:'Fusa'},{id:'16th',text:'Semicorchea'},{id:'quarter',text:'Negra'}],answerLabel:'Redonda: cabeza hueca. Fusa: cabeza sólida, plica y tres corchetes. Semicorchea: cabeza sólida, plica y dos corchetes. Negra: cabeza sólida y plica.'},JSON.stringify([drawingAnswer(['head'],false),drawingAnswer(['head','stem','flag-1','flag-2','flag-3'],true),drawingAnswer(['head','stem','flag-1','flag-2'],true),drawingAnswer(['head','stem'],true)]),'La redonda no lleva plica ni corchetes. La negra lleva plica, sin corchetes; la semicorchea lleva dos y la fusa tres. Solo la redonda tiene la cabeza hueca en este grupo.'),
 banks[3][0],
 {...choice('duration','Escucha un compás de preparación en 4/4, a negra = 60. El clic del metrónomo marca cada pulso; después suenan notas sostenidas sobre ese clic. ¿Qué figura representa cada nota?',['Negra','Blanca','Corchea'],1,'Cada nota ocupa dos pulsos de referencia: equivale al valor de una blanca. El clic del metrónomo continúa marcando las negras.'),question_type:'audio_choice' as const,audio_url:'/local-course-assets/module-one-exam-meter.wav'},
 banks[5][0],banks[4][0],banks[6][0],
 question('draw-rest','Dibuja un silencio de fusa. Usa solo los trazos que le corresponden.','text_answer',{presentation:'rhythm-drawing',rest:true,answerLabel:'Silencio de fusa: trazo inclinado y tres ganchos.'},drawingAnswer(['rest-stem','rest-flag-1','rest-flag-2','rest-flag-3'],false),'El silencio de fusa tiene un trazo inclinado y tres ganchos. No lleva cabeza de nota ni plica vertical.'),
 banks[1][1], banks[3][1], banks[6][1],
].map((q,i)=>({...q,id:`local-solfeo-m01-c08-quiz-v2-q${i+1}`,class_item_id:'local-solfeo-m01-c08-quiz',order_index:i,options:q.question_type==='audio_choice'?{choices:(q.options as MultipleChoiceOptions).choices,optionMode:'text' as const}:q.options}))

// Pair compact questions; give the four-part drawing its own full-width row.
const examOrder = [0,1,2,3,4,12,5,6,7,8,9,10,13,11,14]
export const moduleOneExam = examOrder.map((index,order_index)=>({...examQuestions[index],order_index}))


// A lesson references only a few of the shared manual's diagrams.
export function moduleOneManual(number: number) {
  const lesson = moduleOneTeachingLessons[number - 1]
  const ids = new Set<string>()
  const pages = (lesson?.pages ?? []).map(page => page.title === 'Figuras musicales y silencios'
    ? { ...page, noteParts: source.lessons[6].pages as ManualPage[] } : page)
  function collect(blocks: ManualBlock[]) {
    for (const block of blocks) {
      if (block.vector) ids.add(block.vector)
      if (block.blocks) collect(block.blocks)
    }
  }
  for (const page of [...pages, ...(lesson?.practice ?? [])]) {
    collect(page.blocks)
    for (const part of page.noteParts ?? []) collect(part.blocks)
  }
  return {
    title: lesson?.title,
    pages,
    practice: lesson?.practice ?? [],
    vectors: Object.fromEntries(Object.entries(source.vectors).filter(([id]) => ids.has(id))),
  }
}
