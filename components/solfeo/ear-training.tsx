'use client'
import {SOLFEO_DEFAULT_BPM} from '@/lib/solfeo/course-tempo'

import {useContext,useRef,useState,type Dispatch,type SetStateAction} from 'react'
import {DictationGuide} from './dictation-guide'
import {PitchControls,pitchKeys} from './dictation-pitch-controls'
import {DictationToolbar,type DictationMix} from './dictation-toolbar'
import {LessonSoundSettings} from './use-live-sound'
import dictationStyles from './pitch-dictation.module.css'
import {ChevronRight, Eye, BookOpen} from 'lucide-react'
import type {QuizQuestion} from '@/types/modules'
import {lessonNote} from '@/lib/solfeo/notes'
import {earLessons,earName,earSteps,shuffled} from '@/lib/solfeo/ear-training'
import {useAchievementReturnState} from '@/hooks/use-achievement-return-state'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {LessonStartCard} from '@/components/playsense-studio/shared/lesson-start-card'
import {QuizRunner} from '@/components/class-viewer/lesson-viewer/quiz-runner'
import {Button} from '@/components/ui/button'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {PracticeCompletionButton,PracticeSkipContext,usePracticeRounds} from './practice-completion-button'
import {earRoutines} from '@/lib/solfeo/ear-routines'
import {BeatGame,FieldGame,KeyCard,MovingStaff} from './ear-games'
import {blindFieldGame,drawRounds,guidedOptions,path,skills,type Skill,type Options,type Challenge} from '@/lib/solfeo/ear-path'
import {remember} from './ear-progress'
import studio from './ear-studio.module.css'
import {SkillMark,familyStyle} from './ear-stage'
import stage from './ear-stage.module.css'
import {EarMic} from './ear-mic'
import {EarSpectrum} from './ear-spectrum'
import {EarProgress,EarTracker,tracker,duePitches} from './ear-progress'
import {EarListen,useEarInstrument} from './ear-prompt'
import {EarModel,EarKeyboard,EarStaff} from './ear-model'
import s from './ear-training.module.css'

import {earText} from '@/lib/solfeo/ear-text'
import {Hearing} from './hearing-journey'

export function EarPage({number,step,title,settings}:{number:number;step:number;title:string;settings:DemonstrationSettings&{volume?:number}}){
  const es=useTranslation().locale==='es',kids=useLearningMode()==='kids'
  const instrument=useEarInstrument()
  const copy=earText[number-1].pages[step]
  const page=<div className={s.sheet}>
    {!kids&&<><div className={s.label}>{es?'Entrena tu oído · Oído absoluto':'Train your ear · Perfect pitch'}</div><h2>{title}</h2></>}
    <p>{copy.text[es?0:1]}</p>
    {number===1&&step===0&&<Hearing es={es}/>}
    {number===1&&step===1&&<details className={s.fold}>
      <summary><BookOpen size={18}/>{es?'¿Se puede entrenar de adulto?':'Can adults train this skill?'}</summary>
      <p>{es?'En estudios con adultos, algunas personas mejoraron mucho al identificar notas y otras avanzaron de forma más gradual. Prueba con distintos timbres y octavas. Reconocer una nota con un instrumento no garantiza reconocerla con otro.':'In adult studies, some listeners improved substantially at naming notes while others progressed gradually. Try different tone colors and octaves. Recognizing a note on one instrument does not guarantee you will recognize it on another.'}</p>
      <small>Psychonomic Bulletin &amp; Review · doi 10.3758/s13423-024-02620-2 · PubMed 36690914</small>
    </details>}
    <p>{copy.tip[es?0:1]}</p>
    <EarModel key={step} pitches={copy.pitches} bpm={settings.bpm} volume={settings.volume} chord={number>=27&&number<=29}/>
    {number===19&&<>
      <EarSpectrum es={es} pitch="C4" timbre={instrument}/>
      <a className="text-center underline" href="/ear-training/ear-bank/LMM-Ear-Bank.zip" download>
        {es?'Descargar banco de 25 timbres · SFZ, WAV y MIDI':'Download the 25-instrument bank · SFZ, WAV and MIDI'} (53 MB)
      </a>
    </>}
    {[3,31,32].includes(number)&&<EarProgress es={es}/>}
  </div>
  return kids?<GardenFrame title={title} detail={es?'Detectives del sonido':'Sound detectives'} mascotMessage={es?'Toca una nota y canta su eco.':'Tap a note and sing its echo.'}>{page}</GardenFrame>:page
}

