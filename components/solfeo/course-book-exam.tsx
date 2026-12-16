'use client'
import {CourseSequenceNavigation} from './course-sequence-navigation'
import {useState} from 'react'
import {useBookTranslation} from './use-book-translation'
import {LessonHeader,type LessonHeaderContext} from './lesson-header'
import {ManualBookPage,ManualVectorContext} from './manual-book-page'
import {QuizRunner} from '@/components/class-viewer/lesson-viewer/quiz-runner'
import {courseQuestions} from '@/lib/solfeo/course-assessment'
import type {CourseBookLesson} from './first-document-lesson'
export function CourseBookExam({book,headerContext}:{book:CourseBookLesson;headerContext?:LessonHeaderContext}){
 const {es,locale,t}=useBookTranslation(),[reference,setReference]=useState(0)
 const questions=courseQuestions(book,locale)
 return <div data-course-frame className="space-y-5"><LessonHeader title={es?book.title:`Final exam · Module ${book.displayModule??book.module}`} context={headerContext} tabs={null}/><div className="space-y-6 px-3 md:px-6">
 <p>{book.assessmentIntroduction?book.assessmentIntroduction[es?'es':'en']:book.independentQuestions?(es?`${questions.length} preguntas independientes, una a la vez. Cada pregunta incluye su propio modelo. En los audios, cada redonda ocupa cuatro tiempos en 4/4, a 80 BPM. Puedes repetirlos y abrir la pista visual si la necesitas. Todas las preguntas tienen el mismo peso en el resultado porcentual.`:`${questions.length} independent questions, one at a time. Each question has its own model. In the audio examples, each whole note fills four beats in 4/4 at 80 BPM. Replay them or open the visual hint if needed. All questions have equal weight in the percentage score.`):(es?`${questions.length} preguntas. Entrega el examen para ver tu resultado. Las respuestas evalúan comprensión; no califican automáticamente tu voz.`:`${questions.length} questions. Submit the exam to see your result. Answers assess understanding; they do not automatically grade your voice.`)}</p>
 <ManualVectorContext.Provider value={book.vectors}>{book.pages.filter(p=>p.blocks.length).map((page,i)=><div key={i} className="rounded-xl border bg-background"><ManualBookPage page={page} settings={{bpm:100,volume:.5}}/></div>)}</ManualVectorContext.Provider>
 <QuizRunner key={book.id+locale} classItemId={book.id+'-quiz'} title={es?book.title:`Final exam · Module ${book.displayModule??book.module}`} questions={questions} settings={book.independentQuestions?undefined:{mode:'sheet'}} nextHref={book.nextHref}/>
 {!!book.appendices?.length&&<details className="rounded-xl border p-4"><summary className="cursor-pointer font-semibold">{es?'Apéndices del manual: solucionarios y referencias':'Manual appendices: answer keys and references'}</summary><label className="my-4 flex flex-wrap items-center gap-2">{es?'Consultar':'Read'}<select className="max-w-full rounded border bg-background p-2" value={reference} onChange={e=>setReference(Number(e.target.value))}>{book.appendices.map((p,i)=><option key={i} value={i}>{t(p.title)}</option>)}</select></label><ManualVectorContext.Provider value={book.vectors}><ManualBookPage page={book.appendices[reference]} settings={{bpm:100,volume:.5}}/></ManualVectorContext.Provider></details>}
 <CourseSequenceNavigation activity={es?'Examen':'Exam'}/>
 </div></div>
}
