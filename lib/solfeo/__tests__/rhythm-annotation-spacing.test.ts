import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {bookSvg} from '../book-translation'
import {notationInk} from '../notation-ink'
import {manualStaffLayout, MANUAL_STAFF_WIDTH} from '../staff-display'
import type {ManualBlock,Vector} from '@/components/solfeo/manual-book-page'

const manuals=[
  'local-artifacts/solfeo-course/book-audit/local-solfeo-m04-',
  'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-',
]
const read=(file:string)=>JSON.parse(readFileSync(file+'.json','utf8'))

it.each(manuals)('uses the same green heading and reading scale in 5.1 and 5.3 in %s',prefix=>{
  const book=read(prefix+'c03')
  const blocks:ManualBlock[]=book.pages.slice(1,3).flatMap((p:{blocks:ManualBlock[]})=>p.blocks)
  const examples=[...Object.values<Vector>(read(prefix+'c12').vectors),
    ...blocks.flatMap(b=>b.vector?[book.vectors[b.vector] as Vector]:[])]
  expect(examples).toHaveLength(15)
  for(const score of examples){
    expect(manualStaffLayout(score).preferred).toBe(MANUAL_STAFF_WIDTH)
    const title=notationInk(score.svg).match(/<text [^>]*>\d\/4 · [^<]+<\/text>/)?.[0]
    expect(title).toContain('data-model-text="body"')
    expect(title).toContain('--manual-green')
  }
})

it.each(manuals)('keeps the counts and both actions legible and aligned in %s',prefix=>{
  const book=read(prefix+'c03')
  const page=book.pages.find((p:{tag:string})=>p.tag==='dedicated-offbeat')
  const scores:Vector[]=page.blocks.filter((b:{vector?:string})=>b.vector).map((b:{vector:string})=>book.vectors[b.vector])
  expect(scores).toHaveLength(3)
  for(const [i,score] of scores.entries()){
    const beats=(4-i)*2
    const {width,preferred}=manualStaffLayout(score)
    // Use the smallest reading width allowed by notation-surface.module.css.
    const scale=Math.min(920,preferred)/width
    for(const locale of ['es','en']){
      const svg=notationInk(bookSvg(score.svg,locale))
      const labels=Array.from(svg.matchAll(/<text data-model-text="label"[^>]*?x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g),
        ([,x,y,text])=>({x:+x,y:+y,text}))
      expect(labels).toHaveLength(beats*4)
      for(let beat=0;beat<beats;beat++){
        const [count,rest,and,sing]=labels.slice(beat*4)
        expect(count.text).toBe(String(1+beat%(4-i)))
        expect([rest.text,and.text,sing.text]).toEqual(locale==='es'?['Silencio','y','Canta']:['Rest','and','Sing'])
        expect(rest.x).toBe(count.x)
        expect(sing.x).toBe(and.x)
        expect(sing.x).toBeCloseTo(score.notes[beat].x)
        expect((rest.y-count.y)*scale).toBeGreaterThan(18)
        expect((sing.y-rest.y)*scale).toBeGreaterThan(18)
        if(beat)expect((rest.x-labels[(beat-1)*4+1].x)*scale).toBeGreaterThan(62)
      }
    }
  }
})
