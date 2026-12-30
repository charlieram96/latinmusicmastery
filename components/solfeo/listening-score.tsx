'use client'

import {useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef} from 'react'
import {modelTypography} from './model-typography'

type Props = ComponentPropsWithoutRef<'svg'> & {
  viewBox: string
  modelText?: boolean
  /** Space needed by playback overlays that aren't drawn while stopped. */
  reserveBottom?: number
  fit?: boolean
}

function visibleBottom(svg: SVGSVGElement, top: number, width: number) {
  const frame = svg.getBoundingClientRect()
  if (!frame.width) return
  const engraving = svg.querySelector(':scope > svg > [data-score-engraving]')
  const crop = engraving?.parentElement
  if (!engraving || !crop) {
    const bounds = svg.getBBox()
    return bounds.height ? bounds.y + bounds.height : undefined
  }

  // getBBox includes the other systems hidden by the nested SVG. Measure
  // just the marks in this crop, plus its own overlays, in screen coordinates.
  const scale = frame.width / width
  const end = Number(crop.getAttribute('y')) + Number(crop.getAttribute('height'))
  const limit = frame.top + (end - top) * scale
  let bottom = frame.top
  for (const mark of engraving.children) {
    const rect = mark.getBoundingClientRect()
    if (rect.top < limit) bottom = Math.max(bottom, Math.min(limit, rect.bottom))
  }
  for (const overlay of svg.children) {
    if (overlay !== crop) bottom = Math.max(bottom, overlay.getBoundingClientRect().bottom)
  }
  if (bottom > frame.top) return top + (bottom - frame.top) / scale
}

/** Discard only blank paper after the music. Keep the authored origin and scale,
 * including the boundaries of systems cropped from multi-example scores. */
export function ListeningScore({viewBox, modelText, reserveBottom, fit=true, className, 'aria-label': label, ...props}: Props) {
  const ref = useRef<SVGSVGElement>(null)
  const [frame, setFrame] = useState(viewBox)
  useLayoutEffect(() => {
    if (modelText) return modelTypography.ref(ref.current)
  }, [modelText])

  useLayoutEffect(() => {
    const svg = ref.current
    if (!fit || !svg?.getBBox) return
    const [left, top, width, height] = viewBox.split(/[ ,]+/).map(Number)
    const measure = () => {
      // All marks count, including text, arrows, slurs and note hit targets.
      const last = visibleBottom(svg, top, width)
      const bottom = Math.max(last === undefined ? top + height : last + 4, reserveBottom ?? top)
      const needed = Math.ceil(bottom - top)
      setFrame(needed > 0 && needed < height ? [left, top, width, needed].join(' ') : viewBox)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    // Recheck when fonts or translated captions change their extent. Playback
    // highlights sit outside the engraving and must not move the controls.
    const observer = new ResizeObserver(measure)
    observer.observe(svg.querySelector('[data-score-engraving]') ?? svg)
    return () => observer.disconnect()
  }, [viewBox, reserveBottom, fit, label])

  return <svg {...props} ref={ref} aria-label={label} className={modelText ? modelTypography.className : className}
    viewBox={fit ? frame : viewBox}/>
}
