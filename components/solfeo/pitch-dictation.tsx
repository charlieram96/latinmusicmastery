'use client'

import {useEffect, useRef, useState} from 'react'
import {Eraser, Redo2, Undo2, Volume2} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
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
import {LessonSoundChoice} from './human-voice-placeholder'
import {ListenExampleCard} from './listen-example-card'
import {useNoteDemonstration} from './use-note-demonstration'
import {DictationPhrase,DictationScore,type DictationDraft} from './dictation-phrase'

type BoardProps = {
  dictation: Dictation
  answer: DictationAnswer
  update: (value: DictationAnswer) => void
  quiz: boolean
  graded?: boolean
  onNext?: () => void
  last?: boolean
  hasQuiz?: boolean
}
type Snapshot = {pitches:string[]; bar:number}

function DictationBoard({dictation,answer,update,quiz,graded=false,onNext,last,hasQuiz}: BoardProps) {
  const es = useTranslation().locale === 'es'
  const {notes:target,plan}=dictation
  const {beats,bpm,bars,rhythm}=plan
  const [revealed,setRevealed] = useState(false)
  const [draft,setDraft] = useState<DictationDraft>({})
  const [bar,setBar] = useState(0)
  const [undo,setUndo] = useState<Snapshot[]>([])
  const [redo,setRedo] = useState<Snapshot[]>([])
  const [source,setSource] = useState<'prompt'|'written'|'bar'>('prompt')
  const [error,setError] = useState(false)
  const sound = useNoteDemonstration({bpm,beatsPerBar:beats,countInBars:1})
  const {pitches,listens} = answer
  const latest=useRef(answer)
  useEffect(()=>{latest.current=answer},[answer])
  const filled = filledDictation(pitches,plan)
  const slot = draft.slot ?? pitches.length
  const instruction = es
    ? 'Las voces cantan solo la sílaba «la». Identifica las notas de oído.'
    : 'Both voices sing only “la”. Identify the pitches by ear.'
  const hint = rhythm
    ? (es?'Toca una nota gris en el pentagrama y luego elige su figura abajo. Para añadir un silencio, toca el compás y elige el silencio.':'Tap a gray note on the staff, then choose its note value below. To add a rest, tap the measure and choose the rest.')
    : [
      es?'Entre las notas grises, toca la primera que escuchaste.':'Tap the gray note that matches the first sound.',
      es?'Ahora toca la segunda nota.':'Now tap the second note.',
      es?'Para cambiar una nota, tócala y elige otra.':'To change a note, tap it and choose another.',
    ][slot]
  const show = graded || (!quiz && revealed)
  const exhausted = quiz && listens >= dictationLimit
  const hearing = sound.playing && source==='prompt'
  const writing = sound.playing && source==='written'
  const singleBar = sound.playing && source==='bar'
  const {stop} = sound
  useEffect(()=>{ if (graded) stop() },[graded,stop])

  function listen(which: typeof source) {
    if ((which==='prompt' && exhausted) || graded) return
    if (which==='written') setDraft({})
    setSource(which)
    setError(false)
    const notes = which==='prompt' ? target : which==='bar' ? measures(target)[bar] : pitches
    // The excerpt supplies the melody and rhythm. Its sung solfège would
    // reveal the pitches, so use the same neutral vowels on every replay.
    void sound.play(audioSteps(notes,plan), {
      neutral:true,
      onFirstNote: which!=='written' ? ()=>update({...latest.current,listens:listens+1}) : undefined,
    }).catch(()=>{sound.stop();setError(true)})
  }
  function edit(next:Snapshot, action: 'write'|'undo'|'redo'='write') {
    if(!hearing)sound.stop()
    setDraft({})
    setRevealed(false)
    setBar(next.bar)
    setUndo(action==='undo' ? undo.slice(0,-1) : [...undo,{pitches,bar}])
    setRedo(action==='redo' ? redo.slice(0,-1) : action==='undo' ? [...redo,{pitches,bar}] : [])
    update({listens,pitches:next.pitches})
  }

  const countIn = sound.count ? (es?'Cuenta previa':'Count-in')+' · '+(beats-sound.count+1)+' / '+beats : ''
  const settings = [rhythm && keyLabel(plan.key,es),meterName(plan),Number(bpm.toFixed(2))+' BPM'].filter(Boolean).join(' · ')
  const playingBar = singleBar ? bar : sound.measure
  const detail = hearing && sound.beatNumber && bars>1 ? (es?'Compás ':'Measure ')+(playingBar+1)+' / '+bars : settings
  return <section data-pitch-dictation={quiz?'quiz':'practice'} className={styles.board} data-rhythmic={rhythm}>
    <div className={styles.layout}>
      {!graded && <div className="space-y-2">
        <div className={styles.instructions}>
          <p className="font-semibold">{instruction}</p>
          {quiz && <p>{es?`Primero oirás un compás de preparación de ${beats} pulsos.`:`First, listen for one count-in measure of ${beats} beats.`}</p>}
          <p className="text-sm">{hint}</p>
        </div>
        {quiz && <div className="flex justify-center"><LessonSoundChoice/></div>}
        {(!exhausted || hearing) && <ListenExampleCard playing={hearing}
          title={es?'Escuchar dictado':'Listen to dictation'} detail={detail}
          onClick={()=>hearing?sound.stop():listen('prompt')}/>}
        <p className="text-sm font-semibold" role="status" aria-atomic="true">
          {countIn ? <span className="text-primary tabular-nums">{countIn}</span> :
            quiz ? (es?`Escuchas disponibles · ${dictationLimit-listens} de ${dictationLimit}`:`Listens left · ${dictationLimit-listens} of ${dictationLimit}`)
            : (es?'Puedes escuchar el dictado cuantas veces quieras.':'You can listen as often as you like.')}
        </p>
        {error && <p role="alert">{es?'No se pudo iniciar el audio. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
      </div>}
      <div className={styles.input}>
        {graded ? <DictationScore plan={plan} pitches={pitches} active={null}/> :
          <DictationPhrase plan={plan} pitches={pitches} barIndex={bar} changeBar={setBar} stop={()=>{if(!hearing)stop()}}
            draft={draft} setDraft={setDraft} edit={(next,index)=>edit({pitches:next,bar:index})}
            active={writing?sound.active:null} playingBar={sound.playing&&!sound.count&&sound.beatNumber?playingBar:undefined}/>}
        {!graded && <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" size="sm" disabled={!undo.length} onClick={()=>edit(undo[undo.length-1],'undo')}><Undo2/>{es?'Deshacer':'Undo'}</Button>
          <Button type="button" variant="outline" size="sm" disabled={!redo.length} onClick={()=>edit(redo[redo.length-1],'redo')}><Redo2/>{es?'Rehacer':'Redo'}</Button>
          <Button type="button" variant="outline" size="sm" disabled={!pitches.some(p=>p!=='|')&&!draft.pitch&&!draft.dotted} onClick={()=>pitches.some(p=>p!=='|')?edit({pitches:[],bar:0}):setDraft({})}><Eraser/>{es?'Borrar':'Clear'}</Button>
        </div>}
      </div>
      {!quiz && <div className={styles.actions}>
        {bars>1 && <Button type="button" variant="outline" className="border-primary/70" aria-pressed={singleBar}
          onClick={()=>singleBar?stop():listen('bar')}><Volume2/>
          {singleBar?(es?'Detener':'Stop'):(es?'Escuchar compás ':'Listen to measure ')+(bar+1)}
        </Button>}
        <Button type="button" variant="outline" className="border-primary/70" disabled={!filled} aria-pressed={writing}
          onClick={()=>writing?stop():listen('written')}><Volume2/>
          {writing?(es?'Detener':'Stop'):(es?'Escuchar mis notas':'Listen to my notes')}
        </Button>
        <Button type="button" variant="outline" className="border-primary/70" disabled={!filled || !listens}
          aria-expanded={show} onClick={()=>{setDraft({});setRevealed(!show)}}>
          {show?(es?'Ocultar modelo':'Hide model'):(es?'Comparar con el modelo':'Compare with model')}
        </Button>
      </div>}
    </div>
    {show && <div className="mt-3 space-y-2 rounded-xl border border-primary/40 p-3">
      <p className="font-semibold">{es?'Modelo':'Model'}{!rhythm && ' · '+dictationLabel(target,es)}</p>
      <DictationScore model plan={plan} pitches={target} active={hearing?sound.active:null}/>
      {plan.excerpt && <p className="text-sm">{es?'Clase':'Lesson'} {plan.excerpt.source} · {es?'Página':'Page'} {plan.excerpt.page}</p>}
      {!rhythm && <p>{es?'Tu escritura':'Your notes'} · {dictationLabel(pitches,es)}</p>}
    </div>}
    {!quiz && <PracticeCompletionButton className="mt-4" disabled={!show} onClick={onNext}
      reminder={es?'Escucha el dictado, completa el pentagrama y compáralo con el modelo.':'Listen, complete the staff and compare it with the model.'}>
      {last?hasQuiz?(es?'Continuar al quiz':'Continue to quiz'):(es?'Terminar práctica':'Finish practice'):(es?'Siguiente dictado':'Next dictation')} →
    </PracticeCompletionButton>}
  </section>
}

export function DictationQuizInput({question,answer,onChange,isGraded}: QuestionInputProps) {
  const plan=questionPlan(question)
  return <DictationBoard quiz dictation={{notes:question.correct_answer!.split(' '),plan}} answer={readDictation(answer,plan)} update={onChange} graded={isGraded}/>
}

function PracticeRound({dictation,onNext,last,hasQuiz}:Pick<BoardProps,'dictation'|'onNext'|'last'|'hasQuiz'>) {
  const [answer,update] = useState<DictationAnswer>({pitches:[],listens:0})
  return <DictationBoard quiz={false} dictation={dictation} answer={answer} update={update}
    last={last} hasQuiz={hasQuiz} onNext={onNext}/>
}

const firstRounds = initialRounds
export function PitchDictationPractice({onComplete,rounds=firstRounds,hasQuiz=true}:{onComplete:()=>void;rounds?:Dictation[];hasQuiz?:boolean}) {
  const es = useTranslation().locale==='es', kids = useLearningMode()==='kids'
  const [round,setRound] = useState(-1)
  const {skip,advance}=usePracticeRounds(round<rounds.length-1?()=>setRound(round+1):undefined,onComplete)
  const stage=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(round>0) stage.current?.scrollIntoView?.({block:'start'})
  },[round])
  const title = es?'Dictado musical':'Music dictation'
  const bars=Math.max(...rounds.map(r=>r.plan.bars))
  const keys=Array.from(new Set(rounds.map(r=>keyLabel(r.plan.key,es)))).join(' · ')
  const {rhythm}=rounds[0].plan
  const detail = rhythm
    ? (es?'Escucha la melodía y escribe cada compás con sus notas y silencios. Compara tu versión con el modelo.':'Listen to the melody and write each measure with its notes and rests. Compare your version with the model.')
    : (es?'Escucha dos notas y colócalas en orden en el pentagrama. Compara tu escritura con el modelo. Practica sin calificación.':'Listen to two notes and place them on the staff in order. Compare your work with the model. This practice is ungraded.')
  if (round<0) return <LessonStartCard inFlow title={title} label={es?'Entrenamiento auditivo':'Ear training'}
    detail={detail} pills={[rhythm?keys:'2/4',rounds.length+(es?' dictados':' dictations'),...(bars>1?[(es?'Hasta '+bars+' compases':'Up to '+bars+' measures')]:[])]} action={es?'Comenzar':'Start'} onStart={()=>setRound(0)}/>
  const heading = `${title} · ${round+1} / ${rounds.length}`
  const {beats,bars:count}=rounds[round].plan
  const meter=meterName(rounds[round].plan)
  const instruction = rhythm
    ? (es?`Escucha un compás de preparación (${beats} pulsos) y después ${count===1?'un compás':count+' compases'} de ${meter}.`:`Listen for one count-in measure (${beats} beats), then ${count===1?'one measure':count+' measures'} in ${meter}.`)
    : (es?'Tras un compás de preparación de dos pulsos, escucharás una nota por pulso. Puedes usar el Do4 de referencia.':'After one two-beat count-in measure, you’ll hear one note per beat. You can use C4 as a reference.')
  const last=round===rounds.length-1
  const routine = <PracticeSkipContext.Provider value={skip}><PracticeRound key={'dictation-'+round} dictation={rounds[round]} last={last} hasQuiz={hasQuiz}
    onNext={advance}/></PracticeSkipContext.Provider>
  return <div ref={stage} className="scroll-mt-56">{kids ? <GardenFrame title={heading} detail={instruction} mascotMessage={es?'Sigue el pulso y escucha cómo se mueve la melodía.':'Follow the beat and listen to how the melody moves.'}>{routine}</GardenFrame>
    : <section className="space-y-4 rounded-2xl border px-2 py-5 text-center sm:p-6">
        <h2 className="font-heading text-xl font-bold">{heading}</h2><p>{instruction}</p>{routine}
      </section>}</div>
}