type Practice=typeof earRoutines[number][number]

type Edits={history:string[][];cursor:number}
function Transcription({es,count,readOnly,edits,setEdits,active}:{es:boolean;count:number;readOnly:boolean;edits:Edits;setEdits:Dispatch<SetStateAction<Edits>>;active:number|null}){
  const [flats,setFlats]=useState(false)
  const {history,cursor}=edits
  const draft=history[cursor]
  const [slot,select]=useState<number>()
  const pitch=readOnly||slot===undefined?undefined:draft[slot]
  function tune(next?:string){
    if(next && pitch && next!==pitch)update(draft.map((p,i)=>i===slot?next:p))
  }
  function update(next:string[]){
    setEdits({history:[...history.slice(0,cursor+1),next],cursor:cursor+1})
  }
  return <div className={s.model} onKeyDown={pitchKeys(pitch,tune,'C')}>
    <strong aria-live="polite">{es?'Mis notas':'My notes'} · {draft.length} / {count}</strong>
    <EarStaff pitches={draft} slots={count} active={readOnly&&active!==null?[active]:pitch&&slot!==undefined?[slot]:[]}
      onHit={readOnly?undefined:i=>select(i===slot?undefined:i)}/>
    {readOnly&&<small>{es?'Compara las alturas. Do♯ y Re♭, por ejemplo, suenan igual en el piano.':'Compare pitches. C♯ and D♭, for example, sound alike on the piano.'}</small>}
    {!readOnly&&<>
      <small>{es?'Toca el piano para escribir en silencio. Una blanca por compás de 2/4. Selecciona una nota escrita y usa ↑ y ↓ en la pantalla o en el teclado para moverla por semitonos.':'Tap the piano to write silently. One half note per 2/4 measure. Select a written note and use ↑ and ↓ on screen or on your keyboard to move by semitones.'}</small>
      <DictationGuide pitchOnly/>
      <div className={s.tags} role="group" aria-label={es?'Escritura de las teclas negras':'Black key spelling'}>
        <button type="button" aria-pressed={!flats} onClick={()=>setFlats(false)}>{es?'Sostenidos ♯':'Sharps ♯'}</button>
        <button type="button" aria-pressed={flats} onClick={()=>setFlats(true)}>{es?'Bemoles ♭':'Flats ♭'}</button>
      </div>
      <EarKeyboard pitches={[]} compact flats={flats} onKey={p=>{if(draft.length<count){select(undefined);update([...draft,p])}}}/>
      <div className={dictationStyles.board}><div className={dictationStyles.tools}>
        <PitchControls pitch={pitch} tune={tune} keyName="C"/>
      </div></div>
      <div className={s.tags}>
        <Button variant="outline" disabled={!cursor} onClick={()=>setEdits({history,cursor:cursor-1})}>{es?'Deshacer':'Undo'}</Button>
        <Button variant="outline" disabled={cursor+1===history.length} onClick={()=>setEdits({history,cursor:cursor+1})}>{es?'Rehacer':'Redo'}</Button>
        <Button variant="outline" disabled={!draft.length} onClick={()=>update([])}>{es?'Borrar':'Clear'}</Button>
      </div>
    </>}
  </div>
}

