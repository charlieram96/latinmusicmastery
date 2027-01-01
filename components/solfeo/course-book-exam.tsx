'use client'
import {useActivityStage} from '@/components/solfeo-kids/activity-stage'
import {withExamDictation} from '@/lib/solfeo/pitch-dictation'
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
 const stageArt=useActivityStage('exam')
 const moduleNumber=book.displayModule??book.module
 const questions=withExamDictation(courseQuestions(book,locale),book.id,es,moduleNumber)
 const introduction=book.assessmentIntroduction?.[es?'es':'en']
   .replace(/Son 20 preguntas de 5 puntos cada una\. |There are 20 questions worth 5 points each\. | Cada respuesta vale cinco puntos\.| Each answer is worth five points\./g,'')
   .replace(/^20 /,questions.length-1+' ')
 return <div data-course-frame data-music-scene={stageArt.props["data-music-scene"]} className={["space-y-5",stageArt.props.className].filter(Boolean).join(" ")}><LessonHeader title={es?book.title:`Final exam · Module ${book.displayModule??book.module}`} context={headerContext} tabs={null}/>{stageArt.banner}<div className="space-y-6 px-3 md:px-6">
 <p>{introduction??(book.independentQuestions
   ? (es?'Responde una pregunta a la vez. Observa o escucha cada modelo antes de responder.':'Answer one question at a time. Look at or listen to each example before answering.')
   : (es?'Entrega el examen para ver tu resultado. Las respuestas evalúan comprensión. Tu voz no se califica automáticamente.':'Submit the exam to see your result. Answers assess understanding. Your voice is not graded automatically.'))}</p>
 <p>{es?`En total hay ${questions.length} preguntas de igual valor. El dictado final tiene su propio tempo y permite tres escuchas.`:`There are ${questions.length} equally weighted questions in total. The final dictation has its own tempo and allows three listens.`}</p>
 <ManualVectorContext.Provider value={book.vectors}>{book.pages.filter(p=>p.blocks.length).map((page,i)=><div key={i} className="rounded-xl border bg-background"><ManualBookPage page={page} settings={{bpm:100,volume:.5}}/></div>)}</ManualVectorContext.Provider>
 <QuizRunner key={book.id+locale} classItemId={book.id+'-quiz'} title={es?book.title:`Final exam · Module ${book.displayModule??book.module}`} questions={questions} settings={book.independentQuestions?undefined:{mode:'sheet'}} nextHref={book.nextHref}/>
 {!!book.appendices?.length&&<details className="rounded-xl border p-4"><summary className="cursor-pointer font-semibold">{es?'Apéndices del manual: solucionarios y referencias':'Manual appendices: answer keys and references'}</summary><label className="my-4 flex flex-wrap items-center gap-2">{es?'Consultar':'Read'}<select className="max-w-full rounded border bg-background p-2" value={reference} onChange={e=>setReference(Number(e.target.value))}>{book.appendices.map((p,i)=><option key={i} value={i}>{t(p.title)}</option>)}</select></label><ManualVectorContext.Provider value={book.vectors}><ManualBookPage page={book.appendices[reference]} settings={{bpm:100,volume:.5}}/></ManualVectorContext.Provider></details>}
 <CourseSequenceNavigation activity={es?'Examen':'Exam'}/>
 </div></div>
}
