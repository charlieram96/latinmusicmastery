'use client'
import {VoyageScene} from '@/components/solfeo-kids/voyage-scene'
import {withExamDictation} from '@/lib/solfeo/pitch-dictation'
import {CourseSequenceNavigation} from './course-sequence-navigation'
import {useBookTranslation} from './use-book-translation'
import {LessonHeader,type LessonHeaderContext} from './lesson-header'
import {QuizRunner} from '@/components/class-viewer/lesson-viewer/quiz-runner'
import {moduleTwoExam} from '@/lib/solfeo/module-two-assessment'
import type {CourseBookLesson} from './first-document-lesson'
export function ModuleTwoExam({book,headerContext}:{book:CourseBookLesson;headerContext?:LessonHeaderContext}){
 const {es,locale}=useBookTranslation()
 const questions=withExamDictation(moduleTwoExam(locale),book.id,es,2)
 const title=es?'Examen final · Módulo 2':'Final exam · Module 2'
 return <div data-course-frame data-expedition-activity="exam" className="space-y-5"><LessonHeader title={title} context={headerContext} tabs={null}/><div className="space-y-6 px-3 md:px-6"><VoyageScene stop="exam"/>
 <p className="text-muted-foreground">{questions.length} {es?'preguntas · Pulso, tempo, compases, marcación, lectura, figuras, silencios y combinaciones melódicas. Todas tienen el mismo peso en la calificación.':'questions · Pulse, tempo, meter, conducting, reading, note values, rests and melodic combinations. All questions carry equal weight.'}</p>
 <QuizRunner key={locale} classItemId={book.id+'-quiz'} title={title} questions={questions} settings={{mode:'sheet'}} nextHref={book.nextHref}/>
 <CourseSequenceNavigation activity={es?'Examen':'Exam'}/>
 </div></div>
}