function EarRound({cue,practice,next,last,skill,octave}:{octave:number;skill?:Skill;cue:Challenge;practice:Practice;next:()=>void;last:boolean}){
  const es=useTranslation().locale==='es'
  const {pitches,cents}=cue
  const [mix,setMix]=useState<DictationMix>({volume:.7})
  const targetText=useRef<HTMLDivElement>(null)
  const parent=useContext(LessonSoundSettings)
  const bpm=parent.bpm??mix.tempo??SOLFEO_DEFAULT_BPM
  const sound=useNoteDemonstration({bpm,volume:mix.volume,beatsPerBar:2,countInBars:1})
  const [revealed,setRevealed]=useState(false)
  const [compared,setCompared]=useState(false)
  const [edits,setEdits]=useState<Edits>({history:[[]],cursor:0})
  const written=edits.history[edits.cursor]
  const selected=useEarInstrument()
  const reviewSound=selected==='piano'&&cue.timbre&&!['aurielle','liam'].includes(cue.timbre)?cue.timbre:selected
  const [key,setKey]=useState('')
  const [register,selectRegister]=useState(octave||4)
  const [relative,swap]=useState(false)
  const [hint,setHint]=useState(false)
  const [ready,setReady]=useState(false)
  const read=skill==='read',sing=skill==='target',signature=skill==='signature'
  const hidden=practice.singFirst||sing||signature
  const model=relative&&cue.relative?cue.relative:pitches
  const base=sing?[pitches[0]]:pitches
  const enough=(ready||read||signature||practice.singFirst)&&(!practice.write||written.length===pitches.length)&&(skill!=='name'||!!key)
  const [error,setError]=useState(false)
  function listenDraft(){
    setError(false)
    if(sound.playing)return sound.stop()
    void sound.play(earSteps(written),{timbre:reviewSound,referenceC4:true,holdNamed:true}).catch(()=>setError(true))
  }
  const review=practice.write&&written.length===pitches.length
  const [heard,setHeard]=useState('')
  const target=(heard||reviewSound)==='liam'?pitches[0].replace(/\d$/,n=>String(Number(n)-1)):pitches[0]
  return <div className={s.round} ref={targetText}>
    {practice.singFirst&&<strong>{es?'Canta de memoria':'Sing from memory'} · {earName(target,es)}</strong>}
    {practice.mic&&(practice.singFirst||revealed)&&<EarMic key={target} pitch={target} es={es}/>}
    {practice.mic&&!practice.singFirst&&!revealed&&<small>{es?'Al mostrar el resultado podrás comprobar tu afinación con el micrófono.':'Reveal the answer to check your tuning with the microphone.'}</small>}
    {signature&&<KeyCard signature={cue.signature??0}/>}
    {!revealed&&read&&<MovingStaff pitches={pitches} sound={sound}/>}
    {!revealed&&sing&&<strong>{cue.hint?.[es?0:1]} · {lessonNote(pitches[1]).midi===lessonNote(pitches[0]).midi?'=':lessonNote(pitches[1]).midi<lessonNote(pitches[0]).midi?'↓':'↑'}</strong>}
    {!revealed&&(!hidden||sing)&&<EarListen sound={sound} pitches={base}
      cue={sing?{pitches:base,timbre:cue.timbre}:cue} bpm={bpm} reference={practice.write} blind
      onComplete={()=>setReady(true)} onHear={instrument=>setHeard(instrument)}/>}
    {!revealed&&skill==='name'&&<>
      <strong>{es?'Mi elección':'My choice'} · {key?earName(key,es):'—'}</strong>
      {!octave&&<div className={s.tags}>{es?'Octava':'Octave'}{[3,4,5].map(o=>
        <button type="button" key={o} aria-pressed={register===o} onClick={()=>{selectRegister(o);setKey('')}}>{o}</button>
      )}</div>}
      <EarKeyboard pitches={[]} startOctave={register} compact onKey={setKey} active={key?[key]:[]}/>
    </>}
    {!revealed&&skill==='echo'&&<Button variant="outline" onClick={()=>setHint(true)}>{hint?earName(pitches[0],es):es?'Pista · primera nota':'Hint · first pitch'}</Button>}
    {!revealed&&read&&<small>{es?'Nombra cada nota antes de que llegue a la línea.':'Name each note before it reaches the line.'}</small>}
    {practice.write&&<Transcription es={es} count={pitches.length} readOnly={revealed} edits={edits} setEdits={setEdits} active={sound.active}/>}
    {review&&<Button variant="outline" onClick={listenDraft}>
      {sound.playing?(es?'Detener':'Stop'):(es?'Escuchar mis notas':'Listen to my notes')}
    </Button>}
    {error&&<span role="alert">{es?'Vuelve a intentar la reproducción.':'Try playing again.'}</span>}
    {!revealed&&!ready&&!read&&!signature&&!practice.singFirst&&<small>{es?'Escucha el modelo completo para poder comparar.':'Listen to the entire model before comparing.'}</small>}
    <Button variant="outline" disabled={!revealed&&!enough} onClick={()=>{sound.stop();setRevealed(!revealed);setCompared(true);swap(false)}}>
      <Eye/>{revealed?(es?'Ocultar resultado':'Hide answer'):(es?'Comparar con el modelo':'Compare with model')}
    </Button>
    {revealed&&<>
      {key&&<div className={s.tags}><span>{es?'Mi elección':'My choice'} · {earName(key,es)}</span><Button onClick={()=>void sound.play(earSteps([key]),{timbre:reviewSound}).catch(()=>setError(true))}>{es?'Escuchar mi nota':'Hear my note'}</Button></div>}
      {cue.answer&&<strong className={studio.answer}>{cue.answer[es?0:1]}</strong>}
      {cue.relative&&<div className={s.tags}>{[es?'Mayor':'Major',es?'Relativa menor':'Relative minor'].map((label,i)=><button key={label} aria-pressed={relative===!!i} onClick={()=>swap(!!i)}>{label}</button>)}</div>}
      {sing&&<EarMic es={es} pitch={pitches[1]}/>}
      <strong>{model.map(p=>earName(p,es)).join(' · ')}
        {cents!==undefined&&' · '+(cents>0?'+':'')+cents+' cents'}</strong>
      <LessonSoundSettings.Provider value={parent.bpm?parent:{bpm,volume:mix.volume}}>
      <EarModel key={String(relative)} pitches={model} cue={{...cue,pitches:model,bpm,timbre:reviewSound}} chord={cue.chord} reference={practice.write}/>
      </LessonSoundSettings.Provider>
    </>}
    <PracticeCompletionButton disabled={!compared||!!skill&&!revealed} onClick={next}
      reminder={es?'Descubre el modelo y compara antes de continuar.':'Reveal the model and compare before continuing.'}>
      {last?(es?'Continuar':'Continue'):(es?'Siguiente modelo':'Next model')}<ChevronRight/>
    </PracticeCompletionButton>
    {practice.write&&!parent.bpm&&<DictationToolbar target={targetText} beats={2} bpm={bpm} volume={mix.volume}
      change={change=>setMix(prev=>({...prev,...change}))} playing={sound.playing} beat={sound.beatNumber}/>}
  </div>
}

