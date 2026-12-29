// @vitest-environment jsdom
import {expect,it,vi} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {RhythmicGroupingChart} from '../rhythmic-grouping-chart'

vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))

it('keeps the individual note and stem height in both beamed columns of each row',()=>{
 const chart=document.createElement('div')
 chart.innerHTML=renderToStaticMarkup(<RhythmicGroupingChart/>)
 const rows=chart.querySelectorAll('tbody tr')
 expect(rows).toHaveLength(4)
 rows.forEach((row,i)=>{
  const [single,pairs,four]=row.querySelectorAll('td')
  const glyphs=(cell:Element)=>Array.from(cell.querySelectorAll('text'),n=>n.outerHTML)
  expect(glyphs(single)).toHaveLength(4)
  for(const cell of [pairs,four]){
   expect(glyphs(cell)).toEqual(glyphs(single))
   const beams=cell.querySelectorAll('rect')
   expect(beams).toHaveLength((i+1)*(cell===pairs?2:1))
   // Bravura's four flagged glyphs at 44px, measured from the common baseline.
   expect(Number(beams[0].getAttribute('y'))).toBeCloseTo([46.588,46.588,39.988,31.232][i])
  }
 })
})
