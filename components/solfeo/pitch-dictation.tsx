'use client'
import {VoyageScene} from '@/components/solfeo-kids/voyage-scene'
import {useContext as useReaderContext} from 'react'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import {useSubdivision} from '@/components/solfeo/subdivision-control'
import {dictationTempo} from '@/lib/solfeo/course-tempo'

import {useEffect, useRef, useState, type ReactNode} from 'react'
import {LessonSoundSettings} from './use-live-sound'
import {DictationToolbar,type DictationMix} from './dictation-toolbar'
import {LessonPageMenu} from './lesson-page-menu'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import {Eraser, Redo2, Undo2, Volume2} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {LessonStartCard} from '@/components/playsense-studio/shared/lesson-start-card'
import {Button} from '@/components/ui/button'
import type {QuestionInputProps} from '@/components/class-viewer/lesson-viewer/quiz/input-props'
import {initialRounds, meterName, type Dictation} from '@/lib/solfeo/dictation-course'
import {
  audioSteps, dictationLabel, dictationLimit, filledDictation, keyLabel, measures, questionPlan,
  readDictation, type DictationAnswer,
} from '@/lib/solfeo/pitch-dictation'
import styles from './pitch-dictation.module.css'
import {PracticeCompletionButton,PracticeSkipContext,usePracticeRounds} from './practice-completion-button'
import {ActivitySound,useCourseVoice} from './aurielle-provider'
import {LessonSoundChoice} from './human-voice-placeholder'
import {ListenExampleCard} from './listen-example-card'
import {useNoteDemonstration} from './use-note-demonstration'
import {DictationGuide} from './dictation-guide'
import {DictationPhrase,DictationScore,type DictationDraft} from './dictation-phrase'

type BoardProps = {
  dictation: Dictation
  answer: DictationAnswer
  update: (value: DictationAnswer) => void
  quiz: boolean
  graded?: boolean
  mix:DictationMix
  changeMix:(edit:Partial<DictationMix>)=>void
  lessonControls?:ReactNode
  navigation?:{page:number;titles:string[];go:(page:number)=>void;canFinish:boolean;reviewed:boolean;review:(value:boolean)=>void}
  onNext?: () => void
  last?: boolean
  hasQuiz?: boolean
}
type Snapshot = {pitches:string[]; bar:number}

function DictationBoard(props:BoardProps){
  const bpm=props.mix.tempo??dictationTempo(props.dictation.notes)
  return <ActivitySound scope="dictation">
    <LessonSoundSettings.Provider value={{bpm,volume:props.mix.volume}}>
      <DictationPlayer {...props} bpm={bpm}/>
    </LessonSoundSettings.Provider>
  </ActivitySound>
}

