'use client'
import {useState,useRef} from 'react'
import Image from 'next/image'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import type {ManualPage} from '@/components/solfeo/manual-book-page'
import {useBookTranslation} from '@/components/solfeo/use-book-translation'
import {HistoryDetail} from '@/components/solfeo/history-detail'
import {HymnDetail,HymnScore} from '@/components/solfeo/hymn-detail'
import hymn from '@/components/solfeo/hymn-detail.module.css'
import {NeumesDetail} from '@/components/solfeo/neumes-detail'
import {GardenFrame} from './first-garden'
import {KidsCorcheita} from './answer-reaction'
import s from './origin-story.module.css'
import { StoryOrchard } from './story-orchard'
import { SolfegeFlowers } from './solfege-flowers'
export { STORY_CHORDS } from './story-orchard'

// Keep every authored paragraph and its heading, in the classic lesson's order.
export function originStoryScenes(page:ManualPage){
 let heading=''
 return page.blocks.flatMap(block=>{
  if(block.type==='h'){heading=block.text??'';return []}
  if(!block.text)return []
  return [{text:block.text,heading,neumes:block.kind==='neumes'}]
 })
}
const titles=[['La música viaja de oído','Music travels by ear'],['Un recuerdo sobre el pergamino','A memory on parchment'],['Guido y las seis sílabas','Guido and the six syllables'],['Cada época aporta una idea','Each age adds an idea'],['Los nombres que cantamos hoy','The names we sing today'],['Una nota o un acorde','A note or a chord'],['Altura, duración y silencio','Pitch, duration and silence']]
const eras=[['Una escena imaginada de transmisión oral','An imagined scene of oral tradition'],['Un copista medieval · neumas sin pentagrama','A medieval scribe · neumes without a staff'],['Italia · siglo XI · recreación de Guido','Italy · 11th century · an imagined Guido'],['Siglo XI → siglo XIII y después','11th century → 13th century and later'],['Nuestra notación actual','Our present-day notation'],['Nuestra notación actual','Our present-day notation'],['Nuestra notación actual','Our present-day notation']]
const descriptions=[['Una persona canta y otras escuchan e imitan. Notas doradas llevan la melodía de una persona a otra.','One person sings and others listen and imitate. Golden notes carry the melody between people.'],['Un copista usa una pluma. Los neumas están sobre el texto, sin líneas de pentagrama.','A scribe uses a quill. Neumes appear above the text without staff lines.'],['Un maestro monástico enseña a dos alumnos. Seis flores llevan las sílabas Ut, Re, Mi, Fa, Sol y La.','A monastic teacher teaches two pupils. Six flowers show the syllables Ut, Re, Mi, Fa, Sol and La.'],['Primero aparecen cuatro líneas para situar alturas. En otro panel, formas posteriores muestran la escritura del ritmo.','First, four lines locate pitches. A separate panel shows later rhythm notation.'],['Corcheíta dirige siete manzanas colgadas de una cuerda. Los letreros relacionan Do, Re, Mi, Fa, Sol, La y Si con C, D, E, F, G, A y B.','Corcheita conducts seven apples hanging from a rope. Their signs connect Do, Re, Mi, Fa, Sol, La and Si with C, D, E, F, G, A and B.'],['Las cestas de Corcheíta muestran una nota sola y dos grupos de tres notas. C y Cm identifican acordes diferentes.','Corcheita’s baskets show a single note and two groups of three notes. C and Cm identify different chords.'],['En las piedras del sendero, la misma altura puede representarse con distintas figuras. Las barras muestran duraciones relativas y una pausa.','On the stepping stones, the same pitch can be represented with different note values. Bars show relative durations and a rest.']]
const panoramas=['canto','pergamino','guido'] as const
function StoryArt({index,es}:{index:number;es:boolean}){
 const panorama=panoramas[index]
 const [showDocument,setDocument]=useState(false)
 const record=index===1?'Stiftsbibliothek St. Gallen · Cod. Sang. 359, p. 5 · CC BY-SA 4.0':
  index===2?(es?'Guido de Arezzo y el obispo Teodaldo con el monocordio · Recreación 3D de una miniatura del siglo XII':'Guido of Arezzo and Bishop Tedald with a monochord · 3D recreation of a 12th-century illumination'):
  index===3?(es?'Ut queant laxis · Partitura aportada para esta clase':'Ut queant laxis · Score supplied for this lesson'):null
 return <>
  {index>=4 && index<=6 ? <StoryOrchard scene={index+1} es={es} description={descriptions[index][es?0:1]}/> :
  <div className={s.stage} data-story-scene={index+1} data-document={showDocument} data-panorama={panorama}>
   <svg viewBox={panorama?'0 0 1774 887':'0 0 1920 720'} className={s.art} aria-hidden={showDocument} role="img" aria-label={descriptions[index]?.[es?0:1]}>
    <title>{titles[index]?.[es?0:1]}</title>
    <desc>{descriptions[index]?.[es?0:1]}</desc>
    <image href={'/solfeo-kids/worlds/'+(panorama??(50+index))+'.webp'} width={panorama?1774:1920} height={panorama?887:720}/>
   </svg>
   {!panorama&&<div className={s.conductor}><KidsCorcheita lookingUp/></div>}
   {showDocument&&index===1&&<div className={s.document}>
    <svg viewBox="0 0 760 640" role="img" aria-label={record??undefined}>
     <image href="/local-course-assets/neumas-st-gallen-detail.png" width="760" height="640"/>
    </svg>
   </div>}
   {showDocument&&index===2&&<div className={s.miniature}>
    <Image unoptimized src="/solfeo-kids/worlds/guido-teodaldo.webp" width={1374} height={1145}
     alt={es?'Recreación 3D. Guido enseña al obispo Teodaldo cómo cambia el sonido al mover el puente del monocordio.':'3D recreation. Guido shows Bishop Tedald how moving the bridge changes the sound of the monochord.'}/>
   </div>}
   {showDocument&&index===3&&<div className={hymn.scroll}><HymnScore es={es}/></div>}
   {!showDocument&&index===2&&<div className={s.syllables}><SolfegeFlowers/></div>}
   {!showDocument&&index===3&&<div className={s.periods}><span>XI · {es?'Altura':'Pitch'}</span><span>XIII → {es?'Escritura del ritmo':'Writing rhythm'}</span></div>}
  </div>}
  <div className={s.legend}>
   <span>{showDocument&&record?record:index===5?(es?'Toca cada cesta para escuchar la nota o el acorde.':'Tap each basket to hear the note or chord.'):
    index===6?(es?'Toca cada piedra y cuenta los pulsos. En el silencio, solo oirás el metrónomo si está activo.':'Tap each stone and count the beats. During the rest, you’ll only hear the metronome if it’s on.'):
    index===4?(es?'Toca una manzana para escuchar su nota.':'Tap an apple to hear its pitch.'):
    eras[index]?.[es?0:1]+' · '+(es?'Ilustración didáctica recreada':'Recreated teaching illustration')}</span>
   {record&&<button type="button" aria-pressed={showDocument} onClick={()=>setDocument(!showDocument)}>
     {index===2?(showDocument?(es?'Volver al relato':'Back to story'):(es?'Ver en 3D':'View in 3D')):
      showDocument?(es?'Ver ilustración':'View illustration'):(es?'Ver documento':'View document')}</button>}
   {index===1&&<NeumesDetail/>}
   {index===2&&<HistoryDetail showLabel/>}
   {(index===2||index===3)&&<HymnDetail/>}
  </div>
 </>
}
export function OriginStory({page,onPreviousPage,onNextPage}:{page:ManualPage;onPreviousPage?:()=>void;onNextPage?:()=>void}){
 const {es,t}=useBookTranslation(),scenes=originStoryScenes(page)
 const [index,setIndex]=useState(0)
 const readingRef=useRef<HTMLDivElement>(null)
 const move=(delta:number)=>{setIndex(i=>i+delta);readingRef.current?.scrollIntoView?.({block:'center',behavior:'instant'})}
 const scene=scenes[Math.min(index,scenes.length-1)]
 if(!scene)return null
 const lastScene=index===scenes.length-1
 const text=t(scene.text)
 const question=index===0?text.search(/Pero ¿|But how /i):-1
 return <GardenFrame hideMascot withControls={lever=>
   <nav className={s.controls} aria-label={es?'Escenas de la historia':'Story scenes'}>
    <button type="button" disabled={index===0&&!onPreviousPage} onClick={index===0?onPreviousPage:()=>move(-1)}><ArrowLeft size={18}/>{es?'Anterior':'Previous'}</button>
    <span>{lastScene?(es?'¡Historia completa!':'Story complete!'):(es?'Explora a tu ritmo':'Explore at your pace')}</span>
    {lever}
    <button type="button" disabled={lastScene&&!onNextPage} onClick={lastScene?onNextPage:()=>move(1)}>{es?'Continuar':'Continue'}<ArrowRight size={18}/></button>
   </nav>
  } title={es?'La historia de las notas':'The story of notes'} detail={es?'Lee, mira y viaja con Corcheíta. Tú decides cuándo seguir.':'Read, watch and travel with Corcheita. You decide when to continue.'}>
  <div data-history-book="" data-scene={index+1} className={s.story}>
   <div className={s.reading} ref={readingRef}>
    <div className={s.chapter}><span>{es?'RELATO ILUSTRADO':'ILLUSTRATED STORY'}</span><span>{index+1} / {scenes.length}</span></div>
    <div className={s.text} tabIndex={0} role="region" aria-label={es?'Párrafo de la historia':'Story paragraph'} key={index} aria-live="polite">
     <h3>{titles[index]?.[es?0:1]??t(page.title)}</h3>
     {scene.heading&&<h4>{t(scene.heading)}</h4>}
     {question<0?<p dangerouslySetInnerHTML={{__html:text}}/>:
      <p>{text.slice(0,question)}<strong className={s.question}>{text.slice(question)}</strong></p>}

    </div>
   </div>
   <StoryArt key={index} index={index} es={es}/>

  </div>
 </GardenFrame>
}
