import { useId } from 'react'
import { BookOpen, Ear, Play, Target } from 'lucide-react'
import { ModuleChapterArt } from './module-chapter-art'
import s from './book-cover.module.css'

const names = ['Sol','La','Si','Do','Re','Mi','Fa','Sol','La','Si','Do','Re','Mi']

/** Whole notes in Bravura, one half-space per diatonic step. Do4 is on the ledger line. */
function Octave({ es }: { es: boolean }) {
  const id = useId()
  const paint = (key: string) => 'url(#' + id + key + ')'
  const hot = 'var(--course-primary)'
  return <svg className={s.octave} viewBox="0 0 600 400" role="img"
    aria-label={es ? 'Escala en clave de Sol con cada nota unida a su tecla de piano, de Do a Do' : 'Treble clef scale from C to C, with each note connected to its piano key'}>
    <defs>
      <linearGradient id={id+'fade'}>
        <stop stopColor="white" stopOpacity="0"/><stop offset=".09" stopColor="white"/>
        <stop offset=".91" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/>
      </linearGradient>
      <mask id={id+'edges'}><rect width="600" height="400" fill={paint('fade')}/></mask>
      <radialGradient id={id+'glow'}><stop stopColor={hot} stopOpacity=".45"/><stop offset="1" stopColor={hot} stopOpacity="0"/></radialGradient>
      {['white','hot','black'].map((key,i)=><linearGradient key={key} id={id+key} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={['#fff','#ffd29a','#3b2f27'][i]}/><stop offset="1" stopColor={['#efe6da','#f59331','#120e0b'][i]}/>
      </linearGradient>)}
    </defs>
    <g mask={paint('edges')}>
      <g stroke="var(--notation-staff)" strokeWidth="1.3">{[100,117,134,151,168].map(y=><line key={y} y1={y} y2={y} x2="600"/>)}</g>
      <text className={s.glyph} x="44" y="151" fill="var(--notation-ink)">{'\uE050'}</text>
      <path d="M150 56V42H500V56" stroke={hot} strokeWidth="1.6" strokeDasharray="1 6" strokeLinecap="round" fill="none"/>
      <rect x="273" y="28" width="104" height="28" rx="14" fill="var(--course-tint)" stroke={hot} strokeOpacity=".45"/>
      <text x="325" y="47" fontSize="13" fontWeight="700" textAnchor="middle" fill="var(--course-primary-text)">{es?'Una octava':'One octave'}</text>
      {names.slice(3,11).map((_,i)=>{
        const y = 185 - i * 8.5, end = i === 0 || i === 7
        const ink = end ? hot : 'var(--notation-staff)'
        return <g key={i} transform={'translate('+ (150 + i * 50) +' 0)'}>
          <line y1={y+16} y2="240" stroke={ink} strokeOpacity={end ? .8 : .45} strokeWidth="1.3" strokeDasharray="2 5"/>
          <circle cy="240" r="2.6" fill={ink}/>
          {end && <circle cy={y} r="36" fill={paint('glow')}/>}
          {i===0 && <path d="M-23 185H23" stroke="var(--notation-staff)" strokeWidth="1.5"/>}
          <text className={s.glyph} y={y} x="-14.365" fill={end ? hot : 'var(--notation-ink)'}>{'\uE0A2'}</text>
        </g>
      })}
      <rect y="247" width="600" height="5" fill={hot}/>
      {names.map((name,i)=><g key={i} transform={'translate('+ i*50 +' 252)'} opacity={i<3 || i>10 ? .55 : 1}>
        <path d="M-24 0H24V124Q24 132 16 132H-16Q-24 132 -24 124Z" fill={paint(i===3 || i===10 ? 'hot':'white')} stroke="#4a301648"/>
        <text y="115" fontSize="14.5" fontWeight="800" fontFamily="var(--course-head)" fill="#392820" textAnchor="middle">{name}</text>
      </g>)}
      {names.slice(0,-1).map((name,i)=>name!=='Mi' && name!=='Si' &&
        <path key={i} transform={'translate('+(i*50+25)+' 252)'} d="M-14 0H14V77Q14 82 9 82H-9Q-14 82 -14 77Z"
          opacity={i<3 || i>=10 ? .6 : 1} fill={paint('black')}/>)}
    </g>
  </svg>
}

interface CoverProps {
  es: boolean
  title: string
  moduleNumber: number
  number: string
  octave: boolean
  pages: number
  exercises: number
  quiz: boolean
  onStart: () => void
}

export function BookCover({ es, title, moduleNumber, number, octave, pages, exercises, quiz, onStart }: CoverProps) {
  return <section className={s.page} data-lesson-start data-book-cover>
    <div className={s.copy}>
      <div className={s.eyebrow}>{es?'Clase':'Class'} {number} · {es?'Lección':'Lesson'}</div>
      <h2 data-long={title.length>45 ? 'true' : undefined}>{title}</h2>
      <p>{es?'Lee, escucha y comprende. Avanza una página a la vez, a tu ritmo.':'Read, listen and understand. Turn one page at a time, at your own pace.'}</p>
      <div className={s.pills}><span><Ear/>{es?'Escucha':'Listen'}</span><span><BookOpen/>{es?'Lectura':'Read'}</span><span><Target/>{es?'Precisión':'Precision'}</span></div>
      <div className={s.actions}>
        <button type="button" onClick={onStart}><Play size={16} fill="currentColor"/>{es?'Empezar lección':'Start lesson'}</button>
        <div className={s.teacher}><span aria-hidden>RP</span><div>Instructor<strong>Raffy Pérez</strong></div></div>
      </div>
      <dl className={s.facts} data-narration-ignore>
        <div><dt>{es?'páginas':'pages'}</dt><dd>{pages}</dd></div>
        {exercises>0 && <div><dt>{exercises===1 ? (es?'ejercicio':'exercise') : (es?'ejercicios':'exercises')}</dt><dd>{exercises}</dd></div>}
        {quiz && <div><dt>quiz</dt><dd>1</dd></div>}
      </dl>
    </div>
    <figure className={s.art} data-narration-ignore>
      {octave ? <>
        <Octave es={es}/>
        <figcaption>{es?'De Do a Do, siete nombres y un regreso, una octava más agudo.':'From Do to Do, seven names and a return one octave higher.'}</figcaption>
      </> : <ModuleChapterArt number={moduleNumber}/>}
    </figure>
  </section>
}
