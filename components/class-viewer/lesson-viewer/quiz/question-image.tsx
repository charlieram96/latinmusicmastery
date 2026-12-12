'use client'

import { useEffect, useState } from 'react'
import { centerWholeNoteLedgers } from '@/lib/solfeo/ledger-alignment'
import { withFinalBarlines } from '@/lib/solfeo/final-barline'
import { engravedStaves, staffDisplayWidth, staffSize } from '@/lib/solfeo/staff-display'
import { useCourseVoice } from '@/components/solfeo/aurielle-provider'
import { assessmentScore } from '@/lib/solfeo/assessment-score'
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

const widths = new Map<string, Promise<{width:number; image:string} | null>>()

/** Recognize an engraved five-line staff, without resizing ordinary illustrations. */
function notationWidth(src: string) {
  let pending = widths.get(src)
  if (!pending) {
    pending = fetch(src, {cache: 'no-store'}).then(async response => {
      if (!response.ok) return null
      const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml')
      const svg = doc.documentElement
      const viewBox = svg.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number)
      if (svg.localName !== 'svg' || !viewBox || !(viewBox[2] > 0)) return null
      clearNotationPaper(svg, viewBox)
      const serialized = new XMLSerializer().serializeToString(svg)
      const { staves } = engravedStaves(serialized, viewBox[2] / 4)
      if (!staves.length) return null
      const gap = Math.min(...staves.map(staff => staff.spacing))
      if (!(gap > 0) || !Number.isFinite(gap)) return null
      return {
        width: staffDisplayWidth(viewBox[2], gap),
        image: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(centerWholeNoteLedgers(withFinalBarlines(serialized))),
      }
    }).catch(() => null)
    widths.set(src, pending)
  }
  return pending
}

export function QuestionImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [size, setSize] = useState<{ src: string; width: number; image:string } | null>(null)
  useEffect(() => {
    let active = true
    if (src.startsWith('/local-course-assets/') && /\.svg(?:\?|$)/i.test(src)) {
      void notationWidth(src).then(result => { if (active && result) setSize({ src, ...result }) })
    }
    return () => { active = false }
  }, [src])
  const width = size?.src === src ? size.width : undefined
  const course=useCourseVoice()
  const score=course.choose && assessmentScore(src)
  return <><div className={styles.frame} data-staff-viewport={width ? true : undefined} tabIndex={width ? 0 : undefined} data-standard-staff-image={width ? '' : undefined}>
    <img src={size?.src === src ? size.image : src} alt={alt} className={className} style={width ? staffSize(width) : undefined} />
  </div>
  {score && <AudioPrompt key={src} src={src} metronome={{bpm:score[0],beatsPerBar:score[1]}}/>}
  </>
}