export function Workshop({number=0,index=2,skill,options=guidedOptions(number),onComplete}:{number?:number;index?:number;skill?:Skill;options?:Options;onComplete:()=>void}){
  const es=useTranslation().locale==='es',kids=useLearningMode()==='kids'
  const practice:Practice=skill?{...skills[skill],cues:[],mic:skill==='name'||skill==='recall',singFirst:skill==='recall',write:skill==='write'}:earRoutines[number-1][Number(path[number-1][index])]
  const special=skill==='pulse'||skill==='rhythm'||skill==='field'
  const [started,start]=useState(false)
  function finish(){
    remember(number,index,skill??'study')
    onComplete()
  }
  const title=practice.title[es?0:1],detail=practice.detail[es?0:1]
  const [rounds,setRounds]=useState<Challenge[]>([])
  const [round,setRound]=useState(0)
  const {skip,advance}=usePracticeRounds(round<rounds.length-1?()=>setRound(round+1):undefined,finish)
  function begin(){
    start(true)
    if(skill){
      const batch=drawRounds(skill,options,number)
      if(skill==='name'&&number>=5&&number<=16){
        const ranked=duePitches(shuffled(options.notes).map(p=>p+'4'))
        batch.forEach((c,i)=>{c.pitches=[ranked[i]]})
      }
      setRounds(batch)
      return
    }
    // Shuffle isolated prompts only. Keep ordered scales, echo pairs and timbre contrasts intact.
    const isolate=practice.cues.every(c=>c.pitches.length===1)&&new Set(practice.cues.map(c=>c.timbre)).size===1
    const cues=isolate?shuffled(practice.cues):[...practice.cues]
    setRounds(cues)
  }
  if(!started){
    const card=<LessonStartCard inFlow title={title} label={es?'Entrena tu oído':'Train your ear'}
      detail={detail} pills={special?[skill==='field'?(es?'Sonidos de la naturaleza':'Nature sounds'):'4/4']:['2/4',practice.write?(es?'Escritura':'Writing'):(es?'Escucha':'Listen'),es?'Memoria':'Memory']}
      action={es?'Comenzar':'Start'} onStart={begin}>
      {skill&&<SkillMark skill={skill}/>}
    </LessonStartCard>
    return skill?<div className={[stage.room,stage.opening].join(' ')} style={familyStyle(skills[skill].group)}>{card}</div>:card
  }
  const heading=special?title:title+' · '+(round+1)+' / '+rounds.length
  const last=round===rounds.length-1
  const board=skill==='field'?<FieldGame done={finish} blind={blindFieldGame(number)}/>:special?<BeatGame echo={skill==='rhythm'} done={finish}/>:<PracticeSkipContext.Provider value={number?skip:undefined}><progress aria-label={es?'Recorrido':'Progress'} className={studio.bar} value={round} max={rounds.length}/><EarRound octave={options.octave} skill={skill} key={round} cue={rounds[round]} practice={practice} last={last} next={advance}/></PracticeSkipContext.Provider>
  return kids?<GardenFrame title={heading} detail={detail} mascotMessage={es?'Escucha y compara.':'Listen and compare.'}>{board}</GardenFrame>:
    <section className={s.sheet}><h2>{heading}</h2><p>{detail}</p>{board}</section>
}

