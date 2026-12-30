import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c07.json','utf8'))
const pages=book.pages.filter((p:any)=>p.supplementId==='source-sextuplets-20261008')
it('preserves all five source reductions at six notes in the time of four',()=>{
 const d=pages[0].blocks.find((b:any)=>b.vector)
 expect(d.rows).toHaveLength(5)
 d.rows.forEach((r:any,i:number)=>{const notes=r.events.slice(2);expect(notes).toHaveLength(6);expect(notes.every((n:any)=>n.dur===4*2**i)).toBe(true);expect(notes.reduce((v:number,n:any)=>v+4/n.dur*n.tuplet[1]/n.tuplet[0],0)).toBeCloseTo(4/2**i)})
 expect(book.vectors[d.vector].svg).not.toContain('<image')
})
it('retains both beaming alternatives at the same intensity',()=>{
 const d=pages[1].blocks.find((b:any)=>b.vector),v=book.vectors[d.vector]
 expect(d.rows).toHaveLength(7)
 expect(d.rows[3].beams).toEqual([[0,1],[2,3],[4,5]])
 expect(d.rows[4].beams).toEqual([[0,1,2],[3,4,5]])
 expect(d.rows[5].beams).toEqual([[0,1,2,3,4,5]])
 expect(d.rows[6].tupletGroups.map((g:any)=>g.indices)).toEqual([[0,1,2],[3,4,5]])
 expect(new Set(v.audio.events.map((e:{gain:number})=>e.gain))).toEqual(new Set([.17]))
 expect(v.audio.stops).toHaveLength(7)
 for(let i=0;i<7;i++)expect(v.audio.stops[i]).toBeCloseTo((i+1)*60/v.audio.bpm)
})
