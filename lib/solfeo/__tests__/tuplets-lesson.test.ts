import {readFileSync,existsSync} from 'node:fs'
import {it,expect} from 'vitest'
import {bookAudioTimeline} from '../book-audio-timeline'
const load=(kids=false)=>JSON.parse(readFileSync(`local-artifacts/${kids?'solfeo-infantil-course/books/local-solfeo-kids':'solfeo-course/book-audit/local-solfeo'}-m04-c06.json`,'utf8'))
const value=(n:any)=>4/n.dur*(n.dot?1.5:1)*(n.tuplet?n.tuplet[1]/n.tuplet[0]:1)
it('keeps one page per group, an expandable visual reference and four two-model routines',()=>{
 for(const kids of [false,true]){
  const b=load(kids)
  expect(b.title).toBe('5.6 · Valores irregulares')
  expect(b.pages.slice(1,9).map((p:any)=>p.title.split(' · ')[0])).toEqual(['Dosillo','Tresillo','Cuatrosillo','Quintillo','Seisillo','Septillo','Octosillo','Novesillo'])
  expect(b.pages[0].blocks.some((x:any)=>x.type==='tuplet-equivalence-table')).toBe(true)
  expect(b.practice).toHaveLength(4)
  for(const p of b.practice)expect(p.blocks.filter((x:any)=>x.vector)).toHaveLength(2)
  expect(b.questions).toHaveLength(10)
  expect(b.questions.filter((q:any)=>q.audio_url)).toHaveLength(3)
  expect(b.questions.filter((q:any)=>q.image_url)).toHaveLength(3)
  for(const q of b.questions)for(const key of ['audio_url','image_url'])if(q[key])expect(existsSync('public'+q[key])).toBe(true)
 }
})
it('preserves every bar duration, tuplet ratio, note-to-audio mapping and metric count-in',()=>{
 const b=load();const ratios=new Set();const meters=new Set()
 for(const page of [...b.pages,...b.practice])for(const d of page.blocks.filter((x:any)=>x.vector)){
  const v=b.vectors[d.vector],a=v.audio,notes=d.rows.flatMap((r:any)=>r.bars.flat()),[n,den]=d.rows[0].meter.split('/').map(Number),capacity=n*4/den,compound=den===8,beat=compound?1.5:1
  meters.add(d.rows[0].meter)
  expect(a.bpm).toBe(60)
  expect(a.events).toHaveLength(notes.length)
  expect(v.notes).toHaveLength(notes.length)
  let time=0;const paired=d.comparisonLayout==='regular-above-irregular';const split=d.rows[0].bars.flat().length
  for(const r of d.rows){
   for(const bar of r.bars)expect(bar.reduce((s:number,e:any)=>s+value(e),0)).toBeCloseTo(capacity,10)
   for(const g of r.tupletGroups){
    ratios.add(g.ratio.join(':'));const ns=r.bars.flat();expect(g.indices).toHaveLength(g.ratio[0])
    expect(g.indices.reduce((s:number,i:number)=>s+value(ns[i]),0)).toBeCloseTo(g.ratio[1]*4/ns[g.indices[0]].dur,10)
   }
  }
  notes.forEach((e:any,i:number)=>{
   if(paired&&i===split)time=0
   expect(a.events[i].pitch).toBe(e.pitch);expect(a.events[i].visualIndex).toBe(i)
   expect(a.events[i].gain).toBeCloseTo(e.rest ? 0 : paired ? .12 * (i>=split ? 10 ** (3/20) : 1) : .17, 9)
   expect(a.events[i].start).toBeCloseTo(time,9);expect(a.events[i].duration).toBeCloseTo(value(e)/beat,9)
   time+=value(e)/beat
   expect(e.accent).toBeUndefined();expect(e.dynamic).toBeUndefined()
  })
  expect(a.duration).toBeCloseTo(time,9)
  expect(bookAudioTimeline(a).precount).toBeCloseTo((compound?2:n),9)
 }
 expect([...ratios].sort()).toEqual(['2:3','3:2','4:3','5:4','6:4','7:4','8:6','9:8'])
 expect([...meters].sort()).toEqual(['2/4','3/4','4/4','6/8'])
})
it('ends six-bar readings and eight-bar practices with a full C4 measure',()=>{
 const b=load()
 for(const page of [...b.pages.slice(9),...b.practice])for(const d of page.blocks.filter((x:any)=>x.vector)){
  const bars=d.rows.flatMap((r:any)=>r.bars);expect(bars).toHaveLength(b.pages.slice(9).includes(page)?6:8)
  expect(bars.at(-1).every((e:any)=>e.pitch==='C4')).toBe(true)
  expect(new Set(bars.slice(0,3).flat().map((e:any)=>e.pitch)).size).toBeGreaterThan(3)
  expect(d.rows.at(-1).barStyles[String(d.rows.at(-1).bars.length-1)]).toBe('final')
 }
})

