import type {QuizQuestion} from '@/types/modules'
import type {ManualPage} from '@/components/solfeo/manual-book-page'

/** Compare what the learner sees and hears, independent of the ordering of distractors. */
export function questionKey(q:QuizQuestion){
 const prompt=(q.question_es||q.question).normalize('NFC').toLowerCase().replace(/[¿?.,]/g,'').replace(/\s+/g,' ').trim()
 const options=(q.options_es??q.options??{}) as Record<string,unknown>
 const {choices,...task}=options
 const right=Array.isArray(choices)?choices.find(c=>c.id===q.correct_answer):undefined
 const answer=right?.text??q.correct_answer
 return JSON.stringify([prompt,q.question_type,q.audio_url,q.image_url,task,answer])
}

/** Exercises rehearse; all assessed questions belong to the single class quiz. */
export function mergePracticeQuestions(quiz:QuizQuestion[],practice:QuizQuestion[]){
 const seen=new Set<string>()
 return [...quiz,...practice].filter(q=>{
  const key=questionKey(q)
  if(seen.has(key))return false
  seen.add(key)
  return true
 }).map((q,i)=>q.order_index===i?q:{...q,order_index:i})
}

// The imported interval worksheets share a review bank. Assign each review
// to its first class before localization, keeping different recordings intact.
export function intervalReview(store:Record<string,QuizQuestion[]>,id:string){
 const rows=store[id+'-exercise']??[]
 const match=id.match(/^(.*-m03-c0)([789])$/)
 if(!match)return rows
 const prior=new Set<string>()
 for(let n=6;n<Number(match[2]);n++){
  for(const q of store[match[1]+n+'-exercise']??[])prior.add(questionKey(q))
 }
 return rows.filter(q=>!prior.has(questionKey(q)))
}

// Two identical eight-bar scores occur in both 7.4 and 7.5. Split them
// between the lessons, retaining a model for each technique and the trace.
export function practicePages(pages:ManualPage[],id:string,translate:(s:string)=>string){
 const duplicate=id.endsWith('-m08-c04')?'Rutina 6 · Ligadura de articulación y ejecución legato':
  id.endsWith('-m08-c05')?'Rutina 1 · Fraseo':undefined
 if(!duplicate||pages.length!==9||!pages.some(p=>p.title===duplicate))return pages
 return pages.filter(p=>p.title!==duplicate).map((page,i)=>({
  ...page,title:translate(page.title).replace(/^(Rutina|Routine) \d+/,(_,label)=>label+' '+(i+1)),
 }))
}
const routines:Record<string,[string,string]>={
 '12.8':['Repasa las partituras de integración: marca el pulso, lee las notas, entona cada frase y repítela lentamente. Practica por separado el ritmo y la afinación antes de reunirlos. Las preguntas de evaluación están en Quiz.','Review the integration scores: keep the pulse, read the notes, sing each phrase and repeat slowly. Practice rhythm and pitch separately before combining them. Assessment questions are in Quiz.'],
 '1.6':['Usa las rutinas digitales de esta clase: traza figuras equivalentes con el mouse o el dedo y practica la escritura de todas las figuras.','Use this class’s digital routines: trace equivalent notes with your mouse or finger and practise writing all note values.'],
 '2.2':['Marca cuatro pulsos y ejecuta cada compás. Copia tres combinaciones de figuras que sumen cuatro negras y tócalas. Después toca ocho corcheas sobre esos mismos cuatro pulsos.','Keep four beats and perform each bar. Copy three combinations totaling four quarter notes and perform them. Then play eight eighth notes over those same four beats.'],
 '2.7':['Construye y ejecuta estos compases de 4/4: A, blanca y dos negras; B, tres negras y un silencio de negra; C, blanca y dos negras; D, silencio de blanca y dos negras. Marca cuatro pulsos en cada uno y repite.','Build and perform these 4/4 bars: A, half note and two quarters; B, three quarters and a quarter rest; C, half note and two quarters; D, half rest and two quarters. Keep four beats in each bar and repeat.'],
 '3.2':['Localiza cada pareja de notas en el teclado. Toca lentamente ambas alturas, copia sus dos escrituras y vuelve a escucharlas.','Find each pair on the keyboard. Slowly play both pitches, copy their two spellings and listen again.'],
 '4.2':['Escribe y toca una blanca con puntillo seguida de una negra en 4/4. Después liga una blanca con una negra y sostén el sonido tres pulsos. Finalmente marca siete corcheas y sostén una blanca con doble puntillo durante ese mismo tiempo.','Write and play a dotted half followed by a quarter in 4/4. Then tie a half to a quarter and hold for three beats. Finally tap seven eighth notes and hold a double-dotted half for that same duration.'],
 '9.1':['Traza el recorrido con el dedo antes de ejecutar. Sigue la primera casilla, regresa a la repetición y pasa a la segunda casilla en la vuelta siguiente. Repite el recorrido lentamente.','Trace the route with your finger before playing. Follow the first ending, go back to the repeat and take the second ending on the next pass. Repeat slowly.'],
 '9.5':['Escribe ocho semicorcheas debajo de una blanca con dos trazos de trémolo. Ejecuta ambas versiones durante dos pulsos de negra. Repite con pulso estable.','Write eight sixteenth notes below a half note with two tremolo strokes. Perform both versions over two quarter-note beats. Repeat with a steady pulse.'],
 '10.2':['Señala Do4 en cada pentagrama. Copia y toca Do4–Mi4–Sol4–Do5 en ambas claves. Une con el mismo color las notas que representan la misma altura.','Mark C4 on each staff. Copy and play C4–E4–G4–C5 in both clefs. Use the same color to connect notes representing the same pitch.'],
 '10.5':['Marca el pulso y entona la voz superior; repite con la voz inferior. Copia dos notas una octava más arriba. Añade una dinámica y una ligadura de frase y ejecútalas. Sustituye una redonda por dos blancas y repite.','Keep the pulse and sing the upper voice; repeat with the lower voice. Copy two notes one octave higher. Add and perform a dynamic and a phrase slur. Replace a whole note with two half notes and repeat.']
}
export function routinePages(pages:ManualPage[],module:number,number:number,locale:string){
 const copy=routines[`${module}.${number}`];if(!copy)return pages
 return pages.map((p,i)=>({...p,blocks:[...(i===0?[{type:'p',text:copy[locale==='es'?0:1]}]:[]),...p.blocks.filter(b=>!b.text)]})).filter(p=>p.blocks.length>0)
}

