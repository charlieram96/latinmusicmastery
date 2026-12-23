import { BookOpen, Ear, Play, Target, LayoutGrid, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import {earId} from '@/lib/solfeo/ear-training'
import {skillIds} from '@/lib/solfeo/ear-path'
import {SoundStage} from './ear-stage'
import stage from './ear-stage.module.css'
import s from './ear-cover.module.css'

interface CoverProps {
  es: boolean
  title: string
  moduleNumber: number
  number: string
  pages: number
  exercises: number
  quiz: boolean
  onStart: () => void
}

export function EarCover({ es, title, moduleNumber, number, pages, exercises, quiz, onStart }: CoverProps) {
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
    <figure className={[s.auditorium,stage.room].join(' ')} data-narration-ignore>
      <SoundStage kids={moduleNumber===12}/>
      <figcaption>
        <h3>{es?'Entrena tu oído':'Train your ear'}</h3>
        <Link href={'?module='+earId} prefetch={false}><LayoutGrid size={18}/>{es?'Explorar los '+skillIds.length+' talleres':'Explore all '+skillIds.length+' workshops'}<ArrowRight size={16}/></Link>
      </figcaption>
    </figure>
  </section>
}
