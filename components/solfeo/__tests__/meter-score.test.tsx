// @vitest-environment jsdom
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {expect,it,vi} from 'vitest'
import {MeterStaff,type MeterNote} from '../meter-score'
import catalog from '@/lib/solfeo/rhythm-symbols.json'

vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))

const mix:MeterNote[]=[{denominator:16},{denominator:16},{rest:true,denominator:16},{rest:true,denominator:16},{denominator:8}]
function score(bars:MeterNote[][],meter=[4,1],interactive=true){
 const host=document.createElement('div')
 host.innerHTML=renderToStaticMarkup(<MeterStaff meter={meter} bars={bars} onBar={interactive?()=>{}:undefined}/>)
 return host
}
function checkSpacing(bar:Element){
 const area=bar.querySelector('rect')!
 const left=Number(area.getAttribute('x')),right=left+Number(area.getAttribute('width'))
 const glyphs=Array.from(bar.querySelectorAll('[data-rhythm-glyph]'))
 let previous=left
 glyphs.forEach((glyph,i)=>{
  const [kind,index]=glyph.getAttribute('data-rhythm-glyph')!.split('-')
  const [x,,scale]=glyph.getAttribute('transform')!.match(/-?\d+(?:\.\d+)?/g)!.map(Number)
  const bounds=(kind==='rest'?catalog.rests:catalog.notes)[Number(index)].bounds
  const start=x+bounds[0]*scale
  const end=x+(bounds[2]+(glyph.querySelector('[data-augmentation-dot]')?100+catalog.dot.bounds[2]:0))*scale
  expect(start-previous).toBeGreaterThan(6)
  expect((start+end)/2).toBeCloseTo(left+12+(right-left-24)*(i+.5)/glyphs.length)
  previous=end
 })
 expect(right-previous).toBeGreaterThan(6)
}
it('centers each partial 4/1 entry and the same symbols in read-only examples',()=>{
 for(const interactive of [true,false])for(let n=1;n<=mix.length;n++){
  const bar=score([mix.slice(0,n),[],[],[]],[4,1],interactive).querySelector('[aria-label="Compás 1"]')!
  expect(bar.querySelectorAll('[data-rhythm-glyph]')).toHaveLength(n)
  checkSpacing(bar)
 }
})
it('grows only the dense measure, moves later measures together, and fits the closing bar',()=>{
 const dense=Array.from({length:64},(_,i)=>({denominator:16,rest:i%2===1}))
 const widths=[[],dense,dense.slice(1),[]].map(notes=>{
  const host=score([[],notes,mix,[]])
  const bars=host.querySelectorAll('[role=button]')
  bars.forEach(checkSpacing)
  expect(bars[0].querySelector('rect')!.getAttribute('width')).toBe('166.75')
  expect(Number(bars[1].querySelector('line')!.getAttribute('x1'))+2).toBe(Number(bars[2].querySelector('rect')!.getAttribute('x')))
  const svg=host.querySelector('svg')!,width=Number(svg.getAttribute('viewBox')!.split(' ')[2])
  expect(Number(svg.querySelector('line[stroke-width="3"]')!.getAttribute('x1'))).toBe(width-15)
  expect(parseFloat(svg.style.minWidth)).toBeGreaterThanOrEqual(width*1.2)
  return width
 })
 expect(widths[1]).toBeGreaterThan(widths[2])
 expect(widths[2]).toBeGreaterThan(widths[0])
 expect(widths[3]).toBe(widths[0])
})
it('keeps eight bars on two independent staves and accounts for dots',()=>{
 const notes=Array.from({length:10},()=>({denominator:16,dot:true}))
 const host=score([[],[],[],[],notes,[],[],[]],[4,4])
 const rows=host.querySelectorAll('svg')
 expect(rows).toHaveLength(2)
 expect(rows[0].getAttribute('viewBox')).toBe('0 14 783 110')
 expect(rows[0].querySelector('line[stroke-width="3"]')).toBeNull()
 checkSpacing(rows[1].querySelector('[aria-label="Compás 5"]')!)
})

it('uses the engraved manual clef and meter at a 12px line gap in rhythm practice',()=>{
 const host=score([mix],[4,4])
 const svg=host.querySelector('svg')!
 expect([...svg.querySelectorAll('[data-rhythm-header] text')].map(t=>t.textContent)).toEqual(['\uE050','4','4'])
 const scale=parseFloat(svg.style.maxWidth)/Number(svg.getAttribute('viewBox')!.split(' ')[2])
 expect(scale*10).toBeCloseTo(12,1)
 expect(Number(svg.querySelector('[data-time-signature]')!.getAttribute('font-size'))*scale).toBeCloseTo(27,1)
})