// Questions formerly embedded in written practice are retained in the assessment.
const transferred:Record<string,Array<[string,string,string,string,string,string]>>={
 '1.6':[
 ['¿Cuántas corcheas equivalen a una blanca?','How many eighth notes equal a half note?','Cuatro','Four','Dos','Two'],
 ['¿Cuántas semifusas equivalen a una negra?','How many sixty-fourth notes equal a quarter note?','Dieciséis','Sixteen','Ocho','Eight'],
 ['¿Qué dos figuras iguales suman media redonda?','Which two equal notes make half a whole note?','Dos negras','Two quarter notes','Dos blancas','Two half notes']],
 '2.2':[['¿Por qué caben ocho corcheas en 4/4?','Why do eight eighth notes fit in 4/4?','Dos corcheas equivalen a cada negra','Two eighth notes equal each quarter note','Cada corchea dura una negra','Each eighth note lasts a quarter note']],
 '3.2':[['¿Qué puede cambiar en dos escrituras enarmónicas?','What can change between enharmonic spellings?','El nombre y la escritura; en el piano suenan igual','Name and spelling; on the piano they sound alike','Siempre cambia la tecla','The piano key always changes']],
 '4.2':[['¿Qué completa 4/4 después de una blanca con puntillo?','What completes 4/4 after a dotted half?','Una negra','A quarter note','Dos negras','Two quarter notes'],['¿Qué ligadura suma tres negras de duración?','Which tie lasts three quarter notes?','Blanca ligada a negra','Half tied to quarter','Dos negras ligadas','Two tied quarters'],['¿Cuántas corcheas dura una blanca con doble puntillo?','How many eighth notes does a double-dotted half last?','Siete','Seven','Seis','Six']],
 '9.1':[['¿Cuándo se toca la segunda casilla?','When is the second ending played?','En la vuelta siguiente, omitiendo la primera','On the next pass, skipping the first','Inmediatamente después de la primera, sin repetir','Immediately after the first, without repeating']],
 '9.5':[['Una blanca con dos trazos de trémolo medido se desarrolla en…','A half note with two measured tremolo strokes expands into…','Ocho semicorcheas','Eight sixteenth notes','Cuatro corcheas','Four eighth notes']],
 '10.2':[['Al escribir Do4 en distintas claves, ¿qué permanece igual?','When writing C4 in different clefs, what stays the same?','Su altura sonora','Its sounding pitch','Su posición gráfica','Its position on the staff']],
 '10.5':[['¿Qué indica una dinámica?','What does a dynamic indicate?','La intensidad del sonido','The intensity of the sound','El nombre de la nota','The note name']]
}
export function transferredPracticeQuestions(module:number,number:number,locale:string,id:string):QuizQuestion[]{
 return (transferred[`${module}.${number}`]??[]).map(([es,en,rightEs,rightEn,wrongEs,wrongEn],i)=>({id:`${id}-transferred-${i}`,class_item_id:id+'-quiz',order_index:i,question:locale==='es'?es:en,question_es:es,question_type:'multiple_choice',options:{choices:[{id:'0',text:locale==='es'?rightEs:rightEn},{id:'1',text:locale==='es'?wrongEs:wrongEn}]},options_es:{choices:[{id:'0',text:rightEs},{id:'1',text:wrongEs}]},correct_answer:'0',explanation:locale==='es'?rightEs:rightEn,explanation_es:rightEs,audio_url:null,image_url:null,created_at:null,updated_at:null}))
}
