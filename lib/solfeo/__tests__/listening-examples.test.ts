import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {listeningExamples} from '../listening-examples'
it('keeps low C and its interactive highlight inside the ascending whole-note example',()=>{
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m02-c04.json','utf8'))
 const vector=book.vectors['dfda5ecabaca1e4c']
 const examples=listeningExamples(vector,'dfda5ecabaca1e4c')
 expect(examples.length).toBeGreaterThan(1)
 expect(examples[0].crop!.bottom).toBeGreaterThanOrEqual(vector.notes[0].y+20)
 expect(examples[0].crop!.bottom).toBeLessThan(examples[1].crop!.top+30)
})
it('ends each five-measure example on C4 with matching audio',()=>{
 for(const path of ['local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c04.json','local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m02-c04.json']){
 const book=JSON.parse(readFileSync(path,'utf8')),v=book.vectors.dfda5ecabaca1e4c
 expect(v.notes).toHaveLength(15);expect(v.showPlaybackNames).toBe(true)
 const sections=listeningExamples(v,'dfda5ecabaca1e4c');expect(sections).toHaveLength(3)
 sections.forEach(s=>{expect(s.audio.events).toHaveLength(5);expect(s.audio.events.at(-1)?.pitch).toBe('C4');expect(s.audio.duration).toBeCloseTo(5*4*60/s.audio.bpm)})
 }
})
it('isolates workshop staves and closes every practice example on C4',()=>{
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c07.json','utf8'))
 for(const page of book.practice)for(const block of page.blocks){
  if(block.kind!=='score')continue
  const v=book.vectors[block.vector],examples=listeningExamples(v,block.vector)
  for(const row of block.rows)expect(row.bars.at(-1)).toEqual([{pitch:'C4',dur:1}])
  for(const [i,example] of examples.entries()){
   expect(example.audio.events.at(-1)?.pitch).toBe('C4')
   if(i){const prev=examples[i-1].audio.events.map(e=>v.notes[e.visualIndex].y);expect(example.crop!.top).toBeGreaterThan(Math.max(...prev)+5)}
  }
 }
})
it('leaves room for a dynamic below low C when two examples share a diagram',()=>{
 const svg=[32,136].flatMap(y=>[0,6,12,18,24].map(d=>`<line x1="0" x2="300" y1="${y+d}" y2="${y+d}"/>`)).join('')
 const events=[0,1].map(i=>({start:i*4,duration:3.8,frequency:261.63,pitch:'C4',gain:.15,visualIndex:i}))
 const vector={svg,height:202,notes:[{y:62},{y:166}],audio:{bpm:60,duration:8,stops:[4,8],events}}
 const [first,next]=listeningExamples(vector,'two-rows')
 expect(first.crop!.engravingBottom).toBeGreaterThan(vector.notes[0].y+24)
 expect(first.crop!.engravingBottom).toBeLessThanOrEqual(next.crop!.top)
})