// The final assessment has no practice tabs. Derive tabs from the authored routines.
export const earPractices=earLessons.map((_,i)=>(path[i]??[]).map((item,index)=>
  function EarPractice({onComplete}:{onComplete:()=>void}){
    return <Workshop number={i+1} index={index} skill={typeof item==='string'?item:undefined} onComplete={onComplete}/>
  }
))

export function EarQuiz({questions,classId,nextHref}:{questions:QuizQuestion[];classId:string;nextHref:string}){
  const es=useTranslation().locale==='es'
  const number=Number(classId.slice(-2))
  const [observer,setObserver]=useState(()=>tracker(number))
  const draw=()=>shuffled(questions).map((q,order_index)=>({...q,order_index}))
  const [trial,setTrial]=useAchievementReturnState('ear-quiz:v4:'+classId+(es?'-es':'-en'),draw)
  return <EarTracker.Provider value={observer}>
    <p className="mb-3 text-center text-sm">{es?'Escucha el modelo antes de responder. Intenta hacerlo sin tocar el Do de referencia.':'Listen before answering. Try without playing the reference C.'}</p>
    <QuizRunner classItemId={classId+'-quiz'} questions={trial} nextHref={nextHref}
      title={number===32?(es?'Examen final · Entrena tu oído':'Final exam · Train your ear'):(es?'Quiz · Entrena tu oído':'Quiz · Train your ear')}
      onRetry={()=>{setObserver(tracker(number));setTrial(draw())}}/>
    <EarProgress es={es}/>
  </EarTracker.Provider>
}
