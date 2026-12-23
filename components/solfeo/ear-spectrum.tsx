'use client'

import { useMemo, useState } from 'react'
import { AudioLines } from 'lucide-react'
import { earSampleRate, earTimbres, renderEarTone } from '@/lib/solfeo/ear-timbres'
import { earName, earSteps } from '@/lib/solfeo/ear-training'
import { lessonNote } from '@/lib/solfeo/notes'
import { useNoteDemonstration } from './use-note-demonstration'
import { ListenExampleCard } from './listen-example-card'
import s from './ear-training.module.css'
import styles from './ear-spectrum.module.css'

type Props = {es:boolean; pitch:string; timbre:string}

// Analyze the same local synthesis as playback. Project onto the first eight
// harmonics with a Hann window so the ends do not add false spectral peaks.
function analyze(timbre:string, hz:number) {
  const samples = renderEarTone(timbre,hz,.45)
  const from = Math.round(.12*earSampleRate)
  const period = earSampleRate/hz
  const n = Math.min(Math.round(16*period), Math.round(.18*earSampleRate))
  const levels = Array.from({length:8}, (_,i) => {
    if((i+1)*hz >= earSampleRate/2) return 0
    let x=0, y=0
    for(let t=0;t<n;t++){
      const amplitude=samples[from+t]*(.5-.5*Math.cos(2*Math.PI*t/(n-1)))
      const phase=2*Math.PI*(i+1)*t/period
      x+=amplitude*Math.cos(phase)
      y+=amplitude*Math.sin(phase)
    }
    return Math.hypot(x,y)
  })
  const max=Math.max(...levels) || 1
  const waveform=samples.subarray(from,from+Math.ceil(3*period)+1)
  const peak=Math.max(...waveform.map(Math.abs)) || 1
  const points=Array.from(waveform,(v,i)=>[(300*i/(3*period)).toFixed(2),(40-36*v/peak).toFixed(2)].join(',')).join(' ')
  return {points, bars:levels.map(level=>Math.round(level/max*100))}
}

function Plot({es,pitch,timbre}:Props) {
  const hz=lessonNote(pitch).frequency
  const {points,bars}=useMemo(()=>analyze(timbre,hz),[timbre,hz])
  const sound=useNoteDemonstration({bpm:75,beatsPerBar:2,countInBars:1})
  const [error,setError]=useState(false)
  const preset=earTimbres.find(p=>p.id===timbre)!
  const label=es?preset.es:preset.en
  const toggle=()=>{
    if(sound.playing) return sound.stop()
    setError(false)
    void sound.play(earSteps([pitch]),{timbre}).catch(()=>{sound.stop();setError(true)})
  }
  return <section className={styles.plot} aria-label={label}>
    <h4>{label}</h4>
    <div>{es?'Forma de onda · tres ciclos':'Waveform · three cycles'}</div>
    <svg viewBox="0 0 300 82" aria-hidden="true">
      <path d="M0 40H300 M100 0V80 M200 0V80" stroke="currentColor" opacity=".24" strokeDasharray="3 3"/>
      <polyline points={points} fill="none" stroke="var(--notation-guide)" strokeLinejoin="round" strokeWidth="2"/>
    </svg>
    <div>{es?'Armónicos · amplitud relativa':'Harmonics · relative amplitude'}</div>
    <svg viewBox="0 0 300 92" role="img" aria-label={bars.map((level,i)=>(i+1)+' × '+hz.toFixed(2)+' Hz, '+level+'%').join('. ')}>
      <path d="M0 70H300" stroke="currentColor" opacity=".4"/>
      {bars.map((level,i)=><g key={i} transform={'translate('+(i+.5)*37.5+' 70)'}>
        <rect x="-10" width="20" rx="2" y={-.67*level} height={.67*level} fill="var(--course-primary)">
          <title>{Math.round(hz*(i+1))} Hz · {level}%</title>
        </rect>
        <text y="17" textAnchor="middle" fontSize="14" fill="currentColor">{i+1}</text>
      </g>)}
    </svg>
    <ListenExampleCard title={(es?'Escuchar · ':'Listen · ')+label} playing={sound.playing}
      detail={'2/4 · '+sound.tempo+' BPM'} onClick={toggle}/>
    <div role="status">
      {error?(es?'Vuelve a intentar la reproducción.':'Try playing again.'):
        sound.count?(es?'Preparación · ':'Count-in · ')+(3-sound.count)+' / 2':null}
    </div>
  </section>
}

export function EarSpectrum({es,pitch,timbre}:Props){
  const [open,setOpen]=useState(false)
  const [choice,setChoice]=useState('flute')
  const {frequency,midi}=lessonNote(pitch)
  const first=earTimbres.find(p=>p.id===timbre)?.id ?? 'grand'
  const alternatives=earTimbres.filter(p=>p.id!==first && midi>=p.min && midi<=p.max)
  const other=alternatives.find(p=>p.id===choice)?.id ?? alternatives[0].id
  return <details className={s.fold} onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary><AudioLines size={18}/>{es?'Compara dos timbres':'Compare two timbres'} · {earName(pitch,es)} · {frequency.toFixed(2)} Hz</summary>
    {open&&<>
      <p>{es?'Escucha ambos timbres. La primera barra representa la frecuencia fundamental. Las siguientes corresponden a sus múltiplos. ¿Qué barras cambian mientras la nota sigue siendo la misma?':
        'Listen to both tones. The first bar shows the fundamental frequency. The others show its multiples. Which bars change while the note stays the same?'}</p>
      <label className={styles.control}>{es?'Comparar con':'Compare with'}
        <select value={other} onChange={event=>setChoice(event.target.value)}>
          {alternatives.map(p=><option key={p.id} value={p.id}>{es?p.es:p.en}</option>)}
        </select>
      </label>
      <div className={styles.pair} key={pitch+'-'+first+'-'+other}>
        <Plot es={es} pitch={pitch} timbre={first}/>
        <Plot es={es} pitch={pitch} timbre={other}/>
      </div>
      <small>{es?'Modelos sintetizados. Cada gráfico toma su máximo como 100 %. Compara la forma, no el volumen.':
        'Synthesized models. Each plot uses its own peak as 100%. Compare shapes, not loudness.'}</small>
    </>}
  </details>
}
