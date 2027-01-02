'use client'
import {VoyageScene} from '@/components/solfeo-kids/voyage-scene'
import { finaleTitle, repertoireTitle } from '@/lib/solfeo/hybrid'
import {ActivitySound} from './aurielle-provider'
import {lessonDictations,meterName} from '@/lib/solfeo/dictation-course'
import {withPitchDictation} from '@/lib/solfeo/pitch-dictation'
import {PitchDictationPractice} from './pitch-dictation'
import { ReaderMotion, SetReaderMotion } from '../solfeo-kids/garden-backdrop'
import { Recorder, useJournal, useLearningSession } from '@/components/learning-progress/session'
import { recordKey } from '@/lib/courses/learning-progress'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import {courseQuestions} from '@/lib/solfeo/course-assessment'

import Link from 'next/link'
import {LessonSoundChoice,LessonSoundInHeader,SoundPickerForPlayers} from './human-voice-placeholder'
import { ReaderPosition } from './reader-position'
import {comparisonPage,mergeGMajorScale} from './g-major-comparison'
import {EarCover} from './ear-cover'
import {isEarTraining} from '@/lib/solfeo/ear-training'
import { BookCover } from './book-cover'
import {LessonPageMenu} from './lesson-page-menu'
import {lessonPageOrder} from '@/lib/solfeo/lesson-page-titles'
import { useAchievementReturnState } from '@/hooks/use-achievement-return-state'
import {ChromaticPractice} from './chromatic-practice'
import {clefPractices} from './clef-practice'
import {ledgerPractices} from './ledger-practice'
import {durationPractices} from './duration-practice'
import {durationQuestions} from '@/lib/solfeo/duration-activities'
import {rhythmPractices} from './rhythm-writing-practice'
import {mergePracticeQuestions,practicePages,routinePages,transferredPracticeQuestions} from '@/lib/solfeo/practice-policy'
import {StaffPractice} from './staff-practice'
import {OctaveReferencePage,PianoReferences} from './octave-reference'
import { RhythmHistory } from './rhythm-history'
import { ClefHistoryIntro } from './clef-history-intro'
import { StaffLessonCover } from './staff-lesson-cover'
import {StaffHistoryIntro} from './staff-history-intro'
import {SolfegeVoiceSample} from './solfege-voice-sample'
import {PracticeSkipContext} from './practice-completion-button'
import { CourseSequenceNavigation, CourseSequenceContext } from './course-sequence-navigation'
import {LessonSoundSettings,useLessonTempo} from './use-live-sound'
import {useExampleClick} from '@/lib/solfeo/example-click'
import {initialScoreTempo,SOLFEO_DEFAULT_BPM} from '@/lib/solfeo/course-tempo'
import practiceBar from './pitch-dictation.module.css'
import { VoiceSetupButton } from '@/components/audio-setup/voice-dialog'
import { LessonSoundButtons } from './lesson-sound-buttons'

import {BOOK_PLAYBACK_STATE,BOOK_SOUND_STOP,type BookPlaybackState} from '@/lib/solfeo/book-playback'
import {bookText,bookQuestions} from '@/lib/solfeo/book-translation'
import { LessonNarration } from '@/components/lesson-narration/lesson-narration'
import styles from './first-document-lesson.module.css'
import bookStyles from './manual-book-page.module.css'
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { CourseTool } from '@/components/course/course-tool'
import { useBookTrail, useCourseNavigation } from '@/components/course/course-navigation'
import { ActivityStrip, KindIcon } from '@/components/course/activity-strip'
import { ChevronLeft, ChevronRight, Piano } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import { useMetronome } from '@/hooks/use-metronome'
import { SplitWorkspace } from '@/components/playsense-studio/player/split-workspace'
import { useWorkspaceLayout } from '@/components/playsense-studio/player/use-workspace-layout'
import { WATCH_WORKSPACE } from '@/lib/playsense-studio/workspace-layout'
import { VideoWatermark } from '@/components/playsense-studio/shared/video-watermark'
import { LessonStartCard } from '@/components/playsense-studio/shared/lesson-start-card'
import { QuizRunner } from '@/components/class-viewer/lesson-viewer/quiz-runner'
import { moduleOneSequence } from '@/lib/solfeo/hybrid'
import { ModuleOnePreview, type PreviewManual } from './module-one-preview'
import { ManualBookPage, ManualPractice, ManualVectorContext, PlaybackNamesContext, type ManualPage, type Vector } from './manual-book-page'
import {ScoreReadingPractice} from './score-reading-practice'
import type { QuizQuestion } from '@/types/modules'
import { LessonHeader, type LessonHeaderContext } from './lesson-header'
import { LocalLessonCommunity } from './local-lesson-community'

export type CourseBookLesson={chromaticPractice?:boolean;dictationPracticeOnly?:boolean;favorite?:{bpm:number;beats:number};courseFarewell?:boolean;noQuiz?:boolean;replaceLegacyQuiz?:boolean;sharedPlaybackControls?:boolean;assessmentIntroduction?:{es:string;en:string};id:string;module:number;displayModule?:number;chapterModule?:number;number:number;displayNumber?:number;title:string;pages:ManualPage[];practice:ManualPage[];vectors:Record<string,Vector>;nextHref:string;nextLessonTitle?:string;previousLesson?:{title:string;href:string};exam?:boolean;independentQuestions?:boolean;lessonOnly?:boolean;includeManualPractice?:boolean;practicePerTab?:boolean;questions?:import('@/lib/solfeo/course-assessment').CourseQuestion[];appendices?:ManualPage[]}

