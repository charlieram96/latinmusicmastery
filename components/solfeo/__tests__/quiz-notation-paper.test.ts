// @vitest-environment jsdom
import {readFileSync} from 'node:fs'
import {it,expect} from 'vitest'
import {clearNotationPaper} from '@/components/class-viewer/lesson-viewer/quiz/question-image'
it('removes the opaque paper from the actual 3.2 quiz score without removing its engraving',()=>{
 const svg=new DOMParser().parseFromString(readFileSync('public/local-course-assets/solfeo/armaduras-32/g.svg','utf8'),'image/svg+xml').documentElement
 const paths=svg.querySelectorAll('path').length
 clearNotationPaper(svg,[0,0,595.28,150])
 expect(svg.querySelector('rect[width="595.28"]')).toBeNull()
 expect(svg.querySelectorAll('path')).toHaveLength(paths)
 expect(svg.querySelectorAll('line').length).toBeGreaterThanOrEqual(5)
})
it('preserves rest rectangles and clears percentage-sized paper and inline backgrounds',()=>{
 const svg=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" style="background:white"><rect width="100%" height="100%"/><rect x="80" y="40" width="12" height="5"/></svg>','image/svg+xml').documentElement
 clearNotationPaper(svg,[0,0,600,200])
 expect(svg.querySelectorAll('rect')).toHaveLength(1)
 expect(svg.querySelector('rect')?.getAttribute('width')).toBe('12')
 expect((svg as unknown as SVGElement).style.background).toBe('')
})