it('uses compound duplets and numbered arcs in complete table examples',()=>{
 const b=load()
 expect(b.pages).toHaveLength(12)
 expect(b.pages.some((p:any)=>p.title.startsWith('Equivalencias ·'))).toBe(false)
 expect(b.pages[1].title).toBe('Dosillo')
 for(const page of [...b.pages,...b.practice])for(const d of page.blocks.filter((x:any)=>x.vector)){
  const groups=d.rows.flatMap((r:any)=>r.tupletGroups)

  const svg=b.vectors[d.vector].svg
  expect((svg.match(/data-tuplet-arc=/g)||[])).toHaveLength(groups.length)
  expect(svg).not.toMatch(/>\d+:\d+<\/text>/)
 }
})

it('aligns two complete regular measures above their irregular equivalents',()=>{
 const b=load()
 for(const page of b.pages.slice(1,9))for(const d of page.blocks.filter((x:any)=>x.vector&&!x.restAlternation)){
  expect(d.comparisonLayout).toBe('regular-above-irregular')
  expect(d.rows).toHaveLength(2)
  const [top,bottom]=d.rows
  expect(top.bars).toHaveLength(2);expect(bottom.bars).toHaveLength(2)
  expect(top.meter).toBe(bottom.meter)
  const v=b.vectors[d.vector];let up=0,down=top.bars.flat().length
  for(let j=0;j<2;j++){
   const upper=top.bars[j],lower=bottom.bars[j]
   expect(upper.some((n:any)=>n.tuplet)).toBe(false)
   const tuplets=lower.filter((n:any)=>n.tuplet)
   expect(tuplets.length).toBeGreaterThan(0)
   const [n,m]=tuplets[0].tuplet
   expect(upper.slice(m).map((e:any)=>({...e,pitch:"D5"}))).toEqual(lower.slice(n))
   expect(lower.every((e:any)=>e.pitch==="D5")).toBe(true)
   expect(v.notes[up].x).toBeCloseTo(v.notes[down].x,8)
   for(let k=0;k<lower.length-n;k++)expect(v.notes[up+m+k].x).toBeCloseTo(v.notes[down+n+k].x,8)
   up+=upper.length;down+=lower.length
  }
  expect(v.svg.match(/data-equivalence-column=/g)).toHaveLength(2)
  const split=top.bars.flat().length
  expect(v.audio.events[0].start).toBe(0)
  expect(v.audio.events[split].start).toBe(0)
  expect(v.audio.events[split].frequency/v.audio.events[0].frequency).toBeCloseTo(2 ** (7/12),8)
  expect(v.audio.pulses).toHaveLength((top.meter==='6/8'?2:Number(top.meter[0]))*2)
  let index=split
  let arcIndex=0
  const arcs=[...v.svg.matchAll(/data-tuplet-arc="true" d="([^"]+)"/g)]
  for(const bar of bottom.bars){
   const n=bar[0].tuplet[0],pts=v.notes.slice(index,index+n)
   const coords=arcs[arcIndex++][1].match(/-?\d+(?:\.\d+)?/g)!.map(Number)
   expect(coords[0]).toBeCloseTo(pts[0].x-4,8)
   expect(coords.at(-2)).toBeCloseTo(pts.at(-1).x+4,8)
   index+=bar.length
  }
 }
})

it('orders every group by 4/4, 3/4, 2/4, then 6/8 in both courses',()=>{
 for(const kids of [false,true])for(const page of load(kids).pages.slice(1,9)){
  const meters=page.blocks.filter((b:any)=>b.vector).map((b:any)=>b.rows[0].meter)
  expect([...new Set(meters)]).toEqual(['4/4','3/4','2/4','6/8'])
  expect(page.blocks[0].type).toBe('p')
 }
})

