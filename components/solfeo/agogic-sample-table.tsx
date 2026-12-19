'use client'
import {OrnamentRepresentation} from './ornament-representation'
import {ornamentSample,ORNAMENT_REFERENCES} from '@/lib/solfeo/ornament-samples'
import {useExampleClick} from '@/lib/solfeo/example-click'
import {articulationSample,ARTICULATION_REFERENCES} from '@/lib/solfeo/articulation-samples'
import {useMemo,useState} from 'react'
import {mixedExpressionSample,MIXED_REFERENCES} from '@/lib/solfeo/mixed-expression-samples'
import {agogicSample,AGOGIC_REFERENCES} from '@/lib/solfeo/agogic-samples'
import {useBookAudio} from './use-book-audio'
import {useBookTranslation} from './use-book-translation'

function referenceSymbols(text:string){
 return text.split(/(𝄐|♩)/u).map((part,index)=>part==='𝄐'||part==='♩'
  ?<span key={index} data-agogic-symbol={part==='𝄐'?'fermata':'quarter'}>{part}</span>:part)
}

export function AgogicSampleTable({html,mixed=false,articulation=false,ornaments=false}:{html:string;mixed?:boolean;articulation?:boolean;ornaments?:boolean}){
 const {es}=useBookTranslation(),audio=useBookAudio(.7,undefined,undefined,!(articulation||ornaments))
 const [click,setClick]=useExampleClick()
 const [selected,setSelected]=useState<number|null>(null)
 const rows=useMemo(()=>Array.from(html.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th><td>([\s\S]*?)<\/td><\/tr>/g)),[html])
 const references=ornaments?ORNAMENT_REFERENCES:articulation?ARTICULATION_REFERENCES:mixed?MIXED_REFERENCES:AGOGIC_REFERENCES
 const samples=useMemo(()=>ornaments?ORNAMENT_REFERENCES.map((_,i)=>ornamentSample(i)):articulation?ARTICULATION_REFERENCES.map((_,i)=>articulationSample(i)):mixed?MIXED_REFERENCES.map((_,i)=>mixedExpressionSample(i)):AGOGIC_REFERENCES.map((_,i)=>agogicSample(i)),[mixed,articulation,ornaments])
 return <section data-expression-table={ornaments?'ornaments':articulation?'articulation':mixed?'mixed':'agogics'} data-agogic-samples data-mixed-samples={(mixed||articulation||ornaments)||undefined}>
  <header><strong>{ornaments?(es?'Ornamentos':'Ornaments'):articulation?(es?'Articulación':'Articulation'):mixed?(es?'Indicaciones mixtas y modificadores':'Mixed indications and modifiers'):(es?'Agógica':'Agogics')}</strong><span>{ornaments?(es?'Notas auxiliares y ornamentación':'Auxiliary notes and ornamentation'):articulation?(es?'Ataque, duración y conexión de las notas':'Attack, duration and connection'):mixed?(es?'Intensidad, movimiento y grado de la indicación':'Intensity, motion and degree'):(es?'Cambios de tempo, suspensión y respiración':'Tempo changes, suspension and breathing')}</span></header>
  <p>{es?'Modelos de cuatro compases de 4/4, con cuatro clics de preparación. Las cifras son ejemplos elegidos para escuchar el efecto, no valores obligatorios de cada término. El pulso iluminado sigue al audio.':'Four-measure 4/4 models with four count-in clicks. Numbers are chosen examples, not prescribed values for each term. The highlighted beat follows the audio.'}</p>
  {articulation&&<p>{es?'La misma melodía combina negras, corcheas y blancas. Compara la conexión y el ataque sin cambiar el tempo. Las separaciones son modelos pedagógicos, no proporciones obligatorias. Puedes quitar el clic para escuchar mejor la articulación.':'The same melody combines quarters, eighths and halves. Compare connection and attack without changing tempo. Separations are teaching models, not prescribed ratios. Turn off the click to hear the articulation more clearly.'}</p>}
  {mixed&&<p>{es?'Morendo, smorzando y perdendosi pueden producir efectos muy próximos; no hay una curva de volumen o tempo exclusiva de cada palabra. Compara la misma melodía y escucha qué cambia.':'Morendo, smorzando and perdendosi can produce very similar effects; no volume or tempo curve belongs exclusively to each word. Compare the same melody and listen for the changes.'}</p>}
  {ornaments&&<p>{es?'La misma frase en Do mayor permite comparar los seis adornos, al inicio de los compases 1 y 3. El arpegio muestra un acorde desplegado y se presenta solo en esta tabla. Las indicaciones de octava cambian el registro; los glissandi conectan las alturas mediante un deslizamiento. Son realizaciones ilustrativas; su ejecución depende del estilo y de la escritura.':'The same C-major phrase compares six ornaments at the start of measures 1 and 3. The arpeggio demonstrates a rolled chord and appears only in this table. Octave markings change the register; glissandi connect pitches with a glide. These illustrative realizations depend on style and notation.'}</p>}
  <table><thead><tr><th>{es?'Indicación':'Marking'}</th>{ornaments&&<th>{es?'Representación':'Representation'}</th>}<th>{es?'Significado y uso':'Meaning and use'}</th><th>{ornaments?(es?'Escucha':'Listen'):(es?'Referencia':'Reference')}</th></tr></thead>
   <tbody>{rows.map((row,index)=>{
    const sampleIndex=articulation&&rows.length===8&&index===7?8:index
    const reference=references[sampleIndex];if(!reference)return null
    const gains=mixed?(samples[index] as ReturnType<typeof mixedExpressionSample>).gains:undefined
    const active=audio.playing&&selected===index,pulse=active&&audio.count===0?audio.pulseIndex:null
    const sample=samples[sampleIndex]
    const ratio=audio.tempoFor(sample.score.bpm,'agogic-'+index)/sample.score.bpm
    const pulseTempo=Math.round((sample.tempos[pulse??0]??sample.score.bpm)*ratio)
    return <tr key={index}>
     <th scope="row" dangerouslySetInnerHTML={{__html:row[1].replaceAll('𝄐','<span data-agogic-symbol="fermata">𝄐</span>')}}/>
     {ornaments&&<td><OrnamentRepresentation index={index} es={es}/></td>}
     <td dangerouslySetInnerHTML={{__html:row[2]}}/>
     <td><div className="agogicReference">{referenceSymbols(reference[0])}</div><p className="agogicNote">{reference[es?1:2]}</p>
      <div className="sampleInlineControls">
      <button type="button" aria-pressed={active} aria-label={`${active?(es?'Detener':'Stop'):(es?'Escuchar':'Listen')} · ${row[1].replace(/<[^>]*>/g,' ').trim()}`} onClick={()=>{
       if(active){audio.stop();return}setSelected(index);void audio.play(samples[sampleIndex].score,`agogic-${index}`)
      }}>{active?'■':'▶'}</button>
      <span>{pulseTempo} BPM</span>
      {!audio.centralized&&(articulation||ornaments)&&<label className="articulationClick"><input type="checkbox" checked={click} onChange={e=>setClick(e.target.checked)}/>{es?`Clic: ${click?'activado':'desactivado'}`:`Click: ${click?'on':'off'}`}</label>}
      </div>
      <div className="agogicBeats" aria-hidden="true">{Array.from({length:4},(_,bar)=><span key={bar}>{Array.from({length:4},(_,beat)=><i key={beat} data-active={pulse===bar*4+beat}>{beat+1}</i>)}</span>)}</div>
      {mixed&&<div className="mixedIntensity" aria-label={es?'Intensidad relativa del sonido':'Relative sound intensity'}><span>{es?'Intensidad':'Intensity'}</span><meter min={0} max={.4} value={gains?.[pulse??0]??0}/></div>}
      <div className="agogicProgress">{active?(audio.count?(es?`Preparación · ${audio.count}`:`Count-in · ${audio.count}`):pulse!==null?`${es?'Compás':'Measure'} ${Math.floor(pulse/4)+1} · ♩ ≈ ${pulseTempo}`:''):'4/4 · 4 '+(es?'compases':'measures')}</div>
     </td>
    </tr>
   })}</tbody>
  </table>
  {audio.error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Sound could not start. Try again.'}</p>}
 </section>
}