function DictationPlayer({dictation,answer,update,quiz,graded=false,onNext,last,hasQuiz,mix,changeMix,lessonControls,navigation,bpm}: BoardProps & {bpm:number}) {
  const es = useTranslation().locale === 'es'
  const {notes:target,plan}=dictation
  const {beats,bars,rhythm}=plan
  const instructions=useRef<HTMLDivElement>(null)
  const [beamed,setBeamed]=useState(true)
  const [revealed,setRevealed] = useState(false)
  const [draft,setDraft] = useState<DictationDraft>({})
  const [bar,setBar] = useState(0)
  const [undo,setUndo] = useState<Snapshot[]>([])
  const [redo,setRedo] = useState<Snapshot[]>([])
  const [source,setSource] = useState<'prompt'|'written'|'bar'>('prompt')
  const [error,setError] = useState(false)
  const subdivision = useSubdivision(es, !!plan.compound)
  const sound = useNoteDemonstration({bpm,beatsPerBar:beats,countInBars:1,volume:mix.volume,subdivide:subdivision.subdivide})
  const {pitches,listens} = answer
  const latest=useRef(answer)
  useEffect(()=>{latest.current=answer},[answer])
  const filled = filledDictation(pitches,plan)
  const show = graded || (!quiz && revealed)
  const review = show && filled
  const [reviewHidden,setReviewHidden]=useState(false)
  const scoreArea=useRef<HTMLDivElement>(null)
  const modelHeading=useRef<HTMLDivElement>(null)
  const modelVisible=show && !(graded && reviewHidden)
  // The heading is the midpoint of the two staves. Only scroll on opening,
  // never during playback or when mounting an already graded exam sheet.
  const wasVisible=useRef(modelVisible)
  useEffect(()=>{
    if(modelVisible&&!wasVisible.current)modelHeading.current?.scrollIntoView?.({block:'center',inline:'nearest'})
    wasVisible.current=modelVisible
  },[modelVisible])
  useEffect(()=>{
    if(!modelVisible || !scoreArea.current)return
    const [written,original]=scoreArea.current.querySelectorAll<HTMLDivElement>(`.${styles.score}`)
    if(!written || !original)return
    // On narrow screens the student may already be looking at the last bar.
    const align=(from:HTMLElement,to:HTMLElement)=>{
      const range=from.scrollWidth-from.clientWidth
      if(range<=0)return
      const next=from.scrollLeft/range*(to.scrollWidth-to.clientWidth)
      if(Math.abs(next-to.scrollLeft)>1)to.scrollLeft=next
    }
    const followWritten=()=>align(written,original)
    const followOriginal=()=>align(original,written)
    followWritten()
    written.addEventListener('scroll',followWritten)
    original.addEventListener('scroll',followOriginal)
    return ()=>{
      written.removeEventListener('scroll',followWritten)
      original.removeEventListener('scroll',followOriginal)
    }
  },[modelVisible,graded])
  const {voice,singer}=useCourseVoice()
  const instruction = review
    ? (es?'Compara el modelo con tu escritura. Las voces cantan el nombre de cada nota.':'Compare the model with your notes. Both voices sing the note names.')
    : (es?'Escucha el piano y completa todos los compases. Si eliges una voz, cantará «la» hasta que compruebes el resultado.':'Listen to the piano and complete every measure. If you choose a voice, it will sing “la” until you check your work.')
  const drag=!!useReaderContext(IllustratedReader)
  const hint = drag?(es?'Arrastra cada figura o silencio al compás. Para corregir una altura, toca la nota y usa ↑ o ↓.':'Drag a note or rest to the measure. To correct a pitch, tap the note and use ↑ or ↓.'):es?'Toca una nota gris y elige su figura. Para escribir un silencio, toca el compás y elige el silencio. Para corregir una nota, selecciónala y usa ↑ y ↓ en la pantalla o en el teclado. Cada pulsación cambia un semitono.':'Tap a gray note and choose its value. To enter a rest, tap the measure and choose the rest. To change a note, select it and use ↑ and ↓ on screen or on your keyboard. Each press moves one semitone.'
  const exhausted = quiz && listens >= dictationLimit
  const hearing = sound.playing && source==='prompt'
  const writing = sound.playing && source==='written'
  const singleBar = sound.playing && source==='bar'
  const {stop} = sound
  useEffect(()=>{stop()},[review,graded,stop])

  function listen(which: typeof source) {
    if (!review && (graded || (which==='prompt' && exhausted))) return
    if (which==='written') setDraft({})
    setSource(which)
    setError(false)
    const notes = which==='prompt' ? target : which==='bar' ? measures(target)[bar] : pitches
    const timbre=voice ? singer : 'piano'
    void sound.play(audioSteps(notes,plan), {
      timbre,neutral:!review&&timbre!=='piano',holdNamed:review&&timbre!=='piano',minimumBpm:40,
      onFirstNote: !review && (which==='prompt'||which==='bar') ? ()=>update({...latest.current,listens:listens+1}) : undefined,
    }).catch(()=>{sound.stop();setError(true)})
  }
  function edit(next:Snapshot, action: 'write'|'undo'|'redo'='write') {
    if(action!=='write' && scoreArea.current?.querySelector('[data-drag-notes]')){
      scoreArea.current.querySelector('[data-staff-viewport]')?.scrollIntoView?.({block:'nearest'})
    }
    if(review||!hearing)sound.stop()
    setDraft({})
    setRevealed(false)
    navigation?.review(false)
    setBar(next.bar)
    setUndo(action==='undo' ? undo.slice(0,-1) : [...undo,{pitches,bar}])
    setRedo(action==='redo' ? redo.slice(0,-1) : action==='undo' ? [...redo,{pitches,bar}] : [])
    update({listens,pitches:next.pitches})
  }

  function hideModel(){
    if(graded){setReviewHidden(true);return}
    setRevealed(false)
  }
  const comparison=modelVisible ? <div className="min-w-0 space-y-2">
    <div ref={modelHeading} className="flex flex-wrap items-center justify-center gap-2">
      <h3 className="font-semibold">{es?'Modelo original':'Original model'}</h3>
      <Button type="button" size="sm" variant="outline" className="border-primary/70" aria-expanded onClick={hideModel}>
        {es?'Ocultar modelo':'Hide model'}
      </Button>
    </div>
    <DictationScore model beamed={beamed} plan={plan} pitches={target} active={hearing?sound.active:null}
      playingBar={hearing&&sound.beatNumber?sound.measure:undefined}/>
    {plan.excerpt && <p className="text-sm">{es?'Clase':'Lesson'} {plan.excerpt.source} · {plan.excerpt.exercise ? (es?'Ejercicio':'Exercise')+' '+plan.excerpt.exercise : (es?'Página':'Page')+' '+plan.excerpt.page}</p>}
    {!rhythm && <div className="text-sm">
      <p>{es?'Modelo':'Model'} · {dictationLabel(target,es)}</p>
      <p>{es?'Tu escritura':'Your notes'} · {dictationLabel(pitches,es)}</p>
    </div>}
  </div> : graded ? <div className={styles.actions}>
    <Button type="button" variant="outline" className="border-primary/70" aria-expanded={false} onClick={()=>setReviewHidden(false)}>
      {es?'Mostrar modelo':'Show model'}
    </Button>
  </div> : null
  const countIn = sound.count ? (es?'Cuenta previa':'Count-in')+' · '+(beats-sound.count+1)+' / '+beats : ''
  const settings = [keyLabel(plan.key,es),meterName(plan),Number(bpm.toFixed(2))+' BPM'].filter(Boolean).join(' · ')
  const playingBar = singleBar ? bar : sound.measure
  const detail = settings+(hearing && sound.beatNumber && bars>1 ? (es?' · Compás ':' · Measure ')+(playingBar+1)+' / '+bars : '')
  const help=<>
          <p className="font-semibold">{instruction}</p>
          <p>{es?`Primero oirás un compás de preparación de ${beats} pulsos.`:`First, listen for one count-in measure of ${beats} beats.`}</p>
          {!graded && <><p className="text-sm">{hint}</p><DictationGuide/></>}
  </>
  return <section data-pitch-dictation={quiz?'quiz':'practice'} className={styles.board} data-rhythmic={rhythm}>
    <div data-score-layout="" className={styles.layout}>
      {(!graded || review) && <div data-dictation-sound="" className="space-y-2">
        <div data-dictation-instructions="" ref={instructions} className={styles.instructions}>
          {drag&&!quiz&&!review?<details>
            <summary>{es?'Guía de escucha y escritura':'Listening and writing guide'}</summary>
            {help}
          </details>:help}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <LessonSoundChoice/>
        </div>
        {(review || !exhausted || hearing) && <ListenExampleCard playing={hearing}
          title={review?(es?'Escuchar modelo':'Listen to model'):(es?'Escuchar dictado':'Listen to dictation')} detail={review||voice?detail:'Piano · '+detail}
          onClick={()=>hearing?sound.stop():listen('prompt')}/>}
        <p className="text-sm font-semibold" role="status" aria-atomic="true">
          {countIn ? <span className="text-primary tabular-nums">{countIn}</span> :
            quiz && !review ? (es?`Escuchas disponibles · ${dictationLimit-listens} de ${dictationLimit}`:`Listens left · ${dictationLimit-listens} of ${dictationLimit}`)
            : (es?'Puedes escuchar el dictado cuantas veces quieras.':'You can listen as often as you like.')}
        </p>
        {error && <p role="alert">{es?'No se pudo iniciar el audio. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
      </div>}
      <div data-score-input="" ref={scoreArea} className={styles.input}>
        {subdivision.control(sound.playing)}
        {graded ? <>
          <DictationScore plan={plan} pitches={pitches} active={writing?sound.active:null} beamed={beamed}
            playingBar={writing&&sound.beatNumber?sound.measure:undefined}/>
          {comparison}
        </> :
          <DictationPhrase comparison={comparison} beamed={beamed} setBeamed={setBeamed} plan={plan} pitches={pitches} barIndex={bar} changeBar={setBar} stop={()=>{if(!hearing)stop()}}
            draft={draft} setDraft={setDraft} edit={(next,index)=>edit({pitches:next,bar:index})}
            active={writing?sound.active:null} playingBar={sound.playing&&!sound.count&&sound.beatNumber?playingBar:undefined}/>}
        {!graded && <div data-dictation-history="" className="flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" size="sm" disabled={!undo.length} onClick={()=>edit(undo[undo.length-1],'undo')}><Undo2/>{es?'Deshacer':'Undo'}</Button>
          <Button type="button" variant="outline" size="sm" disabled={!redo.length} onClick={()=>edit(redo[redo.length-1],'redo')}><Redo2/>{es?'Rehacer':'Redo'}</Button>
          <Button type="button" variant="outline" size="sm" disabled={!pitches.some(p=>p!=='|')&&!draft.pitch&&!draft.dotted} onClick={()=>pitches.some(p=>p!=='|')?edit({pitches:[],bar:0}):setDraft({})}><Eraser/>{es?'Borrar':'Clear'}</Button>
        </div>}
      </div>
      {(!quiz || review) && <div data-dictation-review="" className={styles.actions}>
        {!quiz && bars>1 && <Button type="button" variant="outline" className="border-primary/70" aria-pressed={singleBar}
          onClick={()=>singleBar?stop():listen('bar')}><Volume2/>
          {singleBar?(es?'Detener':'Stop'):(es?'Escuchar compás ':'Listen to measure ')+(bar+1)}
        </Button>}
        <Button type="button" variant="outline" className="border-primary/70" disabled={!filled} aria-pressed={writing}
          onClick={()=>writing?stop():listen('written')}><Volume2/>
          {writing?(es?'Detener':'Stop'):(es?'Escuchar mis notas':'Listen to my notes')}
        </Button>
        {!quiz && !show && <Button type="button" variant="outline" className="border-primary/70" disabled={!filled || !listens}
          aria-expanded={false} onClick={()=>{setDraft({});setRevealed(true);navigation?.review(true)}}>
          {es?'Comparar con el modelo':'Compare with model'}
        </Button>}
      </div>}
    </div>
    {!graded && <DictationToolbar target={instructions} beats={beats} bpm={Number(bpm.toFixed(2))}
      playing={sound.playing} beat={sound.count?beats-sound.count+1:sound.beatNumber} volume={mix.volume} change={changeMix}>
      {lessonControls}
      {navigation && <nav className="cf-pages" data-lesson-page-controls aria-label={es?'Páginas del dictado':'Dictation pages'}>
        <Button type="button" variant="outline" aria-label={es?'Página anterior':'Previous page'}
          onClick={()=>navigation.go(navigation.page-1)}><ChevronLeft size={18}/><span>{es?'Anterior':'Previous'}</span></Button>
        <LessonPageMenu page={navigation.page} titles={navigation.titles} es={es} onSelect={navigation.go}/>
        <PracticeCompletionButton type="button" data-advance disabled={!navigation.reviewed || (last&&!navigation.canFinish)} onClick={onNext}
          reminder={es?'Revisa cada dictado y compáralo con el modelo.':'Review each dictation and compare it with the model.'}>
          {last?hasQuiz?(es?'Continuar al quiz':'Continue to quiz'):(es?'Terminar práctica':'Finish practice'):(es?'Siguiente dictado':'Next dictation')}<ChevronRight size={16}/>
        </PracticeCompletionButton>
      </nav>}
    </DictationToolbar>}
  </section>
}

export function DictationQuizInput({question,answer,onChange,isGraded}: QuestionInputProps) {
  const plan=questionPlan(question)
  const [mix,setMix]=useState<DictationMix>({volume:.7})
  return <DictationBoard key={question.id} mix={mix} changeMix={edit=>setMix(prev=>({...prev,...edit}))} quiz dictation={{notes:question.correct_answer!.split(' '),plan}} answer={readDictation(answer,plan)} update={onChange} graded={isGraded}/>
}

const firstRounds = initialRounds
type LessonPages = {page:number; controls:ReactNode; farewell:ReactNode}
export function PitchDictationPractice({onComplete,rounds=firstRounds,hasQuiz=true,lessonPages}:{
  onComplete:()=>void;rounds?:Dictation[];hasQuiz?:boolean;lessonPages?:LessonPages
}) {
  const es = useTranslation().locale==='es', kids = useLearningMode()==='kids'
  const [practiceRound,setRound] = useState(-1)
  // In 10.61 the reader owns the current page. Keep this component mounted
  // on the farewell so returning to any dictation restores the student's work.
  const round=lessonPages?.page??practiceRound
  const [volume,setVolume]=useState(.7)
  const [tempos,setTempos]=useState<Record<number,number>>({})
  const [attempts,setAttempts]=useState(()=>rounds.map(()=>({answer:{pitches:[],listens:0} as DictationAnswer,reviewed:false})))
  const save=(patch:Partial<typeof attempts[number]>)=>setAttempts(items=>items.map((item,i)=>i===round?{...item,...patch}:item))
  const titles=rounds.map(({plan},index)=>(es?'Dictado ':'Dictation ')+(index+1)+' · '+meterName(plan)+' · '+plan.bars+
    (es?(plan.bars===1?' compás':' compases'):(plan.bars===1?' measure':' measures')))
  const {skip,advance}=usePracticeRounds(round<rounds.length-1?()=>setRound(round+1):undefined,onComplete)
  const stage=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(round>0 || (kids && round===0)) stage.current?.scrollIntoView?.({block:'start'})
  },[round,kids])
  const title = es?'Dictado musical':'Music dictation'
  const bars=Math.max(...rounds.map(r=>r.plan.bars))
  const keys=Array.from(new Set(rounds.map(r=>keyLabel(r.plan.key,es)))).join(' · ')
  const detail = es?'Escucha la melodía y escribe cada compás con sus notas y silencios. Compara tu versión con el modelo.':'Listen to the melody and write each measure with its notes and rests. Compare your version with the model.'
  if (lessonPages && round>=rounds.length) return lessonPages.farewell
  if (round<0) return <>{kids && <VoyageScene stop="dictation"/>}<LessonStartCard inFlow title={title} label={es?'Entrenamiento auditivo':'Ear training'}
    detail={detail} pills={[keys,rounds.length+(es?' dictados':' dictations'),...(bars>1?[(es?'Hasta '+bars+' compases':'Up to '+bars+' measures')]:[])]} action={es?'Comenzar':'Start'} onStart={()=>setRound(0)}/></>
  const heading = `${title} · ${round+1} / ${rounds.length}`
  const {bars:count}=rounds[round].plan
  const meter=meterName(rounds[round].plan)
  const whole=rounds[round].notes.length===1 && rounds[round].notes[0].endsWith('/1')
  const instruction = whole
    ? (es?'Escucha una redonda de cuatro pulsos. Identifica su altura y escríbela en un compás de 4/4.':'Listen to one four-beat whole note. Identify its pitch and write it in one measure of 4/4.')
    : (es?`Escribe ${count===1?'un compás':count+' compases'} de ${meter}.`:`Write ${count===1?'one measure':count+' measures'} in ${meter}.`)
  const last=round===rounds.length-1
  const routine = <PracticeSkipContext.Provider value={skip}>
    <DictationBoard key={round} dictation={rounds[round]} quiz={false} last={last} hasQuiz={hasQuiz}
      answer={attempts[round].answer} update={answer=>save({answer})} onNext={advance}
      mix={{volume,tempo:tempos[round]}} changeMix={({volume,tempo})=>{
        if(volume!==undefined)setVolume(volume)
        if(tempo!==undefined)setTempos(prev=>({...prev,[round]:tempo}))
      }}
      lessonControls={lessonPages?.controls}
      navigation={lessonPages?undefined:{page:round,titles,go:setRound,reviewed:attempts[round].reviewed,review:reviewed=>save({reviewed}),
        canFinish:attempts.every(item=>item.reviewed)}}/>
  </PracticeSkipContext.Provider>
  if(kids) {
    const beats=rounds[round].plan.beats
    return <section ref={stage} data-dictation-sheet="" className="scroll-mt-56">
      <VoyageScene stop="dictation" badge={<>{es?'Dictado':'Dictation'} {round+1} {es?'de':'of'} {rounds.length}</>}>
        <h2>{whole
          ? es?'Escucha y arrastra la redonda al pentagrama.':'Listen and drag the whole note to the staff.'
          : es?'Escucha y arrastra las figuras y los silencios.':'Listen and drag the notes and rests.'}</h2>
      </VoyageScene>
      <p data-dictation-meter="">{count} {count===1?(es?'compás de':'measure of'):(es?'compases de':'measures of')} {meter} · {beats} {es?'pulsos por compás':'beats per measure'}</p>
      {routine}
    </section>
  }
  return <div ref={stage} className="scroll-mt-56"><section className="space-y-4 rounded-2xl border px-2 py-5 text-center sm:p-6">
        <h2 className="font-heading text-xl font-bold">{heading}</h2><p>{instruction}</p>{routine}
      </section></div>
}
