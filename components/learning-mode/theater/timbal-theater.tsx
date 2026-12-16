'use client'
import { createContext, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type CSSProperties, type ReactNode } from 'react'
import { useLearningMode } from '../store'
import { useTheme } from '@/components/theme-provider'
import { useTranslation } from '@/components/language-provider'
import { timbalScene, timbalTheaterModule } from './timbal-scenes'
import { Timbalito, TimbalitoGuide } from '../timbalito'
import styles from './timbal-theater.module.css'
import { Sun, Moon, Pause, Play } from 'lucide-react'
import { ClassroomDock } from './classroom-controls'
import { WallClock, SolfegePoster, Harp, Trumpet, Xylophone, Window, Drums, WallLight, ChalkDrums, Pupil } from '@/components/course/illustrations/classroom'

export const TheaterClassContext = createContext('')
export function TheaterVideoSlot({children, workspace = false}: {children: ReactNode; workspace?: boolean}) {
  const classId = useContext(TheaterClassContext)
  return classId && !workspace ? <div data-classroom-video>{children}</div> : <>{children}</>
}
export function TimbalTheater({ classId, children, empty = false, lesson }: { lesson?: {title:string; course:string; module:number}; classId: string; children: ReactNode; empty?: boolean }) {
  const mode = useLearningMode()
  const { theme, setTheme } = useTheme()
  const { locale } = useTranslation()
  const [motion, setMotion] = useState(true)
  const arrowId = useId().replace(/:/g, '')
  const roomRef = useRef<HTMLElement>(null)
  const [anchor, setAnchor] = useState({x: 0, y: 0, left: 0, top: 0})
  const [tip, setTip] = useState<string | null>(null)
  const [completedClass, setCompletedClass] = useState<string | null>(null)
  const completed = completedClass === classId
  useEffect(() => {
    if (!completed) return
    const dismiss = () => setCompletedClass(null)
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('keydown', dismiss, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('keydown', dismiss, true)
    }
  }, [completed])
  const [dock, setDock] = useState<HTMLDivElement | null>(null)
  const scene = timbalScene(classId) ?? (lesson && [classId, lesson.title, lesson.title, lesson.course, lesson.course, '', '#398f86'] as const)
  const moduleNumber = lesson?.module ?? timbalTheaterModule(classId)
  if (mode !== 'kids' || !scene) return <>{children}</>
  const es = locale === 'es'
  const tips: Record<string, [string, string, string, string]> = {
    clock: ['Reloj', 'Clock', '¡Un poquito cada día! Practica de 15 a 30 minutos diarios para acercarte a tocar como un máster de la música latina.', 'A little every day! Practise for 15 to 30 minutes daily to work towards playing like a Latin music master.'],
    poster: ['Solfeo', 'Music reading', '¡Do, re, mi! Recuerda que tu suscripción incluye un curso de solfeo para aprender a leer música. Cada nota abre una nueva aventura.', 'Do, re, mi! Remember, your subscription includes a music-reading course. Every note opens a new adventure.'],
    harp: ['Arpa', 'Harp', '¡Escucha las cuerdas del arpa! Algunas suenan graves y otras agudas. Al escuchar al maestro, intenta reconocer también los sonidos graves y agudos del timbal.', 'Listen to the harp strings! Some sound low and others high. When you listen to the teacher, try to recognise the low and high sounds of the timbales too.'],
    trumpet: ['Trompeta', 'Trumpet', '¡La trompeta tiene mucho que contar! También tenemos un curso de trompeta. Descubre cómo la respiración se convierte en música.', 'The trumpet has so much to say! We also have a trumpet course. Discover how breathing becomes music.'],
    drums: ['Batería', 'Drums', '¡Siente el pulso! También tenemos un curso de batería. Escucha, coordina tus manos y descubre nuevos ritmos paso a paso.', 'Feel the beat! We also have a drum course. Listen, coordinate your hands and discover new rhythms step by step.'],
    window: ['Ventana', 'Window', '¡Mira hacia tu futuro! Con práctica, paciencia y curiosidad puedes avanzar hacia tu sueño de ser un profesional del timbal. ¡Hoy damos otro paso!', 'Look towards your future! With practice, patience and curiosity, you can move towards your dream of becoming a professional timbales player. Let’s take another step today!'],
    xylophone: ['Xilófono', 'Xylophone', '¡Cada color tiene su voz! Escucha una melodía y canta su ritmo antes de tocarlo. Primero escucha, después imita y luego crea.', 'Every colour has a voice! Listen to a melody and sing its rhythm before playing it. First listen, then imitate, then create.'],
  }
  if (lesson && !/timbal/i.test(lesson.course)) {
    tips.harp[2] = tips.harp[2].replace('del timbal', 'de tu instrumento')
    tips.harp[3] = tips.harp[3].replace('of the timbales', 'of your instrument')
    tips.window[2] = tips.window[2].replace('del timbal', 'de la música')
    tips.window[3] = tips.window[3].replace('timbales player', 'musician')
  }
  const showTip = (key: string, target: Element) => {
    const room = roomRef.current?.getBoundingClientRect()
    if (!room) return
    const rect = target.getBoundingClientRect()
    const x = (rect.left + rect.width / 2 - room.left) / (room.width || 1) * roomRef.current!.clientWidth
    const y = (rect.top + rect.height / 2 - room.top) / (room.height || 1) * roomRef.current!.clientHeight
    const width = Math.min(300, roomRef.current!.clientWidth - 24)
    setAnchor({x, y, left: Math.max(12, Math.min(x - width / 2, roomRef.current!.clientWidth - width - 12)), top: y > roomRef.current!.clientHeight - 240 ? Math.max(12, y - 220) : y + 32})
    setTip(key)
  }
  const hotspot = (key: string) => ({
    role: 'button' as const, tabIndex: 0, className: styles.hotspot, 'data-object':key,
    'aria-label': tips[key][es ? 0 : 1], 'aria-expanded': tip === key,
    onClick: (event: {currentTarget: Element}) => showTip(key, event.currentTarget),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showTip(key, event.currentTarget) }
    },
  })
  return <section data-timbal-classroom ref={roomRef} onKeyDown={event => { if (event.key === 'Escape') setTip(null) }} onEndedCapture={event => {
    if (event.target instanceof HTMLVideoElement && event.target.closest('[data-lesson-video]') && !event.target.closest('[data-exercise-watch]')) {
      setTip(null); setCompletedClass(classId)
    }
  }} onPlayCapture={() => { setTip(null); setCompletedClass(null) }} onSeekingCapture={event => { setTip(null); setCompletedClass(null) }} className={styles.theater} data-son={moduleNumber === 3} data-day={theme === 'light'} data-motion={motion} style={{ '--scene': scene[6] } as CSSProperties} aria-label={es ? 'Aula musical infantil' : 'Children’s music classroom'}>

    <div className={styles.ceiling} aria-hidden="true"><i/><i/><i/></div>
    <header className={styles.header} data-narration-ignore>
      <div><span className={styles.kicker}>{es ? `MÓDULO ${moduleNumber} · MI AULA MUSICAL` : `MODULE ${moduleNumber} · MY MUSIC CLASSROOM`}</span><h2>{scene[es ? 1 : 2]}</h2><p>{scene[es ? 3 : 4]}</p></div>
      <div className={styles.settings} role="group" aria-label={es ? 'Ambiente del aula' : 'Classroom setting'}>
        <button type="button" aria-pressed={theme === 'light'} onClick={() => setTheme('light')}><Sun size={15} aria-hidden/> {es ? 'Día' : 'Day'}</button>
        <button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}><Moon size={15} aria-hidden/> {es ? 'Noche' : 'Night'}</button>
        <button type="button" aria-pressed={motion} onClick={() => setMotion(!motion)}>{motion ? <Pause size={15} aria-hidden/> : <Play size={15} aria-hidden/>} {es ? 'Animaciones' : 'Animations'}</button>
      </div>
    </header>
    <div className={styles.auditorium}>
      <aside className={styles.leftWall} data-narration-ignore>
        <WallLight className={styles.light}/>
        <div {...hotspot('clock')}><WallClock/></div>
        <div {...hotspot('poster')}><SolfegePoster/></div>
        <div {...hotspot('harp')}><Harp/></div>
        <div {...hotspot('trumpet')}><Trumpet/></div>
        <div {...hotspot('xylophone')}><Xylophone/></div>
      </aside>
      <aside className={styles.rightWall} data-narration-ignore>
        <WallLight className={styles.light}/>
        <div {...hotspot('window')}><Window/></div>
        <div className={styles.mascot} style={{visibility: completed ? 'hidden' : undefined}}><TimbalitoGuide paused={!motion}/></div>
        <div {...hotspot('drums')}><Drums/></div>
      </aside>
    <div className={styles.stage}>
      <div className={styles.screen} data-classroom-board data-kids-score-workspace>{empty ? <div className={styles.waiting}>
        <ChalkDrums/>
        <strong>{scene[es ? 1 : 2]}</strong><p>{es ? 'El escenario está listo para el video de esta clase.' : 'The stage is ready for this class video.'}</p>
      </div> : <TheaterClassContext.Provider value={classId}>
        <ClassroomDock.Provider value={dock}>{children}</ClassroomDock.Provider>
      </TheaterClassContext.Provider>}</div>
      <div className={styles.chalkTray} aria-hidden="true"><i/><i/><b/></div>
    </div>
    </div>
    <div className={styles.audience} aria-hidden="true">
      {[0,1].map(row=><div className={styles.deskRow} data-row={row} key={row}>
        {[0,1,2,3,4].map(i => <Pupil key={i} row={row} i={i} className={styles.student} style={{animationDelay:(i*-.8-row)+'s'}}/>)}
      </div>)}
    </div>
    {tip && <>
      <svg className={styles.tipArrow} aria-hidden="true"><defs><marker id={arrowId} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M1 1L6 4L1 7" fill="none" stroke="#f58210" strokeWidth="1.5"/></marker></defs><path d={`M${anchor.left + Math.min(150, (roomRef.current?.clientWidth ?? 324) / 2 - 12)} ${anchor.top + (anchor.top < anchor.y ? 110 : 0)} L${anchor.x} ${anchor.y}`} fill="none" stroke="#f58210" strokeWidth="3" markerEnd={`url(#${arrowId})`}/></svg>
      <div className={styles.tipCard} role="status" style={{left: anchor.left, top: anchor.top}}>
        <div><strong>{tips[tip][es ? 0 : 1]}</strong><p>{tips[tip][es ? 2 : 3]}</p></div>
        <button type="button" onClick={() => setTip(null)} aria-label={es ? 'Cerrar consejo' : 'Close tip'}>×</button>
      </div>
    </>}
    {completed && <div className={styles.completion} role="status">
      <Timbalito paused={!motion}/><div><strong>{es ? '¡Un paso más en tu aventura musical!' : 'Another step in your musical adventure!'}</strong>
      <p>{es ? '¡Has llegado al final de esta clase! Cuando estés listo, pulsa Siguiente para descubrir qué viene ahora. ¡Te acompaño!' : 'You’ve reached the end of this lesson! When you’re ready, press Next to discover what comes next. I’m coming with you!'}</p>
      <small>{es ? 'Toca cualquier parte para que vuelva a mi lugar.' : 'Tap anywhere and I’ll return to my spot.'}</small></div>
    </div>}
    <p data-narration-ignore className={styles.caption}>{es ? '¡Tu aula está lista para descubrir la música!' : 'Your classroom is ready to discover music!'}</p>
    <div ref={setDock} data-classroom-dock data-narration-ignore/>
  </section>
}