export type LessonPageProps = {
 page: ManualPage
 settings: import('./use-note-demonstration').DemonstrationSettings & {volume?:number}
 onPreviousPage?: () => void
 onNextPage?: () => void
}

type DocumentLessonProps = {resume?:{activity:string;page:number};authoredActivities?:boolean;nextHref?:string;practiceRenderers?:ComponentType<{onComplete:()=>void}>[];renderCover?:ComponentType<{complete:boolean}>;renderPractice?:ComponentType<{onComplete:()=>void}>;renderQuiz?:ComponentType<{questions:QuizQuestion[];classId:string;nextHref:string}>;childFriendly?:boolean;renderPage?:ComponentType<LessonPageProps>;exerciseQuestions?:QuizQuestion[];exercise?:boolean;headerContext?:LessonHeaderContext;lessonNumber?:number;questions?:QuizQuestion[];book?:CourseBookLesson;initialTab?:number}

export function FirstSolfeoDocumentLesson(props: DocumentLessonProps) {
 if (props.book) return <DocumentLesson {...props} manual={props.book} />
 const number = props.lessonNumber ?? 1
 return <ModuleOnePreview key={number} number={number}>{manual => <DocumentLesson {...props} manual={manual} />}</ModuleOnePreview>
}

export function DocumentLesson({resume,nextHref:nextHrefOverride,exercise=false,headerContext,lessonNumber=1,questions,book:sourceBook,initialTab,childFriendly=false,renderPage:PageRenderer,renderCover:CoverRenderer,renderPractice:PracticeRenderer,practiceRenderers,renderQuiz:QuizRenderer,exerciseQuestions=[],authoredActivities=false,manual:preview}:DocumentLessonProps & {manual:PreviewManual}) {
 const frame=useCourseNavigation()
 const {locale,t}=useTranslation(),es=locale==='es'
 const book=useMemo(()=>{
  if(!sourceBook?.practicePerTab)return sourceBook
  const practice=practicePages(sourceBook.practice,sourceBook.id,title=>bookText(title,locale))
  return practice===sourceBook.practice?sourceBook:{...sourceBook,practice}
 },[sourceBook,locale])
 const courseSequence=useContext(CourseSequenceContext)
 const resolvedPractices=book?.chromaticPractice?[ChromaticPractice]:practiceRenderers??(((book?.module??1)===1&&(book?.number??lessonNumber)===3)?clefPractices:((book?.module??1)===1&&(book?.number??lessonNumber)===4)?ledgerPractices:((book?.module??1)===1&&(book?.number??lessonNumber)===5)?rhythmPractices:((book?.module??1)===1&&(book?.number??lessonNumber)===6)?durationPractices:undefined)
 const finalRounds=book?.courseFarewell&&book.displayModule===10
  ? lessonDictations(10,book.displayNumber??61) : null
 const dictations=book?.courseFarewell?null:lessonDictations(book?.displayModule??book?.module??1,book?.displayNumber??book?.number??lessonNumber)
 const earExam=book?.module===14&&book.number===32
 const noQuiz=book?.lessonOnly||book?.noQuiz
 const basePracticeCount=book?.lessonOnly?0:book?.practicePerTab?book.practice.length:resolvedPractices?resolvedPractices.length+(book?.includeManualPractice?1:0):1
 const practiceCount=basePracticeCount+Number(!!dictations)
 const isDictation=(index:number)=>!!dictations&&index===basePracticeCount
 const sections=[{tab:0,index:0,label:es?'Lección':'Lesson'},...Array.from({length:practiceCount},(_,index)=>({tab:1,index,label:isDictation(index)?(es?'Dictado musical':'Music dictation'):(es?'Ejercicio':'Exercise')+(basePracticeCount>1?` ${index+1}`:'')})),...(noQuiz?[]:[{tab:2,index:0,label:earExam?(es?'Examen final':'Final exam'):'Quiz'}])]
 const repertoire=Object.values(book?.vectors??{}).find(v=>v.repertoire)
 const isRepertoire=Boolean(repertoire||book?.favorite)
 const continuous=Boolean(isRepertoire||book?.courseFarewell)
 const hasCover=!continuous
 const hasStaffHistory=(book?.module??1)===1&&(book?.number??lessonNumber)===2
 const hasClefHistory=(book?.module??1)===1&&(book?.number??lessonNumber)===3
 const hasRhythmHistory=(book?.module??1)===1&&(book?.number??lessonNumber)===5
 const hasHistory=hasStaffHistory||hasClefHistory
 const manual: PreviewManual = book ?? preview
 const classId=book?.id??`local-solfeo-m01-c${String(lessonNumber).padStart(2,'0')}`
 const world=childFriendly?'kids':'classic'
 const visiblePages=manual.pages.filter((entry:ManualPage)=>!entry.world||entry.world===world)
 const pages=mergeGMajorScale(classId,visiblePages).map(entry=>comparisonPage(entry,es))
 const writingIndex=hasClefHistory?pages.findIndex(p=>p.blocks.some(b=>b.type==='treble-writing')):-1
 const pageOrder=lessonPageOrder(pages.map(p=>bookText(p.title,locale)),book?.module??1,book?.number??lessonNumber,es,writingIndex)
 if(continuous){pageOrder.pop();if(!hasCover)pageOrder.shift()}
 const dictationTitles=finalRounds?.map(({plan},i)=>
  (es?'Dictado ':'Dictation ')+(i+1)+' · '+meterName(plan)+' · '+plan.bars+(es?' compases':' measures'))??[]
 const pageTitles=[...dictationTitles,...pageOrder.map(entry=>entry.title)]
 const last=pageTitles.length-1
 const completionPage=continuous?-1:last
 const introPage=hasCover?0:-1
 const bank=book?.replaceLegacyQuiz?courseQuestions(book,locale):authoredActivities?(questions??[]):book?.module===2&&book.number===1?(questions??[]):((book?.module??1)===1&&(book?.number??lessonNumber)===6)?durationQuestions(es):mergePracticeQuestions(questions??(!book?bookQuestions(manual.quiz??[],locale):[]),[...exerciseQuestions,...transferredPracticeQuestions(book?.module??1,book?.number??lessonNumber,locale,classId)])
 const baseQuestions=mergePracticeQuestions(bank,[])
 const quizQuestions=dictations?.[3]&&!noQuiz&&!book?.dictationPracticeOnly?withPitchDictation(baseQuestions,classId,es,dictations[3]):baseQuestions
 const keys=sections.map(item=>item.tab===0?'lesson':item.tab===1?'practice:'+item.index:'quiz')
 const tracked=keys.filter((key,index)=>key==='quiz'?quizQuestions.length>0:key==='lesson'||isDictation(index-1)||!!resolvedPractices?.[index-1]||!!PracticeRenderer||hasStaffHistory||manual.practice.length>0)
 const start=resume&&tracked.includes(resume.activity)?sections[keys.indexOf(resume.activity)]:undefined
 const startPage=start?.tab===0&&resume&&Number.isInteger(resume.page)&&resume.page>0&&resume.page<=last+1?resume.page-1:0
 const returnKey = `lesson:${book?.id??lessonNumber}`
 const [savedPage,setPage]=useAchievementReturnState(`${returnKey}:page`,startPage),[savedTab,setTab]=useAchievementReturnState(`${returnKey}:tab`,start?.tab??initialTab??(exercise?1:0)),[practiceComplete,setPracticeComplete]=useAchievementReturnState(`${returnKey}:complete`,false)
 const [savedPracticeIndex,setPracticeIndex]=useAchievementReturnState(`${returnKey}:practice`,start?.index??0)
 const [sectionVisit,setSectionVisit]=useState(0)
 const practiceIndex=Math.min(savedPracticeIndex,Math.max(0,practiceCount-1))
 const ActivePractice=resolvedPractices?.[practiceIndex]??(((book?.module??1)===1&&(book?.number??lessonNumber)===2)?StaffPractice:PracticeRenderer)
 const page=Math.min(savedPage,last)
 // A stored visit may still refer to a retired practice tab.
 const tab=book?.displayModule===10&&sections.length===1?0:savedTab
 const sectionIndex=tab===0?0:tab===1?practiceIndex+1:practiceCount+tab-1
 const current=keys[sectionIndex]
 const record=useLearningSession(tracked.includes(current)?{course:SOLFEO_ID,lesson:classId,title:headerContext?.title??bookText(manual.title,locale),items:tracked,current,page,pages:last+1}:null)
 const journal=useJournal().records[recordKey(SOLFEO_ID,classId)]
 useBookTrail(sectionIndex,sections[sectionIndex]?.label??'',keys.map(key=>!!journal?.completed.includes(key)))
 const selectSection=(n:number)=>{const item=sections[n];if(!item)return;setTab(item.tab);setPage(0);setPracticeComplete(false);setSectionVisit(v=>v+1);if(item.tab===1)setPracticeIndex(item.index)}
 const finishPractice=()=>{record?.({type:'practice'});if(practiceIndex+1<practiceCount)setPracticeIndex(i=>i+1);else if(noQuiz)setPracticeComplete(true);else setTab(2)}
 const workspace=useWorkspaceLayout(childFriendly?'solfeo-kids-theory':'solfeo-theory', {...WATCH_WORKSPACE,layout:'music'})
 const [bpm,setBpm]=useState<number>(SOLFEO_DEFAULT_BPM),[volume,setVolume]=useState(.5)
 const [error,setError]=useState(false)
 const [showPlaybackNames,setShowPlaybackNames]=useState(true)
 const [linked,setLinked]=useState<BookPlaybackState>({playing:false,beat:0,beatsPerBar:4,count:0})
 const lessonTop=useRef<HTMLDivElement|null>(null)
 const narrationTarget=useRef<HTMLElement|null>(null)
 const audio=useRef<AudioContext|null>(null),request=useRef(0)
 const pulseCount=book?.favorite?.beats??repertoire?.audio?.pulses?.[0]?.beatsPerBar??4
 const metro=useMetronome({bpm,timeSignature:[pulseCount,4],countInBeats:0,silent:false,volume,liveTempo:true})
 const stop=metro.stopMetronome
 useEffect(()=>()=>{request.current++;stop();void audio.current?.close()},[stop])
 useEffect(()=>{const update=(e:Event)=>{const state=(e as CustomEvent<BookPlaybackState>).detail;if(state.playing){request.current++;stop()}setLinked(state)};window.addEventListener(BOOK_PLAYBACK_STATE,update);return()=>window.removeEventListener(BOOK_PLAYBACK_STATE,update)},[stop])
 const [click,setClick]=useExampleClick()
 const metronomeOn=linked.playing?click:metro.isPlaying
 const toggleMetronome=async()=>{
  if(linked.playing){setClick(!click);return}
  window.dispatchEvent(new Event('lmm-book-sound-start'))
  if(metro.isPlaying){request.current++;stop();return}
  setClick(true)
  const id=++request.current
  try{const ctx=audio.current??new AudioContext();audio.current=ctx;await ctx.resume();if(id!==request.current)return;metro.startMetronome(ctx);setError(false)}catch{setError(true)}
 }
 // Keep the choice across the class, including page and activity changes.
 useLayoutEffect(()=>{setClick(true)},[classId,setClick])
 useEffect(()=>{if(!click&&metro.isPlaying){request.current++;stop()}},[click,metro.isPlaying,stop])
 useEffect(()=>{request.current++;stop();window.dispatchEvent(new Event(BOOK_SOUND_STOP))},[classId,page,world,tab,practiceIndex,sectionVisit,stop])
 // Pagination starts at the lesson heading, not at the previous footer position.
 useLayoutEffect(()=>{
  if(childFriendly){
   const panel=lessonTop.current?.closest<HTMLElement>('[data-course-scroll]')
   const target=page===0?lessonTop.current?.closest<HTMLElement>('[data-kids-course]'):lessonTop.current
   if(panel&&target)panel.scrollTo({top:panel.scrollTop+target.getBoundingClientRect().top-panel.getBoundingClientRect().top,behavior:'instant'})
  }else lessonTop.current?.scrollIntoView({block:'start',behavior:'instant'})
 },[classId,page,tab,practiceIndex,sectionVisit,childFriendly])
 const dictationPage=page<dictationTitles.length
 const entry=pageOrder[page-dictationTitles.length]
 const contentIndex=entry?.contentIndex??-1
 const octavePage=entry?.kind==='octave'
 const clefLocationPage=hasClefHistory&&contentIndex===0
 const lessonTitle=(value:string)=>repertoire?repertoireTitle(bookText(value,locale),childFriendly):bookText(value,locale)
 const title=finalRounds?(es?finaleTitle.title_es:finaleTitle.title):lessonTitle(manual.title)
 // Keep the original lesson ID for audio, dictation, practice and saved progress.
 const firstModuleIndex=moduleOneSequence.indexOf(book?.number??lessonNumber)
 const coverCode=(book?.module??1)===1 && firstModuleIndex>=0
  ? '1.'+(firstModuleIndex+1)
  : (book?.displayModule??book?.module??1)+'.'+(book?.displayNumber??book?.number??lessonNumber)
 const readingTitle=title
 const authoredPage=pages[contentIndex]
 const repeatFromStart=repertoire&&authoredPage?.blocks.some(block=>block.rows?.[0]?.repeatStart)
 const currentPage=authoredPage&&repertoire?{
  ...authoredPage,title:readingTitle,
  blocks:repeatFromStart?authoredPage.blocks.flatMap(block=>block.rows?.[0]?.repeatStart?[{
   type:'p',kind:'course-note',text:es
    ?'Cuando una repetición vuelve al principio de la pieza, la barra de apertura puede omitirse. Aquí mostramos las dos barras para que veas dónde empieza y dónde termina el fragmento que se repite.'
    :'When a repeat goes back to the beginning of the piece, the opening repeat sign may be omitted. We show both signs here so you can see where the repeated passage begins and ends.'
  },block]:[block]):authoredPage.blocks
 }:authoredPage
 const [editedVolume,setEditedVolume]=useState(false)
 const practicePage=tab===1?manual.practice[book?.practicePerTab?practiceIndex:0]:undefined
 const firstBlock=(tab===0?currentPage:practicePage)?.blocks.find(b=>b.vector)
 const firstId=firstBlock?.vector??''
 const scoredPractice=tab===1&&!!firstId
 const pageKey=[classId,tab,practiceIndex,sectionVisit,page].join(':')
 const threeTempos=tab===1&&book?.module===2&&book.number===1&&practiceIndex===2
 const [tempoPage,setTempoPage]=useState('')
 if(tempoPage!==pageKey){
  setTempoPage(pageKey)
  setBpm(threeTempos?80:initialScoreTempo((manual.vectors)[firstId],firstId,firstBlock))
 }
 const lesson=useLessonTempo(pageKey,firstId,setBpm,threeTempos?undefined:SOLFEO_DEFAULT_BPM)
 const changeTempo=tab===0||threeTempos||scoredPractice?lesson.edit:setBpm
 const settings={bpm,onBpmChange:changeTempo,metronome:true,countInBars:1 as const,volume,onDemoStart:()=>{request.current++;stop();window.dispatchEvent(new Event('lmm-book-sound-start'))}}
 const nextHref=book?.courseFarewell?(childFriendly?courseSequence.next?.href??'/dashboard/courses':'/dashboard/courses'):nextHrefOverride??book?.nextHref??`/solfeo-preview?class=local-solfeo-m01-c${String(moduleOneSequence[firstModuleIndex+1]??8).padStart(2,'0')}`
 const skipPractice=()=>{
  if(sectionIndex+1<sections.length)return selectSection(sectionIndex+1)
  const next=courseSequence.next
  if(next?.onClick&&!next.href)return next.onClick()
  window.location.assign(next?.href??nextHref)
 }
 const previousDestination=courseSequence.previous??(book?.previousLesson&&{...book.previousLesson,title:lessonTitle(book.previousLesson.title)})??(book?{title:es?'Inicio del módulo':'Module welcome',href:`${nextHref.split('?')[0]}?module=${book.id.replace(/-c\d+$/, '')}`}:undefined)
 const go=(next:number)=>{request.current++;stop();setPage(Math.max(0,Math.min(last,next)))}
 const [paused,setPaused]=useState(false)
 // The note staircase and closing scale have their own controls beside Play.
 const inlineSound=tab===0&&(book?.module??1)===1&&(book?.number??lessonNumber)===1&&
   (page===completionPage||currentPage?.blocks.some(b=>b.type==='interactive'&&b.step===2))
 const showChoices=tab<2&&!dictationPage&&!inlineSound&&!(tab===1&&isDictation(practiceIndex))
 const showNames=book?.sharedPlaybackControls&&((tab===1&&!isDictation(practiceIndex))||(tab===0&&page!==introPage&&page!==completionPage))
 const namesControl=showNames&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showPlaybackNames} onChange={e=>setShowPlaybackNames(e.target.checked)}/>{es?'Mostrar nombres al sonar':'Show names during playback'}</label>
 const soundControls=(showChoices||showNames)&&<div className="flex flex-wrap items-center gap-3">
   {showChoices?<LessonSoundChoice digital={isEarTraining(classId)} names={namesControl}/>:namesControl}
 </div>
 const nextAfterFarewell=book?.courseFarewell&&childFriendly&&courseSequence.next?.href?courseSequence.next.title:null
 const pageControls=<nav aria-label={es?'Páginas de la lección':'Lesson pages'} className="cf-pages">
    <Button variant="outline" asChild={page===0&&!!previousDestination?.href} disabled={page===0&&!previousDestination} onClick={page===0?previousDestination?.onClick:()=>go(page-1)} aria-label={page===0?(es?'Anterior: ':'Previous: ')+(previousDestination?.title??''):(es?'Página anterior':'Previous page')}>{page===0&&previousDestination?.href?<Link href={previousDestination.href}><ChevronLeft size={18}/><span className="ml-1 hidden sm:inline">{es?'Anterior':'Previous'}</span></Link>:<><ChevronLeft size={18}/><span className="ml-1 hidden sm:inline">{es?'Anterior':'Previous'}</span></>}</Button>
    {isRepertoire?<span className="self-center font-medium">{readingTitle}</span>:<LessonPageMenu page={page} titles={pageTitles} onSelect={go} es={es}/>}
    {dictationPage?<Button data-advance onClick={()=>go(page+1)}>
      {page+1===dictationTitles.length?(es?'Despedida':'Farewell'):<>{es?'Siguiente':'Next'}<span className="sr-only sm:not-sr-only">{es?' dictado':' dictation'}</span></>}<ChevronRight size={18}/>
    </Button>:page===last&&dictations&&basePracticeCount===0?<Button data-advance onClick={()=>selectSection(1)}>{es?'Dictado musical':'Music dictation'}<ChevronRight size={18}/></Button>:continuous&&page===last?<Button data-advance asChild><Link aria-label={nextAfterFarewell??undefined} href={book?.courseFarewell?nextHref:courseSequence.next?.href??nextHref}>{book?.favorite&&!courseSequence.next?(es?'Finalizar curso':'Finish course'):nextAfterFarewell?<><span className="hidden sm:inline">{nextAfterFarewell}</span><span className="sm:hidden">{es?'Siguiente':'Next'}</span></>:book?.courseFarewell?(es?'Finalizar curso':'Finish course'):(isRepertoire?(es?'Siguiente':'Next'):(es?'Página siguiente':'Next page'))}<ChevronRight size={18} className="ml-1"/></Link></Button>:<Button data-advance data-cover={page===introPage||undefined} onClick={()=>page===last?(book?.lessonOnly?window.location.assign(nextHref):selectSection(1)):go(page+1)}>{page===last?(book?.lessonOnly?(es?'Siguiente clase':'Next lesson'):(es?'Siguiente: ejercicio':'Next: exercise')):(es?'Página siguiente':'Next page')}<ChevronRight size={18} className="ml-1"/></Button>}
   </nav>
 const renderLesson=(reader:ReactNode)=>finalRounds
  ? <PitchDictationPractice rounds={finalRounds} hasQuiz={false} onComplete={()=>go(last)}
      lessonPages={{page,controls:<div data-lesson-page-controls>{pageControls}</div>,farewell:reader}}/>
  : reader
 const soundTools=<>
   <div className="cf-book-tools">
    <LessonSoundButtons playing={metronomeOn} toggleMetronome={toggleMetronome}
      bpm={bpm} changeTempo={changeTempo} volume={volume} setVolume={value=>{setEditedVolume(true);setVolume(value)}}/>
    <VoiceSetupButton es={es} onOpen={()=>{request.current++;stop()}}/>
    <LessonNarration showToolNames target={narrationTarget} resetKey={pageKey} language={locale} onStart={()=>{request.current++;stop();window.dispatchEvent(new Event(BOOK_SOUND_STOP))}}/>
    {(metro.isPlaying||linked.playing)&&<span className="text-sm tabular-nums text-primary" aria-label={es?'Pulso actual':'Current beat'}>{linked.playing?linked.beat:metro.currentBeat} / {linked.playing?linked.beatsPerBar:pulseCount}{linked.count>0?` · ${es?"Precuenta":"Count-in"}`:""}</span>}
   </div>
   {error&&<p role="alert" className="text-sm">{es?'No se pudo iniciar el sonido. Vuelve a intentarlo.':'Audio could not start. Please try again.'}</p>}
 </>
 return <Recorder.Provider value={record}><ActivitySound scope={tab===0?undefined:`${classId}:${sectionIndex}:${sectionVisit}`}><PlaybackNamesContext.Provider value={{showNames:showPlaybackNames,setShowNames:setShowPlaybackNames,centralized:book?.sharedPlaybackControls,controlId:book?.sharedPlaybackControls?undefined:pages[contentIndex]?.blocks.find(b=>b.vector)?.vector}}><ManualVectorContext.Provider value={manual.vectors}><div data-course-frame ref={lessonTop} className="scroll-mt-3 space-y-5">
 <div data-lesson-first-frame data-expedition-activity={childFriendly ? (tab===0 ? dictationPage?'final-dictation':'lesson' : tab===2 ? 'quiz' : isDictation(practiceIndex) ? 'dictation' : 'exercise') : undefined}
   data-expedition-alt={childFriendly && book?.displayModule===10 && (dictationPage ? page%2===1 : (book.displayNumber??1)%2===0) || undefined} className="space-y-5 [&>header~*]:mx-3 [&>header~*]:max-w-[calc(100%-24px)] md:[&>header~*]:mx-6 md:[&>header~*]:max-w-[calc(100%-48px)]">
  <LessonHeader settings={frame&&soundControls?<CourseTool label={t('courseFrame.noteSound')} icon={<Piano size={18}/>}>
    {soundControls}
  </CourseTool>:undefined} title={page===introPage?title:readingTitle} context={headerContext&&repertoire&&page!==introPage?{...headerContext,title:readingTitle}:headerContext} tabs={<ActivityStrip count={sections.length} active={sectionIndex} label={es?'Elementos de la clase':'Class elements'}>
    {sections.map((item,i)=>{
      const done=journal?.completed.includes(keys[i])
      return <button key={i} type="button" aria-current={sectionIndex===i?'page':undefined} onClick={()=>selectSection(i)}>
        <span className="cf-tab-name"><KindIcon done={done} kind={['VIDEO','EXERCISE','QUIZ'][item.tab]}/>{item.label}</span>
        {done&&<span className="sr-only"> {es?'Completado':'Completed'}</span>}
        {sectionIndex===i&&<span className="cf-tab-indicator" aria-hidden/>}
      </button>
    })}
  </ActivityStrip>}/>
  {!frame&&soundControls}
  <PracticeSkipContext.Provider value={tab===1?skipPractice:undefined}>
  <LessonSoundInHeader.Provider value={tab<2&&!dictationPage}>
  {childFriendly && tab===1 && !isDictation(practiceIndex) && <VoyageScene stop="exercise"/>}
  <SoundPickerForPlayers enabled={!!frame && tab===1 && !isDictation(practiceIndex)}>
  {tab===0?renderLesson(<SplitWorkspace className="cf-reader" controller={workspace} initialHeight={680} sizing="content" music={
   <LessonSoundSettings.Provider value={{bpm,lesson,volume:editedVolume?volume:undefined}}>
   <article data-multiline-title={title.includes('\n')||undefined} data-paused={childFriendly && paused || undefined} data-book-page data-opening={page===introPage || undefined} data-flow-page={pages[contentIndex]?.blocks.some(b=>b.kind==='pyramid')||(hasRhythmHistory&&(page===1||page===2||page===3))||(hasHistory&&page===1)||octavePage||clefLocationPage||(page===completionPage&&!CoverRenderer&&(book?.module??1)===1&&(book?.number??lessonNumber)===1)||(book&&book.module>=3&&page!==introPage&&page!==completionPage)||undefined} ref={narrationTarget} lang={locale} aria-label={es?'Lección por páginas':'Paged lesson'} className={`${styles.page} ${pages[contentIndex]?.blocks[0]?.type==='manual-cover'?styles.greenPage:''}`} aria-live="polite">
    <div key={`${page}:${locale}`} tabIndex={0} role="region" data-reader-content aria-label={es?'Contenido de la página':'Page content'} className={styles.content}><SetReaderMotion.Provider value={childFriendly?setPaused:null}><ReaderMotion.Provider value={childFriendly ? paused : null}><ReaderPosition.Provider value={{page:page+1,pages:last+1}}>
     {childFriendly && !dictationPage && <VoyageScene stop="lesson"/>}
     <SoundPickerForPlayers enabled={!!frame && !inlineSound}>
     {page===introPage && book?.displayModule===8 && book.displayNumber===4 && <aside className="mx-auto mb-3 max-w-4xl rounded-xl border-2 border-orange-500 p-4">
      <strong className="text-lg">{es?'Cómo practicar el trémolo en esta clase':'How to practice tremolo in this lesson'}</strong>
      <p>{es?'Como el trémolo puede ser difícil de ejecutar con la voz, practica de estas dos maneras.':'Tremolo can be difficult to sing. Try these two ways to practice.'}</p>
      <p><b>{es?'Una sola nota. ':'One pitch. '}</b>{es?'Alterna las manos sobre los muslos. Da un toque suave con la derecha en el muslo derecho y otro con la izquierda en el izquierdo. Si el trémolo es medido, sigue la subdivisión. Si es libre, mantén los golpes durante todo el valor escrito.':'Alternate gentle taps on your thighs, right hand on right thigh and left hand on left thigh. For measured tremolo, follow the subdivision. For unmeasured tremolo, keep tapping throughout the written duration.'}</p>
      <p><b>{es?'Dos alturas. ':'Two pitches. '}</b>{es?'Practica en el piano digital del ejemplo. Alterna F para mi4 y J para sol4. En una pantalla táctil, toca directamente las dos teclas marcadas.':'Use the digital piano in the example. Alternate F for E4 and J for G4. On a touchscreen, tap the two marked piano keys.'}</p>
     </aside>}
     <div className={page===introPage||page===completionPage?styles.cover:bookStyles.lessonSections}>
      {hasRhythmHistory&&(page===1||page===2)?<RhythmHistory key={page} kids={childFriendly} part={page-1}/>:hasStaffHistory&&page===introPage&&childFriendly?<StaffLessonCover code={coverCode} kids={childFriendly} onStart={()=>go(1)}/>:hasStaffHistory&&page===1?<StaffHistoryIntro/>:hasClefHistory&&page===1?<ClefHistoryIntro kids={childFriendly}/>:octavePage?<OctaveReferencePage kids={childFriendly}/>:page===introPage&&book&&isEarTraining(book.id)?<EarCover es={es} title={title} moduleNumber={book.displayModule??11} number={book.displayModule+'.'+lessonNumber} pages={last+1} exercises={practiceCount} quiz={!noQuiz} onStart={()=>go(1)}/>:(page===introPage||page===completionPage)&&CoverRenderer?<CoverRenderer complete={page===completionPage}/>:page===completionPage&&(book?.module??1)===1&&(book?.number??lessonNumber)===1?<section className={styles.noteNamesConclusion}>
       <small>{es?'ORIGEN Y NOMBRES DE LAS NOTAS':'ORIGINS AND NOTE NAMES'}</small>
       <h2>{es?'¡Ya conoces los nombres de las notas!':'You know the names of the notes!'}</h2>
       <p>{es?'Conociste las notas, sus letras y su historia. Escucha sus sonidos una vez más y prepárate para practicar.':'You explored notes, their letters and their history. Listen to their sounds once more and get ready to practice.'}</p>
       <div className={styles.conclusionSummary}>
        <p><strong>{es?'Sus nombres':'Their names'}</strong>Do · Re · Mi · Fa · Sol · La · Si</p>
        <p><strong>{es?'Sus letras':'Their letters'}</strong>C · D · E · F · G · A · B</p>
        <p><strong>{es?'Su historia':'Their story'}</strong>{es?'Guido de Arezzo tomó las sílabas Ut, Re, Mi, Fa, Sol y La de un himno. Si y Do se incorporaron después.':'Guido of Arezzo took Ut, Re, Mi, Fa, Sol and La from a hymn. Si and Do came later.'}</p>
       </div>
       <SolfegeVoiceSample settings={settings}/>
       <p className={styles.conclusionReminder}>{es?'Grave y agudo: cambia la altura. Corto y largo: cambia la duración. El silencio es tiempo sin sonido.':'Low and high: pitch changes. Short and long: duration changes. Silence is time without sound.'}</p>
       <p>{es?'Cuando estés listo, continúa a «Escucha y repite».':'When you are ready, continue to “Listen and repeat”.'}</p>
      </section>:page===introPage&&!childFriendly?<BookCover es={es} title={title}
         moduleNumber={book?.chapterModule??book?.module??1} number={coverCode}
         octave={(book?.module??1)===1&&(book?.number??lessonNumber)===1} pages={last+1}
         exercises={sections.filter(section=>section.tab===1).length} quiz={sections.some(section=>section.tab===2)}
         onStart={()=>go(page+1)}/>:page===introPage||page===completionPage?<LessonStartCard inFlow showAction title={page===introPage?title:(es?['¡Bien hecho!','¡Sigues progresando!','¡Un paso más!'][(lessonNumber-1)%3]:'Well done!')} label={page===introPage?`${childFriendly?(es?"SOLFEO INFANTIL · CLASE":"SOLFEGE FOR KIDS · LESSON"):(es?"SOLFEO APLICADO · CLASE":"APPLIED SOLFEGE · LESSON")} ${coverCode}`:(es?'LECCIÓN COMPLETADA':'LESSON COMPLETE')} instructor={page===introPage?'Raffy Pérez':undefined} detail={page===introPage?(es?'Lee, escucha y comprende. Avanza una página a la vez, a tu ritmo.':'Read, listen and understand. Turn one page at a time, at your own pace.'):book?.courseFarewell?(es?'Has completado las cuarenta lecturas de este repertorio.':'You have completed all forty songs in this repertoire.'):(book?.lessonOnly?(es?'Terminaste la lección. Puedes repasar sus páginas o continuar a la siguiente clase.':'You have completed the lesson. Review its pages or continue to the next class.'):(es?'Terminaste la explicación. Continúa al ejercicio para aplicar lo aprendido.':'You have completed the lesson. Continue to the exercise to apply what you have learned.'))} pills={page===completionPage&&!CoverRenderer&&(book?.module??1)===1&&(book?.number??lessonNumber)===1?[]:es?['Escucha','Lectura','Precisión']:['Listen','Read','Precision']} action={page===completionPage?(book?.courseFarewell?(es?'Finalizar curso':'Finish course'):book?.lessonOnly?(es?'Siguiente clase':'Next lesson'):(es?'Ir al ejercicio':'Go to exercise')):(es?'Empezar lección':'Start lesson')} onStart={()=>page===completionPage?(book?.lessonOnly?window.location.assign(nextHref):selectSection(1)):go(page+1)}>{page===completionPage&&(book?.module??1)===1&&(book?.number??lessonNumber)===1&&<SolfegeVoiceSample settings={settings}/>}</LessonStartCard>:PageRenderer?<PageRenderer page={currentPage} settings={settings} onPreviousPage={page>0?()=>go(page-1):undefined} onNextPage={page<last?()=>go(page+1):undefined}/>:<ManualBookPage key={page} page={currentPage} settings={settings}/>}
    {clefLocationPage&&<PianoReferences compact/>}</div></SoundPickerForPlayers></ReaderPosition.Provider></ReaderMotion.Provider></SetReaderMotion.Provider></div>
    <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0"><VideoWatermark staticStage/></div>
   </article>
   </LessonSoundSettings.Provider>
  } footer={<div data-book-controls className="cf-book-bar">
   {soundTools}
   <div data-lesson-page-controls>{pageControls}
</div>
  </div>}/>):tab===1&&practiceComplete&&noQuiz?<div className="rounded-xl border p-8 text-center"><p>{es?"Práctica completada.":"Practice complete."}</p><Button className="mt-4" onClick={()=>selectSection(1)}>{es?"Repetir práctica":"Repeat practice"}</Button><Button asChild variant="outline" className="ml-3 mt-4"><a href={nextHref}>{es?"Siguiente clase":"Next class"}</a></Button></div>:tab===1&&dictations&&isDictation(practiceIndex)?<PitchDictationPractice key={`${classId}:dictation:${sectionVisit}`} rounds={dictations.slice(0,3)} hasQuiz={!noQuiz} onComplete={finishPractice}/>:tab===1?
   <LessonSoundSettings.Provider value={{bpm,lesson:threeTempos||scoredPractice?lesson:undefined,volume}}>
    <section ref={narrationTarget} data-illustrated-practice={childFriendly||undefined} className={[
     !isEarTraining(classId)&&bookStyles.lessonSections,
     book?.practicePerTab&&book.practice[practiceIndex]?.blocks.some(b=>b.type==='interval-practice')&&'mx-3 md:mx-6',
    ].filter(Boolean).join(' ')}>
     {book?.practicePerTab?<ScoreReadingPractice key={`${classId}:${practiceIndex}:${sectionVisit}`} page={book.practice[practiceIndex]} onComplete={finishPractice}/>:ActivePractice?<ActivePractice key={`${classId}:${practiceIndex}:${sectionVisit}`} onComplete={finishPractice}/>:<>{manual.practice.length>0&&!practiceComplete?<ManualPractice key={sectionVisit} manual={{...manual,practice:routinePages(manual.practice,book?.module??1,book?.number??lessonNumber,locale)}} number={lessonNumber} settings={settings} onComplete={finishPractice}/>:<div className="rounded-xl border p-8"><p>{es?"Práctica completada.":"Practice complete."}</p><Button onClick={()=>quizQuestions.length?setTab(2):setTab(0)}>{quizQuestions.length?(es?'Continuar al quiz':'Continue to quiz'):(es?'Volver a la lección':'Return to lesson')}</Button><Button variant="outline" onClick={()=>setPracticeComplete(false)}>{es?"Repetir práctica":"Repeat practice"}</Button></div>}</>}
    </section>
    <div className={practiceBar.toolbar} data-narration-ignore>
     <div data-book-controls className="cf-book-bar">{soundTools}</div>
    </div>
   </LessonSoundSettings.Provider>:
   <LessonSoundSettings.Provider value={{bpm:SOLFEO_DEFAULT_BPM}}>
    {childFriendly && tab===2 && <VoyageScene stop="quiz"/>}
    {tab===2&&QuizRenderer?<QuizRenderer key={sectionVisit} questions={quizQuestions} classId={classId} nextHref={nextHref}/>:tab===2&&quizQuestions.length>0?<>{book?.module===12&&book.number===8&&<details className="rounded-xl border p-4"><summary className="cursor-pointer font-semibold">{es?'Preguntas de integración del manual':'Manual integration questions'}</summary>{manual.practice.map((p,i)=><ManualBookPage key={i} page={p} settings={settings}/>)}</details>}<QuizRunner courseBook key={classId+'-quiz-'+locale+'-'+sectionVisit} classItemId={classId+'-quiz'} kind="Quiz" title={`Quiz · ${title}`} questions={quizQuestions} nextHref={nextHref}/></>:<div className="rounded-xl border p-8 text-center"><p>{tab===2?(es?'Los quizzes se incorporarán más adelante.':'Quizzes will be added later.'):(es?'Esta clase no tiene una Jam Session independiente.':'This class has no separate Jam Session.')}</p><Button variant="outline" className="mt-4" onClick={()=>setTab(0)}>{es?'Volver a la lección':'Return to lesson'}</Button></div>}
   </LessonSoundSettings.Provider>}

  </SoundPickerForPlayers>
  </LessonSoundInHeader.Provider>
  </PracticeSkipContext.Provider>
 </div>
  <CourseSequenceNavigation onCurrentClick={()=>selectSection(sectionIndex)} currentTitle={title} activity={sections[sectionIndex]?.label}
   previousActivity={sectionIndex>0?{title:sections[sectionIndex-1].label,onClick:()=>selectSection(sectionIndex-1)}:previousDestination}
   nextActivity={sectionIndex<sections.length-1?{title:sections[sectionIndex+1].label,onClick:()=>selectSection(sectionIndex+1)}:isRepertoire&&!courseSequence.next?{title:book?.favorite?(es?'Finalizar curso':'Finish course'):lessonTitle(book?.nextLessonTitle??(es?'Siguiente clase':'Next lesson')),href:nextHref}:undefined}/>
  <div className="mx-3 md:mx-6"><LocalLessonCommunity classId={classId}/></div>
 </div></ManualVectorContext.Provider></PlaybackNamesContext.Provider></ActivitySound></Recorder.Provider>
}