it('alternates regular rhythm cells and tuplets in two eight-bar models per routine',()=>{
 for(const kids of [false,true]){
  const b=load(kids),meters:string[]=[]
  b.practice.forEach((p:any,level:number)=>{
   for(const d of p.blocks.filter((x:any)=>x.vector)){
    meters.push(d.rows[0].meter)
    const bars=d.rows.flatMap((r:any)=>r.bars)
    expect(bars).toHaveLength(8)
    bars.slice(0,7).forEach((bar:any[],i:number)=>expect(bar.some(e=>e.tuplet)).toBe(i%2===1))
    expect(new Set(bars.flat().map((e:any)=>e.pitch)).size).toBeGreaterThan(3)
    if(level>=2)expect(bars.flat().some((e:any)=>e.dur===16)).toBe(true)
   }
  })
  expect(meters).toEqual(['4/4','6/8','3/4','2/4','4/4','6/8','3/4','2/4'])
 }
})

it('includes nonuplets in practice and rebuilds 5.8 without legacy equivalence overlays',()=>{
 for(const kids of [false,true]){
  const prefix=`local-artifacts/${kids?'solfeo-infantil-course/books/local-solfeo-kids':'solfeo-course/book-audit/local-solfeo'}`
  const main=load(kids),b=JSON.parse(readFileSync(`${prefix}-m04-c08.json`,'utf8'))
  expect(main.practice[3].blocks.filter((x:any)=>x.rows).some((d:any)=>d.rows.some((r:any)=>r.tupletGroups.some((g:any)=>g.ratio[0]===9)))).toBe(true)
  expect(b.questions).toHaveLength(10)
  expect(b.questions.every((q:any)=>!/tresillo|dosillo|quintillo|seisillo|septillo/.test(q.question_es))).toBe(true)
  for(const title of ['Octosillo','Novesillo'])expect(b.pages.find((p:any)=>p.title===title).blocks.filter((x:any)=>x.rows).filter((d:any)=>!d.restAlternation).map((d:any)=>d.rows[0].meter)).toEqual(['4/4','3/4','2/4','6/8'])
  for(const page of [...b.pages,...b.practice])for(const d of page.blocks.filter((x:any)=>x.vector)){
   const v=b.vectors[d.vector],cap=Number(d.rows[0].meter[0])*4/Number(d.rows[0].meter[2])
   expect(v.audio.bpm).toBe(60)
   expect(v.svg).not.toMatch(/>\s*=\s*<|<mark|background.*white/)
   for(const r of d.rows)for(const bar of r.bars)expect(bar.reduce((sum:number,e:any)=>sum+value(e),0)).toBeCloseTo(cap,9)
   if(b.practice.includes(page)){
    const bars=d.rows.flatMap((r:any)=>r.bars)
    expect(bars).toHaveLength(8)
    expect(bars.at(-1).every((n:any)=>n.pitch==='C4')).toBe(true)
   }
  }
 }
})

it('adds silent tuplet slots in every meter and replaces exactly one of eight practice bars',()=>{
 for(const kids of [false,true]){
  const b=load(kids)
  for(const page of b.pages.slice(1,9)){
   const models=page.blocks.filter((d:any)=>d.restAlternation)
   expect(models.map((d:any)=>d.rows[0].meter)).toEqual(['4/4','3/4','2/4','6/8'])
   for(const d of models){
    const v=b.vectors[d.vector],notes=d.rows.flatMap((r:any)=>r.bars.flat())
    notes.forEach((n:any,i:number)=>{
     expect(v.notes[i].pitch==='rest').toBe(Boolean(n.rest))
     if(n.rest){expect(n.tuplet).toBeDefined();expect(v.audio.events[i].gain).toBe(0)}
    })
    for(const r of d.rows)for(const beam of r.beams)expect(beam.every((i:number)=>!r.bars.flat()[i].rest)).toBe(true)
   }
  }
  for(const page of b.practice)for(const d of page.blocks.filter((d:any)=>d.vector)){
   const bars=d.rows.flatMap((r:any)=>r.bars)
   expect(bars).toHaveLength(8)
   expect(bars.filter((bar:any[])=>bar.some(e=>e.rest))).toHaveLength(1)
   expect(bars[3].some((e:any)=>e.rest&&e.tuplet)).toBe(true)
  }
 }
})
