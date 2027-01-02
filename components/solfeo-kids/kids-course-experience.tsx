'use client'
import { repertoireTitle } from '@/lib/solfeo/hybrid'
import {EarStudio} from '@/components/solfeo/ear-studio'
import {EarPage,earPractices,EarQuiz} from '@/components/solfeo/ear-training'
import earStyles from '@/components/solfeo/ear-training.module.css'
import {earId,isEarTraining} from '@/lib/solfeo/ear-training'
import {FavoriteMusicPage} from './favorite-music-page'

import {ActivitySound,AurielleProvider} from '@/components/solfeo/aurielle-provider'
import { LearningSession } from '@/components/learning-progress/session'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import {AuthoredPractice} from '@/components/solfeo/authored-practice'
import type {PracticeActivity} from '@/lib/solfeo/activity-catalog'
import {KnowledgeChestIcon} from './knowledge-chest-icon'
import {FloweringHistory} from './flowering-history'
import {WorldFrame} from './music-world'
import { createContext, useContext, useMemo } from 'react'
import { useTranslation } from '@/components/language-provider'
import { useLearningMode } from '@/components/learning-mode/store'
import { FirstSolfeoDocumentLesson, type CourseBookLesson, type LessonPageProps } from '@/components/solfeo/first-document-lesson'
import { ManualBookPage, type ManualPage } from '@/components/solfeo/manual-book-page'
import type { DemonstrationSettings } from '@/components/solfeo/use-note-demonstration'
import type { LessonHeaderContext } from '@/components/solfeo/lesson-header'
import { ClassicModuleWelcome } from '@/components/solfeo/classic-module-welcome'
import { ModuleOneExperience } from '@/components/solfeo/module-one-experience'
import { ModuleTwoExam } from '@/components/solfeo/module-two-exam'
import { CourseBookExam } from '@/components/solfeo/course-book-exam'
import type {ScoreDocument} from '@/components/playsense-studio/shared/score-model/types'
import {PulseScoreContext,pulsePractices} from '@/components/solfeo/pulse-practice'
import { noteNamesPractices } from '@/components/solfeo/note-names-practice'
import {noteNamesQuiz} from '@/lib/solfeo/note-names-activities'
import type { QuizQuestion } from '@/types/modules'
import { AdventureThemeContext, adventureThemes, expeditionTheme } from './adventure-theme'
import { GardenCover, GardenPage } from './first-garden'
import { AdventureCover, AdventurePage } from './course-adventure'
import { ModuleWelcome } from './module-welcome'
import { StaffStory } from './staff-story'
import { StaffBuilder } from './staff-builder'
import { ClefIntroduction } from './clef-introduction'
import chestStyles from './lesson-content-chest.module.css'
import {OriginStory} from './origin-story'
import { useBookTranslation } from '@/components/solfeo/use-book-translation'
import styles from './kids.module.css'

const LessonContext=createContext<Pick<CourseBookLesson,'module'|'number'|'title'|'vectors'|'courseFarewell'|'favorite'> & {editor?:boolean}>({module:1,number:1,title:'',vectors:{}})

function LessonContentChest({page,settings}:{page:ManualPage;settings:DemonstrationSettings&{volume?:number}}) {
 const {es}=useBookTranslation()
 return <details data-knowledge-chest className={chestStyles.chest}>
  <summary><span className={chestStyles.icon} aria-hidden="true"><KnowledgeChestIcon/></span><span><strong>{es?'El cofre del conocimiento':'The knowledge chest'}</strong><small>{es?'Abre para explorar la explicación completa, imágenes y ejemplos de esta página.':'Open to explore this page’s full explanation, images and examples.'}</small></span><span className={chestStyles.plus} aria-hidden="true">＋</span></summary>
  <div className={chestStyles.contents}><ManualBookPage page={page} settings={settings}/></div>
 </details>
}

function KidsLessonCover({complete}:{complete:boolean}) {
 const book=useContext(LessonContext)
 if(book.module===1&&book.number===1)return <GardenCover complete={complete}/>
 if(!complete&&book.module===1&&book.number===2)return <StaffStory/>
 if(!complete&&book.module===1&&book.number===3)return <ClefIntroduction/>
 return <AdventureCover complete={complete} title={book.title}/>
}

/** Keep the original playable scenes; attach the complete source at its matching step. */
function SharedLessonPage({page,settings,onPreviousPage,onNextPage}:LessonPageProps) {
 const kids=useLearningMode()==='kids'
 const book=useContext(LessonContext)
 if(page.blocks[0]?.type==='ear-training')return <EarPage number={book.number} step={page.blocks[0].step??0} title={page.title} settings={settings}/>
 if(book.favorite)return <FavoriteMusicPage number={book.number} settings={settings} editor={!!book.editor}/>
 if(!kids||book.courseFarewell||page.blocks.some(b=>b.vector&&(book.vectors[b.vector]?.repertoire||b.vector==='10bc05760e6b9d68')))return <ManualBookPage page={page} settings={settings}/>
 const step=page.blocks.find(b=>b.type==='interactive')?.step
 let scene
 if(book.module===1&&book.number===1){
  if(step===1&&page.blocks.length===1)return <FloweringHistory/>
  const kind=step===1?'history':step===2?'notes':step===3?'letters':step===4?'sounds':undefined
  if(kind==='notes')return <GardenPage page={{...page,blocks:[{type:'garden-notes'}]}} settings={settings} chest={<LessonContentChest page={page} settings={settings}/>}/>
  if(kind)scene=<GardenPage page={{...page,blocks:[{type:'garden-'+kind}]}} settings={settings}/>
  else if(page.blocks.some(b=>b.kind==='neumes'))return <OriginStory page={page} onPreviousPage={onPreviousPage} onNextPage={onNextPage}/>
 }else if(book.module===1&&book.number===2){
  scene=<><StaffBuilder/><StaffBuilder fruits/></>
 }else if(book.module===1&&book.number===3&&page.blocks[0]?.type!=='treble-writing')scene=<ClefIntroduction/>
 if(!scene)return <AdventurePage page={page} settings={settings}/>
 return <div>{scene}<LessonContentChest page={page} settings={settings}/></div>
}

