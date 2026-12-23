import styles from './notation-surface.module.css'

// Text in an SVG scales with the score. Convert one screen pixel to viewBox
// units so captions keep the same size on narrow cards and wide systems.
export function sizeModelText(svg: SVGSVGElement | null) {
  if (!svg || typeof ResizeObserver === 'undefined') return
  const observer = new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect
    const box = svg.viewBox.baseVal
    if (!width || !height || !box.width || !box.height) return
    const unit = Math.max(box.width / width, box.height / height)
    svg.style.setProperty('--model-px', unit + 'px')
  })
  observer.observe(svg)
  return () => observer.disconnect()
}

export const modelTypography = {ref: sizeModelText, className: styles.model}
