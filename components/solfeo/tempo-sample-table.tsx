'use client'
import {ExampleMetronome} from './example-metronome'
import {useState} from 'react'
import {useBookAudio} from './use-book-audio'
import {useBookTranslation} from './use-book-translation'
import {representativeTempo} from '@/lib/solfeo/course-tempo'

export function TempoSampleTable({html}:{html:string}){
 const {es}=useBookTranslation()
 const audio=useBookAudio()
 const [selected,setSelected]=useState<number|null>(null)
 let row=0
 const samples:number[]=[]
 const content=html.replace('</tr></thead>',`<th scope="col">${es?'Escucha el tempo':'Hear the tempo'}</th></tr></thead>`).replace(/<tr><th scope="row">([\s\S]*?)<\/tr>/g,(match)=>{
  const range=match.match(/data-tempo-bpm="true">♩ = (\d+)(?:–(\d+))?/)
  if(!range)return match
  const base=representativeTempo(Number(range[1]),range[2]?Number(range[2]):undefined)
  const index=row++;samples.push(base)
  const bpm=audio.tempoFor(base,'tempo-sample-'+index)
  const active=audio.playing&&selected===index
  return match.replace('</tr>',`<td><button type="button" data-tempo-sample="${index}" aria-pressed="${active}" aria-label="${active?(es?'Detener':'Stop'):(es?'Escuchar':'Listen at')} ${bpm} BPM">${active?'■':'▶'} ${bpm} BPM</button></td></tr>`)
 })
 return <div>
  <div onClick={e=>{
   const button=(e.target as HTMLElement).closest<HTMLButtonElement>('button[data-tempo-sample]')
   if(!button)return
   const index=Number(button.dataset.tempoSample),bpm=samples[index]
   if(!bpm)return
   if(audio.playing&&selected===index){audio.stop();return}
   setSelected(index)
   void audio.play({bpm,authoredTempo:true,duration:8*60/bpm,events:[]},`tempo-sample-${index}`)
  }} dangerouslySetInnerHTML={{__html:content.replaceAll('♩','<span data-agogic-symbol="quarter">♩</span>')}}/>
  <ExampleMetronome/>
  <p role="status" aria-live="polite">{audio.error?(es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Sound could not start. Try again.'):audio.playing?(audio.count?(es?`Preparación: ${audio.count}`:`Count-in: ${audio.count}`):(es?'Escuchando ocho pulsos…':'Listening to eight beats…')):(es?'Prueba una velocidad representativa de cada rango. Cuatro pulsos de preparación y ocho de muestra. Pulsa de nuevo para detener.':'Try a representative speed from each range. Four count-in beats and eight sample beats. Press again to stop.')}</p>
 </div>
}