export function KidsCourseExperience({resume,book,quiz,exercise,headerContext,welcome,activities,pulseScore,editor=false}:{editor?:boolean;resume?:{activity:string;page:number};pulseScore?:ScoreDocument|null;activities?:PracticeActivity[];welcome?:{introduction?:CourseBookLesson['pages'];startHref:string;lessons:string[];classicCount?:number};book:CourseBookLesson;quiz:QuizQuestion[];exercise:QuizQuestion[];headerContext:LessonHeaderContext}) {
 const {locale}=useTranslation(),es=locale==='es'
 const kids=useLearningMode()==='kids'
 const authored=useMemo(()=>activities?.map(activity=>function Practice(props:{onComplete:()=>void}){return <AuthoredPractice activity={activity} {...props}/>}),[activities])
 const ear=isEarTraining(book.id)
 if(book.displayModule===10&&!kids){
  if(welcome)welcome={...welcome,lessons:welcome.lessons.map((title,i)=>repertoireTitle(title,false,'10.'+(i+1)))}
  else headerContext={...headerContext,title:repertoireTitle(headerContext.title,false)}
 }
 const welcomeNumber=ear?(kids?12:11):book.chapterModule??book.module
 const destination=book.displayModule??welcomeNumber
 const world=kids&&!ear&&destination<=11?{number:destination,welcome:!!welcome,finale:book.courseFarewell}:null
 const theme=(world && !world.finale ? expeditionTheme(destination) : undefined)??adventureThemes[ear?11:welcomeNumber-1]??adventureThemes[0]
 const context={...headerContext,earMap:ear&&!welcome?'?module='+earId:undefined,title:ear&&!welcome?welcomeNumber+'.'+book.number+' · '+book.title:headerContext.title,courseTitle:es?`Solfeo Aplicado · Mundo ${kids?'infantil':'clásico'}`:`Applied Solfege · ${kids?'Kids':'Classic'} world`}
 // Keep the reader at the same React position across mode changes: page, activity,
 // tempo and practice progress belong to the lesson, not to its decoration.
 return <AurielleProvider id={book.id}><ActivitySound scope={book.exam?book.id:undefined}><PulseScoreContext.Provider value={pulseScore}><LessonContext.Provider value={book.favorite?{...book,editor}:book}><AdventureThemeContext.Provider value={theme}><WorldFrame world={world} kids={kids} className={ear?[kids&&styles.course,earStyles.frame].filter(Boolean).join(' '):kids?styles.course:undefined}>
 {welcome&&ear?<EarStudio moduleNumber={welcomeNumber} startHref={welcome.startHref} headerContext={context}/>:welcome?(kids?<ModuleWelcome displayModule={book.displayModule} moduleNumber={welcomeNumber} favorites={!!book.favorite} {...welcome} headerContext={context}/>:<ClassicModuleWelcome displayModule={book.displayModule} moduleNumber={welcomeNumber} {...welcome} headerContext={context}/>):book.exam?
  <LearningSession position={{course:SOLFEO_ID,lesson:book.id,title:headerContext.title,items:['exam'],current:'exam'}}>
  {book.module===1?<ModuleOneExperience questions={quiz} number={8} nextHref={book.nextHref} headerContext={context}/>:
  book.module===2?<ModuleTwoExam book={book} headerContext={context}/>:<CourseBookExam book={book} headerContext={context}/>}
  </LearningSession>:
  <FirstSolfeoDocumentLesson resume={resume} renderQuiz={ear?EarQuiz:undefined} book={ear?{...book,displayModule:welcomeNumber}:book} lessonNumber={book.number} questions={quiz} authoredActivities={ear||activities!==undefined||(book.module===3&&(book.number===2||book.number===16))} exerciseQuestions={(book.module===1||book.module===2)&&book.number===1?[]:exercise} childFriendly={kids} headerContext={context} renderPage={SharedLessonPage} renderCover={kids?KidsLessonCover:undefined} practiceRenderers={ear?earPractices[book.number-1]:authored??(book.module===2&&book.number===1?pulsePractices:book.module===1&&book.number===1?noteNamesPractices:undefined)}/>}
 </WorldFrame></AdventureThemeContext.Provider></LessonContext.Provider></PulseScoreContext.Provider></ActivitySound></AurielleProvider>
}
