'use client'
import {BookOpen, MousePointer2} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {KnowledgeChestIcon} from '@/components/solfeo-kids/knowledge-chest-icon'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {ManuscriptDetail} from './history-detail'
import s from './staff-history-intro.module.css'

export function StaffHistoryIntro(){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids'
 const title=es?'La historia de las líneas musicales':'The story of musical lines'
 const intro=es?'En la Europa medieval, las líneas ayudaron a escribir con mayor precisión la altura de los sonidos. Con el tiempo se consolidó el pentagrama de cinco líneas. Su nombre viene del griego: penta, «cinco», y grammḗ, «línea».':'In medieval Europe, lines helped people write musical pitches more precisely. Over time, the five-line staff became established. Its Spanish name, pentagrama, comes from Greek: penta, “five”, and grammḗ, “line”.'
 const content=<div className={s.content} data-kids={kids}>
  <p className={s.intro}>{kids?(es?'Hace muchos siglos, las líneas ayudaron a las personas a escribir qué tan graves o agudos eran los sonidos. Exploremos libros antiguos con cuatro y cinco líneas. Pentagrama viene del griego: penta significa «cinco» y grammḗ, «línea».':'Many centuries ago, lines helped people write how low or high sounds were. Let’s explore old books with four and five lines. Pentagrama comes from Greek: penta means “five” and grammḗ means “line”.'):intro}</p>
  {!kids&&<div className={s.history}>
   <p>{es?'En el siglo XI, Guido de Arezzo ayudó a desarrollar la escritura musical sobre líneas y espacios. El tetragrama tenía cuatro líneas y se utilizó para escribir el canto religioso. Con el tiempo, el pentagrama de cinco líneas se convirtió en el sistema habitual para muchas músicas.':'In the eleventh century, Guido of Arezzo helped develop musical writing on lines and spaces. The four-line staff was used to write religious chant. Over time, the five-line staff became the usual system for many kinds of music.'}</p>
  </div>}
  <div className={s.staffGrid}>
   {([4,5] as const).map(lines=><section key={lines} className={s.comparison}>
    <ManuscriptDetail kind={lines===4?'tetragram':'pentagram'} trigger={<button className={s.historyButton} data-codex={kids} type="button">
     <BookOpen className={s.bookIcon} aria-hidden="true"/>
     <strong>{lines===4?(es?'Tetragrama':'Four-line staff'):(es?'Pentagrama':'Five-line staff')}</strong>
     <span>{es?`${lines} líneas`:`${lines} lines`}</span>
     <span className={s.openPrompt}><MousePointer2 aria-hidden="true"/>{es?(kids?'Toca para abrir':'Haz clic aquí'):(kids?'Tap to open':'Click here')} <span aria-hidden="true">→</span></span>
     <span className={s.manuscriptLabel}>{es?'Ver manuscrito histórico':'View historical manuscript'}</span>
    </button>}/>
    <h3 className={s.modern}>{es?(kids?'¡Cuenta conmigo!':'Representación actual simplificada'):'A clear modern illustration'}</h3>
    <svg viewBox="0 0 440 205" role="img" aria-label={es?`${lines} líneas y ${lines-1} espacios, numerados de abajo hacia arriba`:`${lines} lines and ${lines-1} spaces, numbered from bottom to top`}>
     <text className={s.lineLabel} x="45" y="25" textAnchor="middle">{es?'Líneas':'Lines'}</text>
     <text className={s.spaceLabel} x="390" y="25" textAnchor="middle">{es?'Espacios':'Spaces'}</text>
     {Array.from({length:lines},(_,i)=><g key={i}><text className={s.lineLabel} x="45" y={175-i*30} textAnchor="middle" dominantBaseline="middle">{i+1}</text><line x1="80" x2="340" y1={175-i*30} y2={175-i*30}/></g>)}
     {Array.from({length:lines-1},(_,i)=><g key={i}><line className={s.spaceGuide} x1="310" x2="370" y1={160-i*30} y2={160-i*30}/><text className={s.spaceLabel} x="390" y={160-i*30} textAnchor="middle" dominantBaseline="middle">{i+1}</text></g>)}
    </svg>
    <p>{es?`${lines} líneas · ${lines-1} espacios`:`${lines} lines · ${lines-1} spaces`}</p>
    <small>{es?'Se cuentan de abajo hacia arriba.':'Count from bottom to top.'}</small>
   </section>)}
  </div>
  {kids&&<details className={s.chest}><summary><span className={s.chestIcon} aria-hidden="true"><KnowledgeChestIcon/></span> {es?'El cofre del conocimiento · Un vistazo al pasado':'The knowledge chest · A glimpse into the past'}</summary>
   <p>{es?'En el siglo XI, Guido de Arezzo ayudó a desarrollar la escritura musical sobre líneas y espacios. El tetragrama tenía cuatro líneas y se utilizó para escribir el canto religioso. Con el tiempo, el pentagrama de cinco líneas se convirtió en el sistema habitual para muchas músicas.':'In the eleventh century, Guido of Arezzo helped develop musical writing on lines and spaces. The four-line staff was used to write religious chant. Over time, the five-line staff became the usual system for many kinds of music.'}</p>
  </details>}

 </div>
 return kids?<GardenFrame title={title} detail={es?'¡Descubramos cómo las líneas ayudaron a escribir música!':'Let’s discover how lines helped people write music!'} mascotMessage={es?'¡Cuenta conmigo! Las líneas están a la izquierda y los espacios a la derecha. Toca las portadas de los códices para descubrir los libros antiguos.':'Count with me! Lines are on the left and spaces on the right. Tap the codex covers to discover the old books.'}>{content}</GardenFrame>:<section className={s.classic}><header><small>{es?'PENTAGRAMA, LÍNEAS Y ESPACIOS':'STAFF, LINES AND SPACES'}</small><h2>{title}</h2></header>{content}</section>
}
