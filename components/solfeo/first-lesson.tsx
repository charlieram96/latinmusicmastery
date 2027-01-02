'use client'

import { useEffect, useState } from 'react'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import { useTranslation } from '@/components/language-provider'
import { ReaderPosition } from './reader-position'
import { useContext } from 'react'
import { LessonTipCard } from '@/components/playsense-studio/shared/lesson-tip-card'
import {SoundProperties} from './sound-properties'
import {NoteNameStaircase} from './note-name-staircase'
import {HymnOrigins} from './hymn-origins'
import { HistoryDetail } from './history-detail'
import { C_MAJOR_OCTAVE } from '@/lib/solfeo/notes'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Volume2, RotateCcw, Crosshair, Ear, Info } from 'lucide-react'

import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'

const names = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do']
const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C']

/** One local sample lesson, shared by the editor and the student preview. */
export function FirstSolfeoLesson({ controlledStep, onStepChange, onComplete, paginated = false, exerciseOnly = false, volume = .7, bpm=100, metronome=true, countInBars=0, onDemoStart }: DemonstrationSettings & { paginated?: boolean; exerciseOnly?: boolean; volume?: number; controlledStep?: number; onStepChange?: (step: number) => void; onComplete?: () => void } = {}) {
  const { locale } = useTranslation()
  const illustrated = useContext(IllustratedReader)
  const es = locale === 'es'
  const t = (a: string, b: string) => es ? a : b
  const [ownStep, setOwnStep] = useState(0)
  const step = controlledStep ?? ownStep
  const setStep = onStepChange ?? setOwnStep
  const [answer, setAnswer] = useState<string | null>(null)
  const [question, setQuestion] = useState(0)
  const [done, setDone] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const demo=useNoteDemonstration({bpm,metronome,countInBars,onDemoStart,volume})
  const active=demo.active, stop=demo.stop
  useEffect(()=>{stop()},[controlledStep,stop])
  async function play(index:number,beats=1){try{await demo.play([{frequency:C_MAJOR_OCTAVE[index].frequency,beats,index}],{preview:true});setAudioError(false)}catch{setAudioError(true)}}
  const titles = [t('¿De dónde vienen los nombres?', 'Where do the names come from?'), t('De Ut a Do', 'From Ut to Do'), t('Escucha y descubre las notas', 'Listen and explore the notes'), t('Un sonido, dos nombres', 'One pitch, two names'), t('Altura, duración y silencio', 'Pitch, duration and silence'), t('Ahora prueba tú', 'Now try it yourself')]
  const target = [0, 2, 4, 6][question]
  const correct = answer === letters[target]
  function navigate(next: number) { stop(); setStep(next) }
  const position = useContext(ReaderPosition)
  const pairs = paginated && step === 3 && position
  const tip = step < 5 && !(illustrated && step === 2) && <LessonTipCard inline icon={pairs ? <Ear size={22}/> : <Crosshair aria-hidden size={23}/>} label={t('ESCUCHA · COMPRENDE','LISTEN · UNDERSTAND')}
        title={[t('Cada nombre tiene una historia.','Every name has a history.'),t('De las sílabas a las notas.','From syllables to notes.'),t('Mismo nombre, sonido más agudo.','Same name, higher sound.'),t('Dos nombres, una altura.','Two names, one pitch.'),t('Escucha qué cambia.','Listen for what changes.')][step]}
        detail={[t('Relaciona los nombres con los sonidos.','Connect the names with the sounds.'),t('Recuerda la serie: Do, Re, Mi, Fa, Sol, La, Si.','Remember the series: Do, Re, Mi, Fa, Sol, La, Si.'),t('Escucha antes de cantar cada nota.','Listen before singing each note.'),t('Do corresponde a C. El contexto distingue notas y acordes.','Do corresponds to C. Context distinguishes notes and chords.'),t('Un sonido puede ser grave o agudo, corto o largo.','A sound can be low or high, short or long.')][step]}/>
  const noteButtons = (showLetters: boolean) => <div data-note-pairs={pairs ? true : undefined} className="grid grid-cols-4 gap-2 sm:grid-cols-8">{names.map((name, i) => <button key={i} onClick={() => void play(i)} aria-label={`${t('Escuchar', 'Play')} ${name} ${i === 7 ? 5 : 4}`} aria-pressed={active === i} className={`rounded-xl border p-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-primary ${active === i ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:bg-primary/10'}`}><span className="block text-lg font-bold">{name}</span><span className="mt-1 block text-xs">{showLetters ? letters[i] : i === 7 ? t('octava', 'octave') : <Volume2 className="mx-auto h-3 w-3" />}</span></button>)}</div>
  const pairCopy = <p className="leading-relaxed">{t('En la notación alfabética internacional, las letras C, D, E, F, G, A y B corresponden a Do, Re, Mi, Fa, Sol, La y Si. Pulsa una pareja: ambos nombres señalan la misma altura.', 'In international letter notation, C, D, E, F, G, A and B correspond to Do, Re, Mi, Fa, Sol, La and Si. Tap a pair: both names refer to the same pitch.')}</p>
  const chord = <div className="rounded-xl border-l-4 border-primary bg-primary/5 p-5"><h4 className="font-semibold">{t('Una nota no es un acorde', 'A note is not a chord')}</h4><p className="mt-2 leading-relaxed">{t('La letra C puede nombrar la nota Do. En un cifrado de acordes, C indica Do mayor y Cm, Do menor. El contexto cambia lo que representa el símbolo.', 'The letter C can name the note Do. In chord symbols, C means C major and Cm means C minor. Context changes what the symbol represents.')}</p></div>
  return <section data-origin-step={step} aria-label={t('Clase interactiva: origen y nombres de las notas', 'Interactive lesson: origin and names of notes')} className={paginated ? "bg-background" : "overflow-hidden rounded-2xl border bg-background shadow-sm"}>
    {!paginated && <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-[#265b4d] px-5 py-4 text-white"><span className="text-xs font-semibold uppercase tracking-wider">{t('Explora · Escucha · Practica', 'Explore · Listen · Practice')}</span><span className="text-sm tabular-nums">{exerciseOnly ? t('Ejercicio','Exercise') : `${step+1} / 5`}</span></div>}
    {!paginated && <div className="flex gap-1 px-5 pt-5" aria-label={t('Pasos de la clase', 'Lesson steps')}>{!exerciseOnly && titles.slice(0,5).map((title, i) => <button key={title} onClick={() => navigate(i)} aria-label={`${i + 1}. ${title}`} aria-current={i === step ? 'step' : undefined} className={`h-2 min-w-0 flex-1 rounded-full ${i === step ? 'bg-primary' : 'bg-primary/20 hover:bg-primary/40'}`} />)}</div>}
    <div key={step} className="solfeo-step min-h-[390px] space-y-6 p-5 sm:p-7">
      {!pairs && <h3 className="text-2xl font-bold tracking-tight">{titles[step]}</h3>}
      {step === 0 && <><p className="text-base leading-relaxed">{t('Antes de poder grabar sonidos, aprender una melodía dependía de la memoria y de la escritura. En la Europa medieval se buscaron formas de recordar y comunicar las alturas.', 'Before sound recording, learning a melody relied on memory and notation. In medieval Europe, teachers developed ways to remember and communicate pitches.')}</p><div className="rounded-xl bg-[#265b4d]/10 p-6"><span className="text-sm font-semibold text-primary">{t('ITALIA · SIGLO XI', 'ITALY · 11TH CENTURY')}</span><div className="mt-2 flex items-center gap-3"><h4 className="text-2xl font-bold">Guido de Arezzo</h4><HistoryDetail /></div><p className="mt-3 leading-relaxed">{t('Desarrolló procedimientos para relacionar sonidos, posiciones escritas y sílabas. La notación musical siguió evolucionando durante varios siglos.', 'He developed methods connecting sounds, written positions and syllables. Musical notation continued evolving over several centuries.')}</p></div><p className="text-sm text-muted-foreground">{t('Idea clave: los nombres ayudan a reconocer, recordar y cantar las notas.', 'Key idea: names help us recognize, remember and sing notes.')}</p></>}
      {step === 1 && <HymnOrigins/>}
      {step === 2 && <NoteNameStaircase settings={{volume,bpm,onDemoStart}}/>}
      {step === 3 && (pairs ? <div className="cf-pairs">
        <div className="cf-page-text">
          <small data-narration-ignore>{es?'Página':'Page'} {position.page} {es?'de':'of'} {position.pages}</small>
          <h3>{titles[step]}</h3>
          {pairCopy}
          <aside><Info size={17}/>{chord}</aside>
        </div>
        <div className="cf-listen">
          <div data-narration-ignore><strong>{t('Pulsa una pareja','Tap a pair')}</strong><span><Volume2 size={15}/>{t('Sonido digital','Digital sound')}</span></div>
          {noteButtons(true)}
          <div className="cf-page-tip">{tip}</div>
        </div>
      </div> : <>{pairCopy}{noteButtons(true)}{chord}</>)}
      {step === 4 && <SoundProperties settings={{volume,onDemoStart}}/>}
      {step === 5 && <>{done ? <div className="rounded-xl bg-[#265b4d]/10 p-6"><h4 className="text-xl font-bold">{t('¡Primera práctica completada!', 'First practice complete!')}</h4><p className="mt-3">{t('Relacionaste Do, Mi, Sol y Si con sus letras. Puedes volver a escuchar las notas o repetir la actividad.', 'You matched Do, Mi, Sol and Si to their letters. You can listen again or repeat the activity.')}</p><Button className="mt-5" onClick={() => {setQuestion(0);setAnswer(null);setDone(false)}}><RotateCcw className="mr-2 h-4 w-4" />{t('Repetir','Repeat')}</Button></div> : <><p>{t('Práctica breve, sin calificación. Relaciona cada nota con su letra.', 'A short, ungraded practice. Match each note to its letter.')}</p><div className="text-center"><span className="text-sm text-muted-foreground">{question+1} / 4</span><p className="my-5 text-5xl font-bold text-primary">{names[target]}</p><Button variant="outline" onClick={() => void play(target)}><Volume2 className="mr-2 h-4 w-4" />{t('Escuchar','Listen')}</Button></div><div className="grid grid-cols-4 gap-2 sm:grid-cols-7">{letters.slice(0,7).map(letter => <Button key={letter} variant={answer===letter ? 'default' : 'outline'} disabled={correct} onClick={() => setAnswer(letter)}>{letter}</Button>)}</div><p aria-live="polite" className="min-h-6 font-medium">{answer && (correct ? t(`Correcto: ${names[target]} = ${letters[target]}.`, `Correct: ${names[target]} = ${letters[target]}.`) : t('Todavía no. Consulta las parejas en el paso 4 o inténtalo otra vez.', 'Not yet. Check the pairs in step 4 or try again.'))}</p>{correct && <Button onClick={() => {if(question===3){setDone(true);onComplete?.()}else setQuestion(question+1);setAnswer(null)}}>{question===3 ? t('Terminar práctica','Finish practice') : t('Siguiente nota','Next note')}</Button>}</>}</>}
      {!pairs && tip}
      {audioError && <p role="alert">{t('No se pudo iniciar el audio. Revisa el sonido del navegador y vuelve a pulsar.', 'Audio could not start. Check your browser audio and try again.')}</p>}
    </div>
    {!exerciseOnly && !paginated && <footer className="flex items-center justify-between gap-3 border-t px-5 py-4"><Button variant="outline" disabled={step===0} onClick={() => navigate(step-1)}><ChevronLeft className="mr-1 h-4 w-4" />{t('Anterior','Back')}</Button><Button onClick={() => step===4 ? onComplete?.() : navigate(step+1)}>{step===4?t('Terminar lección','Finish lesson'):t('Siguiente','Next')}<ChevronRight className="ml-1 h-4 w-4" /></Button></footer>}
    <style>{`@keyframes solfeo-enter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}.solfeo-step{animation:solfeo-enter .28s ease-out}@media(prefers-reduced-motion:reduce){.solfeo-step{animation:none}}@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2');font-display:swap}`}</style>
  </section>
}
