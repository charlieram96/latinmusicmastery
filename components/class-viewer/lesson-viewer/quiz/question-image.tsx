'use client'

import { useEffect, useState } from 'react'
import { centerWholeNoteLedgers } from '@/lib/solfeo/ledger-alignment'
import { withFinalBarlines } from '@/lib/solfeo/final-barline'
import { centerTupletArcs } from '@/lib/solfeo/tuplet-arcs'
import { engravedStaves, staffDisplayWidth, staffSize } from '@/lib/solfeo/staff-display'
import { useCourseVoice } from '@/components/solfeo/aurielle-provider'
import { assessmentHeads } from '@/lib/solfeo/assessment-heads'
import { assessmentScore } from '@/lib/solfeo/assessment-score'
import { useTranslation } from '@/components/language-provider'
import { AudioPrompt } from './audio-prompt'
import styles from './question-image.module.css'

/** Remove only the imported paper, not notation rectangles such as rests. */
export function clearNotationPaper(svg:Element,viewBox:number[]){
  const [x,y,width,height]=viewBox
  for(const rect of svg.querySelectorAll('rect')){
    const rw=rect.getAttribute('width'),rh=rect.getAttribute('height')
    if((rw==='100%'||Number(rw)>=width)&&(rh==='100%'||Number(rh)>=height)
      &&Number(rect.getAttribute('x')??0)<=x&&Number(rect.getAttribute('y')??0)<=y
      &&!rect.hasAttribute('transform'))rect.remove()
  }
  svg.removeAttribute('background')
  ;(svg as SVGElement).style.removeProperty('background')
  ;(svg as SVGElement).style.removeProperty('background-color')
}

type Engraving={meter?:string;width:number;image:string;viewBox:string;heads:ReturnType<typeof assessmentHeads>}
const widths = new Map<string, Promise<Engraving | null>>()

/** Recognize an engraved five-line staff, without resizing ordinary illustrations. */
function notationWidth(src: string) {
  let pending = widths.get(src)
  if (!pending) {
    pending = fetch(src, {cache: 'no-store'}).then(async response => {
      if (!response.ok) return null
      const doc = new DOMParser().parseFromString(centerTupletArcs(await response.text()), 'image/svg+xml')
      const svg = doc.documentElement
      const viewBox = svg.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number)
      if (svg.localName !== 'svg' || !viewBox || !(viewBox[2] > 0)) return null
      clearNotationPaper(svg, viewBox)
      const serialized = new XMLSerializer().serializeToString(svg)
      const { staves } = engravedStaves(serialized, viewBox[2] / 4)
      if (!staves.length && !src.endsWith('/duration-two-halves.svg')) return null
      const gap = staves.length?Math.min(...staves.map(staff => staff.spacing)):12
      if (!(gap > 0) || !Number.isFinite(gap)) return null
      return {
        meter: Array.from(svg.querySelectorAll('text'),node=>node.textContent?.trim())
          .filter(label=>/^\d+$/.test(label??'')).slice(0,2).join('/'),
        width: staffDisplayWidth(viewBox[2], gap),
        heads:assessmentHeads(svg),viewBox:viewBox.join(' '),
        image: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(centerWholeNoteLedgers(withFinalBarlines(serialized))),
      }
    }).catch(() => null)
    widths.set(src, pending)
  }
  return pending
}

export function QuestionImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [size, setSize] = useState<(Engraving & {src:string}) | null>(null)
  const [indices,setIndices]=useState('')
  useEffect(() => {
    let active = true
    if (src.startsWith('/local-course-assets/') && /\.svg(?:\?|$)/i.test(src)) {
      void notationWidth(src).then(result => { if (active && result) setSize({ src, ...result }) })
    }
    return () => { active = false }
  }, [src])
  const width = size?.src === src ? size.width : undefined
  const {locale}=useTranslation()
  const course=useCourseVoice()
  const score=course.choose && assessmentScore(src)
  const prompt=<>
    {score&&src.includes('/examen-modulo-8/')&&src.endsWith('.svg')&&<p className="text-xs">{locale==='es'?'Escucha los compases escritos en orden, sin repeticiones ni saltos.':'Listen in written order, without repeats or jumps.'}</p>}
  <div className={styles.frame} data-staff-viewport={width ? true : undefined} tabIndex={width ? 0 : undefined} data-standard-staff-image={width ? '' : undefined}>
    {score&&size?.src===src&&size.heads.length>0?
      <div className={styles.engraving} style={staffSize(size.width)}>
        <img src={size.image} alt={alt} className={className}/>
        {indices&&<svg viewBox={size.viewBox} aria-hidden="true">
          {indices.split(',').map((id,i)=>{
            const h=size.heads[Number(id)]
            if(!h)return null
            return h.d?<path key={i} d={h.d} transform={h.transform} fill="currentColor"/>:
              <ellipse key={i} cx={h.cx} cy={h.cy} rx={h.rx} ry={h.ry} transform={h.transform}
                stroke="currentColor" strokeWidth={3} fill={h.hollow?'none':'currentColor'}/>
          })}
        </svg>}
      </div>:
      <img src={size?.src === src ? size.image : src} alt={alt} className={className} style={width ? staffSize(width) : undefined} />}
  </div>
  </>
  return score ? <AudioPrompt onHeads={setIndices} key={src} src={src} staff={prompt}
    metronome={{bpm:score[0],beatsPerBar:score[1],meter:size?.src===src?size.meter:undefined}}/> : prompt
}
