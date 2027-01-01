'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Feather } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { HistoryDetail } from '@/components/solfeo/history-detail'
import { HymnDetail, hymnVerses } from '@/components/solfeo/hymn-detail'
import { HymnIntro, HymnPerson, LaterNames } from '@/components/solfeo/hymn-origins'
import { GardenFrame } from './first-garden'
import { KnowledgeChestIcon } from './knowledge-chest-icon'
import { SolfegeFlowers } from './solfege-flowers'
import s from './flowering-history.module.css'

const ink = ['#be1b3a','#ac4a0b','#92640a','#287007','#006e66','#1d52ad']

function HymnBook({es}: {es: boolean}) {
  return <div className={s.book} data-hymn-book="">
    <div className={s.leftPage}>
      <h3>{es?'De Ut a Do':'From Ut to Do'}</h3>
      <p><HymnIntro es={es}/></p>
      <div className={s.people}>
        <HistoryDetail trigger={<button type="button"><BookOpen/>Guido de Arezzo</button>}>
          <p><b>{es?'Siglo XI':'11th century'} · </b><HymnPerson es={es} person="guido"/></p>
        </HistoryDetail>
        <HistoryDetail person="john" trigger={<button type="button"><Feather/>{es?'San Juan Bautista':'John the Baptist'}</button>}>
          <p><b>{es?'Siglo I':'1st century'} · </b><HymnPerson es={es} person="john"/></p>
        </HistoryDetail>
      </div>
      <p><LaterNames es={es}/></p>
    </div>
    <div className={s.rightPage}>
      <h3 lang="la">Ut queant laxis</h3>
      <div className={s.verses} lang="la">
        {hymnVerses.map(([syllable, rest], i) =>
          <div key={syllable}><b style={{color:ink[i]}}>{syllable}</b>{rest},</div>
        )}
        <div><b>S</b>ancte <b>I</b>ohannes.</div>
      </div>
      <HymnDetail/>
    </div>
  </div>
}

export function FloweringHistory() {
  const es = useTranslation().locale === 'es'
  const [step, setStep] = useState(0)
  const [reading, setReading] = useState(false)
  const [visible, setVisible] = useState(true)
  const stage = useRef<HTMLDivElement>(null)
 const chapters=es?[
  {title:'Ut y sus amigos',date:'Italia · siglo XI',text:'¡Viajamos unos mil años atrás! En la Europa medieval, los cantores buscaban maneras de recordar y compartir melodías. En Italia, Guido de Arezzo relacionó sonidos, líneas escritas y sílabas. Ut, Re, Mi, Fa, Sol y La salieron del comienzo de seis frases de un himno llamado Ut queant laxis.',hint:'¡Una canción ayudó a recordar los nombres! Las líneas permitían ver mejor si el sonido subía o bajaba.'},
  {title:'Llega Si',date:'Un nombre que llegó después',text:'La familia todavía no tenía a Si. Más adelante se formó su nombre con las iniciales de Sancte Iohannes, palabras del mismo himno dedicadas a san Juan. Así se añadió otra sílaba a la familia.',hint:'¡Si llegó después! Su nombre guarda las iniciales S e I de Sancte Iohannes.'},
  {title:'De Ut a Do',date:'Desde el siglo XVII',text:'Con el paso del tiempo, Do se fue usando en lugar de Ut. Este cambio se difundió desde el siglo XVII. El pentagrama y la manera de escribir cuánto dura cada sonido también se desarrollaron durante muchos siglos: ¡muchas personas ayudaron a construir nuestra escritura musical!',hint:'¡La música tiene una historia muy larga! Hoy cantamos Do, Re, Mi, Fa, Sol, La y Si.'}
 ]:[
  {title:'Ut and friends',date:'Italy · 11th century',text:'Let’s travel back about a thousand years! In medieval Europe, singers needed ways to remember and share melodies. In Italy, Guido of Arezzo connected sounds, written lines and syllables. Ut, Re, Mi, Fa, Sol and La came from the beginnings of six phrases in a hymn called Ut queant laxis.',hint:'A song helped singers remember the names! Lines made it easier to see whether a sound went up or down.'},
  {title:'Si arrives',date:'A name added later',text:'The family did not yet include Si. Later, its name was formed from the initials of Sancte Iohannes, words in the same hymn addressed to Saint John. Another syllable joined the family.',hint:'Si arrived later! Its name holds the initials S and I from Sancte Iohannes.'},
  {title:'From Ut to Do',date:'From the 17th century',text:'Over time, Do came into use in place of Ut. This change spread from the 17th century. The staff and ways of writing how long sounds last also developed over many centuries. Many people helped build our musical writing!',hint:'Music has a long history! Today we sing Do, Re, Mi, Fa, Sol, La and Si.'}
 ]
  const chapter = chapters[step]
  const title = es?'Una historia que florece':'A story that blooms'
  const prompts = es ?
    ['¡Cantemos con Guido! Ut, Re, Mi, Fa, Sol, La.', '¡Aquí está Si! Su nombre viene de las iniciales de Sancte Iohannes.', 'Antes se cantaba Ut. Hoy cantamos Do.'] :
    ['Sing with Guido! Ut, Re, Mi, Fa, Sol, La.', 'Here comes Si! Its name comes from the initials of Sancte Iohannes.', 'We used to sing Ut. Now we sing Do.']
  const changeView = () => {
    setReading(!reading)
    stage.current?.focus({preventScroll:true})
    stage.current?.scrollIntoView?.({block:'start', behavior:'instant'})
  }
  return <div className={s.frame} data-flowering-history="">
    <GardenFrame presentation="front" hideMascot title={title} withControls={lever =>
      <div className={s.controls}>
        <button type="button" className={s.return} onClick={changeView}>
          {reading?<ArrowLeft/>:<KnowledgeChestIcon/>}
          {reading?(es?'Volver al jardín':'Back to the garden'):(es?'Explora el himno':'Explore the hymn')}
        </button>
        {lever}
        <span>{reading?(es?'De las sílabas a las notas · Do, Re, Mi, Fa, Sol, La, Si':'From syllables to notes · Do, Re, Mi, Fa, Sol, La, Si'):chapter.date}</span>
      </div>
    }>
      <div ref={stage} tabIndex={-1} className={s.stage} role="region" aria-label={reading?'Ut queant laxis':title}>
        {reading?<HymnBook es={es}/>:<>
          <div className={s.garden}>
            <div className={s.heading}>
              <h3>{title}</h3>
              <span>{es?'Toca una semilla para ver cómo cambiaron los nombres de las notas.':'Tap a seed to see how note names changed.'}</span>
            </div>
            <div className={s.signs}>
              {chapters.map((c,i) => <button key={i} type="button" aria-pressed={step===i}
                onClick={()=>{setStep(i);setVisible(true)}}>
                <b>{i+1}</b><span>{c.title}</span>
              </button>)}
            </div>
            <button type="button" className={s.conductor} aria-expanded={visible}
              aria-label={es?'Corcheíta · Mostrar u ocultar la explicación':'Corcheita · Show or hide explanation'}
              onClick={()=>setVisible(!visible)}/>
            {visible&&<div className={s.bubble} role="status">{prompts[step]}</div>}
            <div className={s.flowers}><SolfegeFlowers step={step}/></div>
          </div>
          {visible&&<details className={s.explanation} key={step}>
            <summary>{chapter.hint}</summary>
            <p>{chapter.text}</p>
          </details>}
        </>}
      </div>
    </GardenFrame>
  </div>
}
