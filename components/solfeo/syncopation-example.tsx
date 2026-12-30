'use client'

import {useEffect, useRef, useState} from 'react'
import {lessonNote} from '@/lib/solfeo/notes'
import {MANUAL_STAFF_MARGIN, MANUAL_STAFF_WIDTH, MANUAL_STEM_OFFSET, STAFF_LINE_GAP_PX, staffSize} from '@/lib/solfeo/staff-display'
import type {ManualBlock} from './manual-book-page'
import {RhythmHeader} from './rhythm-staff'
import {ListenExampleCard} from './listen-example-card'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration, type DemonstrationSettings} from './use-note-demonstration'
import surface from './notation-surface.module.css'
import styles from './manual-book-page.module.css'

const sol = lessonNote('G4')
const heads = [0, 4, 5, 6, 7] // Eighth-note positions, counting from zero.
const accent = 'var(--notation-accent)'
const guide = 'var(--notation-guide)'
const ink = 'var(--notation-ink)'
const left = MANUAL_STAFF_MARGIN
const space = STAFF_LINE_GAP_PX
// The second tied head changes the highlight at beat 4 without a new attack.
function phrase(tied:boolean) {
  return heads.filter(i => !tied || i !== 6).map(index => ({
    pitch:sol.name, frequency:sol.frequency, index,
    beats:index === 0 ? 2 : tied && index === 5 ? 1 : .5,
    tiedHeads:tied && index === 5 ? [{index:6, offset:.5}] : undefined,
  }))
}

function Score({es, strengths, tied, active, audition}:{
  es:boolean; strengths?:string[]; tied:boolean; active?:number|null; audition?:(i:number)=>void
}) {
  // Re-space the two playable bars on small screens without shrinking the notes.
  const viewport = useRef<HTMLDivElement>(null)
  const [width,setWidth] = useState(MANUAL_STAFF_WIDTH)
  useEffect(()=>{
    if (strengths || !viewport.current || typeof ResizeObserver==='undefined') return
    const observer = new ResizeObserver(([entry])=>{
      setWidth(Math.max(320,Math.min(MANUAL_STAFF_WIDTH,Math.floor(entry.contentRect.width))))
    })
    observer.observe(viewport.current)
    return ()=>observer.disconnect()
  },[strengths])
  const right = width - left
  // On phones, shorten the blank space after the half note first. Leave the
  // final stem clear of the double bar, even at the narrowest reading width.
  const gap = (right-128)/8
  const last = right - Math.max(26,gap/2)
  const first = 128 + gap/2
  const unit = Math.min((last-first)/5, Math.max(gap,32))
  const x = (slot:number) => slot===0 ? first : last - (7-slot)*unit
  const arc = Math.min(36,unit*.48)
  const hitWidth = Math.min(44,unit)
  const top = strengths ? 115 : 32
  const bottom = top + 4 * space
  const y = bottom - space
  const beam = y - 3.5 * space
  const color = (i:number) => strengths && i===5 ? accent : strengths && i===6 ? guide : ink
  const label = es
    ? 'Sol4 en 4/4. Una blanca y cuatro corcheas. ' + (tied ? 'La segunda corchea se liga a la tercera, desde la «y» del 3 hasta el 4.' : 'Las cuatro corcheas se atacan por separado.')
    : 'G4 in 4/4. A half note and four eighth notes. ' + (tied ? 'The second eighth note is tied to the third, from the “and” of 3 across beat 4.' : 'Each eighth note has a separate attack.')
  return <div ref={viewport} className={surface.surface} data-staff-viewport tabIndex={0}>
    {strengths && <p className={styles.syncopationHint}>{es
      ? 'Desliza el pentagrama para ver la «y» del 3 y el 4 →'
      : 'Scroll across the staff to see the “and” of 3 and beat 4 →'}</p>}
    <svg data-standard-staff viewBox={`0 0 ${width} ${strengths ? 267 : 114}`} style={staffSize(width)}
      role={audition ? 'group' : 'img'} aria-label={label} textAnchor="middle" fill="currentColor">
      {strengths && <g fontSize="16" fontWeight="600">
        <g fill="var(--notation-muted)">
          <text x="68" y="26">{es?'Acento':'Accent'}</text>
          <text x="68" y="72">{es?'Cuenta':'Count'}</text>
          <text x="68" y="210">{es?'Voz':'Voice'}</text>
        </g>
        {strengths.map((name,i) => <g key={i}>
          <text x={x(2*i)+unit/2} y="26" fontSize="19">{name}</text>
          <path d={`M${x(2*i)-unit*.4} 47v-8h${unit*1.8}v8`} stroke="var(--notation-muted)" fill="none"/>
        </g>)}
        {Array.from({length:8}, (_,i) => <g key={i} color={color(i)}>
          {(i===5 || i===6) && <rect x={x(i)-39} y="46" width="78" height="178" rx="12" fill="currentColor" opacity=".12"/>}
          <text x={x(i)} y="73" fontSize="24">{i%2 ? (es?'y':'and') : i/2+1}</text>
          <path d={`M${x(i)} 81v19m-4-5 4 5 4-5`} fill="none" stroke="currentColor" strokeWidth="1.6" opacity={i===5||i===6 ? 1 : .55}/>
          <text x={x(i)} y="211" fontSize="21">{heads.includes(i) && i!==6 ? 'TA' : '—'}</text>
        </g>)}
        <path d={`M${left} 228H${right}`} stroke="var(--notation-border)"/>
        <g fontSize="15">
          <text x="140" y="253" fill="var(--notation-muted)">{es?'«TA» = empieza un sonido':'“TA” = start a sound'}</text>
          <text x="374" y="253" fill="var(--notation-muted)">{es?'— = mantén el sonido':'— = hold the sound'}</text>
          <text x="632" y="253" fill={accent}>{es?'Entra en la «y» del 3':'Start on the “and” of 3'}</text>
          <text x="852" y="253" fill={guide}>{es?'Sostén en el 4':'Hold on beat 4'}</text>
        </g>
      </g>}
      <g stroke="currentColor" opacity=".65">
        {[0,1,2,3,4].map(i => <line key={i} x1={left} x2={right} y1={top+i*space} y2={top+i*space}/>)}
      </g>
      <RhythmHeader left={left} top={top} meter="4/4"/>
      {heads.map((i,j) => <g key={i} color={active===i ? 'hsl(var(--primary))' : color(i)}
        {...audition && {role:'button', tabIndex:0, style:{cursor:'pointer'},
          'aria-label':es ? `Escuchar Sol4, figura ${j+1}` : `Hear G4, note ${j+1}`,
          onClick:()=>audition(i), onKeyDown:(e:React.KeyboardEvent)=>{
            if(e.key==='Enter'||e.key===' ') { e.preventDefault(); audition(i) }
          }}}>
        <rect x={x(i)-hitWidth/2} y={beam-3} width={hitWidth} height="62" fill="transparent"/>
        <text className={surface.music} x={x(i)} y={y} fontSize={4*space}>{i===0?'\uE0A3':'\uE0A4'}</text>
        <path d={`M${x(i)+MANUAL_STEM_OFFSET} ${y}V${beam}`} stroke="currentColor" strokeWidth="1.4"/>
      </g>)}
      {[4,6].map(i=><rect key={i} x={x(i)+MANUAL_STEM_OFFSET-.7} y={beam} width={unit+1.4} height={space/2}/>)}
      {tied && <path data-tie="" d={`M${x(5)} ${y+10}q${unit/2} ${arc} ${unit} 0q${-unit/2} ${arc-6} ${-unit} 0`} fill={strengths?accent:'currentColor'}/>}
      <path d={`M${right-7} ${top}V${bottom}`} stroke="currentColor"/>
      <path d={`M${right-2} ${top}V${bottom}`} stroke="currentColor" strokeWidth="4"/>
    </svg>
  </div>
}

