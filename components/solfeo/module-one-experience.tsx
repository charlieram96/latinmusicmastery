'use client'
import {useActivityStage} from '@/components/solfeo-kids/activity-stage'
import {useBookTranslation} from './use-book-translation'
import {bookQuestions} from '@/lib/solfeo/book-translation'
import {NoteNamesPractice} from './note-names-practice'
import {FirstSolfeoDocumentLesson} from './first-document-lesson'
import {LessonHeader,type LessonHeaderContext} from './lesson-header'
import {QuizRunner} from '@/components/class-viewer/lesson-viewer/quiz-runner'
import {withExamDictation} from '@/lib/solfeo/pitch-dictation'
import {ModuleOnePreview} from './module-one-preview'
export function ModuleOneExperience({nextHref,number,exercise=false,quiz=false,headerContext,questions}:{questions?:import('@/types/modules').QuizQuestion[];nextHref?:string;number:number;exercise?:boolean;quiz?:boolean;headerContext?:LessonHeaderContext}){
 const {t,es,locale}=useBookTranslation()
 const stageArt=useActivityStage('exam')
 if(number===8){
 if (!questions) return <ModuleOnePreview key={number} number={number}>{manual =>
  <ModuleOneExperience number={number} questions={bookQuestions(manual.quiz??[],locale)} nextHref={nextHref} headerContext={headerContext}/>
 }</ModuleOnePreview>
 const exam=withExamDictation(questions,'local-solfeo-m01-c08',es,1)
 return <div data-course-frame data-music-scene={stageArt.props["data-music-scene"]} className={["space-y-5",stageArt.props.className].filter(Boolean).join(" ")}><LessonHeader title={t("Examen final · Módulo 1")} context={headerContext} tabs={null}/>{stageArt.banner}<div className="px-3 md:px-6"><p className="mb-5 text-muted-foreground">{es?`${exam.length} preguntas · Responde y entrega el examen para ver tu resultado. El dictado final permite tres escuchas.`:`${exam.length} questions · Submit the exam to see your result. You can listen to the final dictation three times.`}</p><QuizRunner key={locale} classItemId="local-solfeo-m01-c08-quiz" title={t("Examen final · Módulo 1")} questions={exam} settings={{mode:'sheet'}} nextHref={nextHref??"/solfeo-preview?class=local-solfeo-m02-c01"}/></div></div>
 }
 return <FirstSolfeoDocumentLesson renderPractice={number===1?NoteNamesPractice:undefined} nextHref={nextHref} key={number} lessonNumber={number} exercise={exercise} initialTab={quiz?2:undefined} headerContext={headerContext}/>
}
