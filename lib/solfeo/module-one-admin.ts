import type {QuizQuestion} from '@/types/modules'
import type {PracticeActivity} from './activity-catalog'
import {noteNameRoutines,noteNamesQuiz} from './note-names-activities'
import {durationQuestions} from './duration-activities'
import {moduleOneQuiz,moduleOneExam} from './module-one-assessment'
import {bookQuestions} from './book-translation'
import {mergePracticeQuestions,transferredPracticeQuestions} from './practice-policy'

export function moduleOneActivities(number:number):PracticeActivity[]{
 const groups:Record<number,{template:string;titles:string[];english:string[]}>={
  1:{template:'note-names',titles:noteNameRoutines.map(n=>n.title[0]),english:noteNameRoutines.map(n=>n.title[1])},
  2:{template:'staff',titles:['Dibuja, señala y colorea el pentagrama'],english:['Draw, mark and color the staff']},
  3:{template:'clef',titles:['Traza la clave de Sol','Ubica las referencias','Lee y escribe las notas'],english:['Trace the treble clef','Place reference notes','Read and write notes']},
  4:{template:'ledger',titles:['Líneas adicionales inferiores','Líneas adicionales superiores','Notas y registros'],english:['Lower ledger lines','Upper ledger lines','Notes and registers']},
  5:{template:'rhythm',titles:['Redonda y blanca','Negra y corchea','Semicorchea y fusa','Semifusa','Garrapatea y semigarrapatea'],english:['Whole and half notes','Quarter and eighth notes','Sixteenth and thirty-second notes','Sixty-fourth note','128th and 256th notes']},
  6:{template:'duration',titles:['Una redonda y dos blancas','Una negra y dos corcheas','Escritura: redonda a semicorchea','Escritura: fusa a semigarrapatea'],english:['One whole and two halves','One quarter and two eighths','Writing: whole to sixteenth notes','Writing: thirty-second to 256th notes']},
 }
 const group=groups[number];if(!group)return []
 return group.titles.map((title_es,routine)=>({id:`m01-c${number}-practice-${routine+1}`,template:group.template,title:group.english[routine],title_es,instruction:'Follow the model, practise at your own pace and repeat before continuing.',instruction_es:'Sigue el modelo, practica a tu ritmo y repite antes de continuar.',routine,...(number===1?{notes:[...noteNameRoutines[routine].notes]}:{})}))
}
/** Preserve the exact current student bank, then expose both languages to the editor. */
export function moduleOneAdminQuestions(number:number,legacy:QuizQuestion[]=[]):QuizQuestion[]{
 const id=`local-solfeo-m01-c${String(number).padStart(2,'0')}-quiz`
 const source=(es:boolean)=>number===1?noteNamesQuiz(es):number===6?durationQuestions(es):number===8?bookQuestions(moduleOneExam,es?'es':'en'):mergePracticeQuestions(bookQuestions(moduleOneQuiz(number),es?'es':'en'),[...bookQuestions(legacy,es?'es':'en'),...transferredPracticeQuestions(1,number,es?'es':'en',id.replace(/-quiz$/,''))])
 const en=source(false),es=source(true)
 return en.map((q,i)=>({...q,id:`${id}-q${i+1}`,class_item_id:id,order_index:i,question_es:es[i].question,explanation_es:es[i].explanation,options_es:es[i].options as Record<string,unknown>}))
}