function ListeningExample({tied,settings,es}:{tied:boolean; settings:DemonstrationSettings; es:boolean}) {
  // Both readings share a tempo, including any adjustment made while comparing them.
  const demo = useNoteDemonstration({...settings, bpm:80, figureBpm:80, exampleKey:'syncopation-sol4', beatsPerBar:4})
  const title = tied ? (es?'Con síncopa · Con ligadura':'Syncopated · With a tie')
    : (es?'Sin síncopa · Sin ligadura':'Unsyncopated · Without a tie')
  return <figure className="my-4 border-t pt-4">
    <figcaption className="text-center font-semibold" style={{color:guide}}>{title}</figcaption>
    <Score es={es} tied={tied} active={demo.active} audition={index=>{
      void demo.play([{pitch:sol.name,frequency:sol.frequency,index,beats:index===0?2:.5}],{preview:true})
    }}/>
    <div className="flex flex-col items-center gap-2">
      <ListenExampleCard playing={demo.playing} bpm={demo.tempo} detail={es?'Sol4 · 4/4':'G4 · 4/4'}
        title={tied ? (es?'Escuchar con síncopa':'Listen with syncopation') : (es?'Escuchar sin síncopa':'Listen without syncopation')}
        onClick={()=>demo.playing ? demo.stop() : void demo.play(phrase(tied))}/>
      <div className="min-h-6 text-sm text-muted-foreground" aria-live="polite">
        {demo.count ? (es?`Preparación · ${demo.count}`:`Count-in · ${demo.count}`)
          : demo.beatNumber ? (es?`Tiempo ${demo.beatNumber} de 4`:`Beat ${demo.beatNumber} of 4`)
          : <a href={`/audio/solfeo/sol4-${tied?'con':'sin'}-ligadura.mp3`} download aria-label={`${title} · MP3 · 80 BPM`}>
            {es?'Descargar audio':'Download audio'} · 80 BPM
          </a>}
      </div>
    </div>
  </figure>
}

export function SyncopationExample({block,settings}:{block:ManualBlock; settings:DemonstrationSettings}) {
  const {t,es} = useBookTranslation()
  const [open,setOpen] = useState(false)
  const strengths = es ? ['Fuerte','Débil','Semifuerte','Débil'] : ['Strong','Weak','Secondary accent','Weak']
  return <details className={styles.syncopation} onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary className="cursor-pointer text-center uppercase">{t(block.text!)}</summary>
    <div className="mt-3 min-w-0 space-y-3 rounded-lg border p-2 sm:p-4">
      <Score strengths={strengths} es={es} tied/>
      {block.blocks?.map(({type,text},i)=>{
        switch(type){
          case 'h': return <h3 key={i}>{t(text!)}</h3>
          case 'accent-table': return <div key={i} className="mx-auto max-w-lg">
            <table aria-label={es?'Acentuación en 4/4':'Accents in 4/4'}>
              <thead><tr><th scope="col">{es?'Tiempo':'Beat'}</th><th scope="col">{es?'Fuerza métrica':'Metrical strength'}</th></tr></thead>
              <tbody>{strengths.map((name,k)=><tr key={k}><th scope="row">{k+1}</th><td>{name}</td></tr>)}</tbody>
            </table>
          </div>
          case 'emphasis': return <p key={i}><strong>{t(text!)}</strong></p>
          case 'comparison': return open && <div key={i}>
            <ListeningExample settings={settings} es={es} tied={false}/>
            <ListeningExample settings={settings} es={es} tied/>
          </div>
          default: return <p key={i}>{t(text!)}</p>
        }
      })}
    </div>
  </details>
}
