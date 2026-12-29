// @vitest-environment jsdom
import {expect,it,vi} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {RhythmicGroupingChart} from '../rhythmic-grouping-chart'
import {readFileSync} from 'node:fs'
import {lessonPageOrder} from '@/lib/solfeo/lesson-page-titles'
import index from '@/lib/solfeo/course-search-index.json'

it.each(['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids'])('keeps the only grouping chart at the start of page 2 in %s',base=>{
 const book=JSON.parse(readFileSync(`local-artifacts/${base}-m04-c12.json`,'utf8'))
 const titles=book.pages.map((p:{title:string})=>p.title)
 const order=lessonPageOrder(titles,book.module,book.number,true)
 expect(order).toHaveLength(6)
 expect(order[5].kind).toBe('conclusion')
 expect(order[1].contentIndex).toBe(0)
 expect(book.pages[0].blocks[0].type).toBe('rhythmic-grouping-chart')
 expect(book.pages.flatMap((p:{blocks:{type:string}[]})=>p.blocks.filter(b=>b.type==='rhythmic-grouping-chart'))).toHaveLength(1)
 expect(index['local-solfeo-kids-m04-c12'].map(p=>p.es[0])).toEqual(titles)
})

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
