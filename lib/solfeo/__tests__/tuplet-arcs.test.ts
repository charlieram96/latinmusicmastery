import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {centerTupletArcs} from '../tuplet-arcs'
import {notationInk} from '../notation-ink'
import {bookSvg,bookText} from '../book-translation'
import type {CourseBookLesson} from '@/components/solfeo/first-document-lesson'

const read=(course:string,lesson:string):CourseBookLesson=>
  JSON.parse(readFileSync('local-artifacts/'+course+'-m04-c'+lesson+'.json','utf8'))

function arcs(svg:string) {
  return Array.from(svg.matchAll(/<path data-tuplet-arc="centered" d="([^"]+)"[^>]*\/><text data-tuplet-number="(\d+)" x="([^"]+)"/g),m=>{
    const [left,y,bendL,topL,innerL,,innerR,,bendR,topR,right,endY]=m[1].match(/-?[\d.]+/g)!.map(Number)
    const x=Number(m[3])
    expect(y).toBeCloseTo(endY)
    expect(topL).toBeCloseTo(topR)
    expect(x-left).toBeCloseTo(right-x)
    expect(x-innerL).toBeCloseTo(innerR-x)
    expect(x-bendL).toBeCloseTo(bendR-x)
    return {left,right,y,n:Number(m[2])}
  })
}

for (const course of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']){
  it('teaches grouping without accent instructions in both languages in '+course,()=>{
    const book=read(course,'07')
    const pages=[...book.pages,...book.practice]
    const lines=pages.flatMap(p=>[p.title,...p.blocks.flatMap(b=>b.text?[b.text]:[])])
    const english=lines.map(s=>bookText(s,'en'))
    expect(lines.join(' ')).toContain('misma intensidad')
    expect(english.join(' ')).toContain('same intensity')
    expect([...lines,...english].join(' ')).not.toMatch(/acentu|acentos?|accent/i)
    for (const [i,line] of lines.entries()) {
      expect(english[i]).not.toBe(line)
      expect(english[i].match(/<[^>]+>/g)).toEqual(line.match(/<[^>]+>/g))
    }
  })

  it('centers 5.7 on the stems, keeping the first six notes even in '+course,()=>{
    const book=read(course,'07')
    const pages=[...book.pages,...book.practice]
    expect(JSON.stringify(pages)).not.toMatch(/"mark":"accent"|notas acentuadas|acentos propuestos/)
    const block=book.pages[4].blocks.find(b=>b.vector)!
    const v=book.vectors[block.vector!]
    const svg=notationInk(bookSvg(v.svg,'es'))
    const shapes=arcs(svg)
    expect(shapes.map(a=>a.n)).toEqual([6,3,3])
    const stems=Array.from(svg.matchAll(/<line x1="([.\d]+)" y1="([.\d]+)" x2="([.\d]+)" y2="([.\d]+)"/g))
    expect(stems.some(l=>Math.abs(+l[1]-+l[3]-10)<1e-4&&Math.abs(+l[2]-+l[4])===3)).toBe(false)
    const first=stems.filter(l=>l[1]===l[3] && +l[1]>120 && +l[1]<410 && +l[2]>100)
    expect(first).toHaveLength(6)
    expect(shapes[0].left).toBeCloseTo(+first[0][1])
    expect(shapes[0].right).toBeCloseTo(+first[5][1])
    expect(v.height-Number(first[0][4])-shapes[0].y).toBeGreaterThanOrEqual(6)
    for(const score of Object.values(book.vectors)) {
      if(score.audio)expect(new Set(score.audio.events.map(e=>e.gain))).toEqual(new Set([.17]))
    }
    expect(arcs(notationInk(bookSvg(v.svg,'en')))).toEqual(shapes)
  })
  it('centers every imported numbered arc in the irregular-value chapters of '+course,()=>{
    let count=0
    for(const lesson of ['06','07','08']){
      const book=read(course,lesson)
      for(const {svg} of Object.values(book.vectors)){
        const tagged=(svg.match(/data-tuplet-arc="true"/g)??[]).length
        const print=(svg.match(/<path [^>]*stroke-width="0.65"/g)??[]).length/2
        if (tagged+print===0)continue
        const centered=centerTupletArcs(svg)
        expect(arcs(centered)).toHaveLength(tagged+print)
        expect(centerTupletArcs(centered)).toBe(centered)
        count+=tagged+print
      }
    }
    expect(count).toBeGreaterThan(100)
  })
}

it('applies the same layout to quiz images and leaves ordinary ties alone',()=>{
  for(const n of [2,5,7]){
    const source=readFileSync('public/local-course-assets/solfeo/tuplets/q'+n+'.svg','utf8')
    expect(arcs(centerTupletArcs(source))).toHaveLength(1)
  }
  const tie='<path d="M20 10 Q40 8 60 10" stroke-width="0.65"/>'
  expect(centerTupletArcs(tie)).toBe(tie)
})
