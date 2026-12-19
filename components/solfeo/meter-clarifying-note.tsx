'use client'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration} from './use-note-demonstration'
import {lessonNote} from '@/lib/solfeo/notes'

const tempi = [
 ['Grave','Muy lento y solemne','Very slow and solemn','20–40'],
 ['Lento','Muy lento','Very slow','40–60'],
 ['Largo','Lento y amplio','Slow and broad','40–60'],
 ['Larghetto','Algo menos lento que Largo','Somewhat less slow than Largo','60–66'],
 ['Adagio','Lento y reposado','Slow and unhurried','66–76'],
 ['Andante','Al paso, con movimiento tranquilo','At a walking pace','76–108'],
 ['Moderato','Movimiento moderado','Moderate pace','108–120'],
 ['Allegro','Rápido y animado','Fast and bright','120–156'],
 ['Vivace','Vivo y ágil','Lively and brisk','156–168'],
 ['Presto','Muy rápido','Very fast','168–200'],
 ['Prestissimo','Extremadamente rápido','Extremely fast','200–208'],
]
function TempoComparison({bpm:base}:{bpm:number}){
 const {es}=useBookTranslation(),audio=useNoteDemonstration({bpm:base})
 const bpm=audio.tempo
 const seconds=Number((60/bpm).toFixed(3)).toLocaleString(es?'es-ES':'en-US')
 return <section className="rounded-xl border bg-background/70 p-4 space-y-3">
  <h3>{es?'Negra':'Quarter note'} = {bpm} BPM</h3>
  <p>{es?`${bpm} negras por minuto · ${seconds} segundos por negra.`:`${bpm} quarter notes per minute · ${seconds} seconds per quarter note.`}</p>
  {bpm===base&&<p>{bpm===100?(es?'Como orientación: Andante en esta tabla.':'As a guide: Andante in this table.'):(es?'Como orientación: límite entre Moderato y Allegro en esta tabla.':'As a guide: the boundary between Moderato and Allegro in this table.')}</p>}
  <div className="flex flex-wrap items-center gap-3"><button type="button" className="rounded-lg bg-primary px-4 py-2 text-primary-foreground focus-visible:outline focus-visible:outline-2" onClick={()=>audio.playing?audio.stop():void audio.play(Array.from({length:4},(_,index)=>({index,beats:1,frequency:lessonNote('G4').frequency})),{preview:true})}>{audio.playing?(es?'Detener':'Stop'):(es?'Escuchar':'Listen')}</button><div className="flex gap-2" aria-hidden="true">{[0,1,2,3].map(i=><span key={i} className={`flex h-8 w-8 items-center justify-center rounded-full border ${audio.active===i?'bg-primary text-primary-foreground':'bg-background'}`}>{i+1}</span>)}</div></div>
 </section>
}
export function MeterClarifyingNote(){
 const {es}=useBookTranslation()
 const reasons=es?[
  ['Organización musical','La cifra elegida debe ayudar a reconocer cómo se agrupan los tiempos y dónde se encuentran sus apoyos.'],
  ['Claridad de lectura','Las figuras y sus agrupaciones deben permitir leer el ritmo con facilidad.'],
  ['Tradición y estilo','2/4, 3/4, 4/4 y 6/8 son modelos habituales. Otras cifras, como 4/1, son válidas, pero mucho menos frecuentes.'],
  ['Intención del compositor','El autor elige una escritura que comunique su idea musical con claridad y coherencia.'],
 ]:[
  ['Musical organization','The chosen signature should help readers recognize beat groupings and their points of emphasis.'],
  ['Readability','Note values and groupings should make the rhythm easy to read.'],
  ['Tradition and style','2/4, 3/4, 4/4 and 6/8 are familiar models. Other signatures, such as 4/1, are valid but much less common.'],
  ['Composer’s intention','The composer chooses notation that communicates the musical idea clearly and consistently.'],
 ]
 return <div className="space-y-5" data-meter-clarifying-note>
  <p className="text-sm font-semibold uppercase tracking-widest text-primary">{es?'Nota aclaratoria · leer con criterio':'Clarifying note · thoughtful reading'}</p>
  <p>{es?'¿Por qué encontramos con frecuencia un 4/4 y rara vez un 4/1? La elección de una cifra de compás responde tanto a la organización de la música como a la forma más clara de escribirla. No todas las cifras válidas se utilizan con la misma frecuencia.':'Why do we often encounter 4/4 but rarely 4/1? Choosing a time signature involves both musical organization and the clearest way to write it. Valid signatures are not all equally common.'}</p>
  <div className="grid gap-3 sm:grid-cols-2">{reasons.map(([title,body])=><section key={title} className="rounded-xl border bg-background/70 p-4"><h3>{title}</h3><p className="mt-2">{body}</p></section>)}</div>
  <p>{es?'Hay convenciones y reglas de coherencia, pero no una obligación universal de escribir en 4/4 toda música organizada en cuatro tiempos. El denominador forma parte de la elección de las figuras; por sí solo no determina la velocidad. Las figuras grandes no obligan a tocar despacio ni las pequeñas a tocar rápido.':'There are conventions and rules of consistency, but no universal requirement to write all four-beat music in 4/4. The denominator is part of the choice of note values; by itself it does not determine speed. Large note values do not require slow playing, nor small values fast playing.'}</p>
  <p>{es?'Para entender la velocidad, lee siempre la figura junto al número del metrónomo: «negra = 100» indica cien negras por minuto. Si se reescribe una música con otras figuras, hay que ajustar proporcionalmente los valores y la referencia del tempo para conservar el mismo resultado sonoro; cambiar solo la cifra de compás no basta.':'To understand speed, always read the note value alongside the metronome number: “quarter note = 100” means one hundred quarter notes per minute. Rewriting music with different note values requires proportional changes to the values and tempo reference to preserve the sound; changing only the time signature is not enough.'}</p>
  <div className="grid gap-3 sm:grid-cols-2"><TempoComparison bpm={100}/><TempoComparison bpm={120}/></div>
  <details className="rounded-xl border border-primary/30 bg-background/70 p-4">
   <summary className="cursor-pointer font-semibold text-primary">{es?'Referencia de tempos · términos y BPM':'Tempo reference · terms and BPM'}</summary>
   <p className="my-4">{es?'Estos son los términos principales y una escala orientativa de metrónomo. Los rangos varían entre fuentes, épocas y estilos; no son equivalencias obligatorias. Las palabras también expresan carácter. Aquí usamos la negra como referencia para comparar; si la partitura indica otra figura, el número se aplica a esa figura.':'These are the main terms and an indicative metronome scale. Ranges vary across sources, periods and styles; they are not mandatory equivalents. The words also convey character. Here the quarter note is our comparison unit; if the score specifies another note value, the number applies to that value.'}</p>
   <div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">{es?'Términos de tempo y rangos orientativos':'Tempo terms and indicative ranges'}</caption><thead><tr>{(es?['Término','Carácter / movimiento','BPM aproximados']:['Term','Character / pace','Approximate BPM']).map(t=><th key={t} scope="col" className="border-b p-3 text-left">{t}</th>)}</tr></thead><tbody>{tempi.map(([term,spanish,english,range])=><tr key={term}><th scope="row" className="border-b p-3 text-left font-medium">{term}</th><td className="border-b p-3">{es?spanish:english}</td><td className="border-b p-3 text-center tabular-nums whitespace-nowrap">{range}</td></tr>)}</tbody></table></div>
   <p className="mt-4">{es?'También encontrarás Adagietto (algo más ligero que Adagio), Andantino (su relación con Andante depende del contexto histórico), Allegretto (moderadamente rápido) y Vivacissimo (muy vivo). No les asignamos aquí un rango fijo.':'You may also encounter Adagietto (somewhat lighter than Adagio), Andantino (its relationship to Andante depends on historical context), Allegretto (moderately fast) and Vivacissimo (very lively). No fixed range is assigned here.'}</p>
   <p className="mt-3">{es?'Modificadores frecuentes: molto = mucho; poco = poco; non troppo = no demasiado; più mosso = más movimiento; meno mosso = menos movimiento. Accelerando indica acelerar gradualmente; ritardando, ralentizar; a tempo, recuperar el tempo anterior.':'Common modifiers: molto = much; poco = a little; non troppo = not too much; più mosso = more movement; meno mosso = less movement. Accelerando means gradually speeding up; ritardando, slowing down; a tempo, returning to the preceding tempo.'}</p>
   <p className="mt-3 text-sm">{es?'Escala de referencia:':'Reference scale:'} <a href="https://www.classical-music.com/features/musical-terms/what-is-tempo-in-music" target="_blank" rel="noreferrer">BBC Music Magazine · Tempo</a>. {es?'Carácter e interpretación:':'Character and interpretation:'} <a href="https://en.wikisource.org/wiki/A_Dictionary_of_Music_and_Musicians/Vivace" target="_blank" rel="noreferrer">Grove · Vivace</a>.</p>
  </details>
  <aside className="rounded-xl border-l-4 border-primary bg-primary/5 p-4"><strong>{es?'En esta clase':'In this lesson'}</strong><p className="mt-2">{es?'Usaremos 2/4, 3/4, 4/4 y 6/8 como modelos habituales de estudio. El 6/8 se presenta como binario compuesto: dos tiempos, cada uno con tres subdivisiones. Las demás cifras se utilizarán como ejemplos comparativos para comprender la escritura, sin darles el mismo protagonismo.':'We will use 2/4, 3/4, 4/4 and 6/8 as familiar study models. 6/8 is presented as compound duple: two beats, each with three subdivisions. Other signatures will serve as comparative notation examples, without receiving the same emphasis.'}</p></aside>
 </div>
}
