import {describe,it,expect} from 'vitest'
import {MANUAL_STAFF_WIDTH,MANUAL_STAFF_MARGIN,MANUAL_STEM_OFFSET} from '../staff-display'
import {fitTieStaff,symbolModel,traceGroups} from '../symbol-tracing'
import {repeatRoutes,repeatRouteAudio} from '../repeat-routes'
import {ornamentSample} from '../ornament-samples'
import {lessonNote} from '../notes'
import {courseQuestions} from '../course-assessment'
import fs from 'node:fs'
describe('continuous symbol writing',()=>{
 it('uses lesson 2.6 geometry for every tracing group and meter for measured passages',()=>{
  for(const id of new Set(Object.values(traceGroups).flat())){
   const model=symbolModel(id)
   expect(model.width,id).toBe(MANUAL_STAFF_WIDTH)
   if(model.signature)expect(model.meter,id).toBeUndefined()
   else expect(model.meter,id).toMatch(/^[234]\/4$/)
   for(const note of model.notes){
    expect(note.x,id).toBeGreaterThan(MANUAL_STAFF_MARGIN+90)
    expect(note.x,id).toBeLessThan(model.width-MANUAL_STAFF_MARGIN-12)
    expect((140-note.y)%6===0,id).toBe(true)
   }
   for(const stroke of model.strokes)expect(stroke.points.every(({x,y})=>x>=0&&x<=model.width&&y>=0&&y<=224),id).toBe(true)
  }
 })
 it('fills every bar in 5.2 with two tied C4 halves in total',()=>{
  for(const id of traceGroups.ties){
   const source=symbolModel(id)
   for(const width of [260,332,675,MANUAL_STAFF_WIDTH]){
   const model=fitTieStaff(source,width)
   expect(model.width).toBe(width)
   expect(model.notes[0].x).toBeGreaterThan(MANUAL_STAFF_MARGIN+90)
   expect(model.notes[1].x).toBeLessThan(width-MANUAL_STAFF_MARGIN-14)
   expect(model.strokes[0].points).toHaveLength(source.strokes[0].points.length)
   const edges=[0,...model.bars,model.width]
   expect(model.notes).toHaveLength(2)
   expect(model.notes.every(note=>note.open&&note.y===140)).toBe(true)
   for(let i=1;i<edges.length;i++){
    const halves=model.notes.filter(note=>note.x>edges[i-1]&&note.x<edges[i])
    expect(halves.length*2).toBe(Number(model.meter![0]))
   }
   const arc=model.strokes[0].points
   expect([arc[0].x,arc.at(-1)!.x]).toEqual(model.notes.map(n=>n.x))
   expect(arc.every(point=>point.y>146)).toBe(true)
   }
  }
 })
 it('keeps three complete 3/4 bars and the same pitches for both spellings of each 5.1 rhythm',()=>{
  for(const level of [1,2]){
   const separate=symbolModel('flag'+level),joined=symbolModel('beam'+level)
   expect(joined.notes).toEqual(separate.notes)
   expect(joined.bars).toEqual(separate.bars)
   for(const model of [separate,joined]){
    expect(model.meter).toBe('3/4')
    expect(model.bars).toHaveLength(2)
    expect(model.width).toBe(MANUAL_STAFF_WIDTH)
    const edges=[MANUAL_STAFF_MARGIN+90,...model.bars,MANUAL_STAFF_WIDTH-MANUAL_STAFF_MARGIN-6]
    const guides=model.strokes.map(s=>[s.points[0],s.points.at(-1)!])
    for(const [from,to] of guides){
     expect(model.notes.some(n=>n.x+MANUAL_STEM_OFFSET===from.x&&n.stemTop===from.y)||model.notes.some(n=>n.x+MANUAL_STEM_OFFSET===from.x&&n.stemTop===from.y-7)).toBe(true)
     expect(edges.some(x=>x>=from.x&&x<=to.x)).toBe(false)
     if(model===joined)expect(model.notes.some(n=>n.x+MANUAL_STEM_OFFSET===to.x)).toBe(true)
    }
    for(let i=0;i<3;i++){
     const notes=model.notes.filter(n=>n.x>edges[i]&&n.x<edges[i+1])
     // Read the duration from each head and the number of flags or beams touching its stem.
     const beats=notes.map(n=>{
      const count=guides.filter(([a,b])=>a.x<=n.x+MANUAL_STEM_OFFSET&&b.x>=n.x+MANUAL_STEM_OFFSET).length
      return n.open?2:1/(2**count)
     })
     expect(beats).toEqual(i===2?[1,2]:level===1?[.5,.5,2]:[.25,.25,.25,.25,2])
     expect(beats.reduce((a,b)=>a+b,0)).toBe(3)
    }
   }
  }
 })
 it('keeps every centre-line stroke inside the common board and samples without jumps',()=>{
  for(const id of new Set(Object.values(traceGroups).flat())){
   const model=symbolModel(id);expect(model.strokes.length,id).toBeGreaterThan(0)
   for(const stroke of model.strokes){expect(stroke.points.length,id).toBeGreaterThan(1);for(let i=0;i<stroke.points.length;i++){const p=stroke.points[i];expect(p.x,id).toBeGreaterThanOrEqual(0);expect(p.x,id).toBeLessThanOrEqual(model.width??400);expect(p.y,id).toBeGreaterThanOrEqual(0);expect(p.y,id).toBeLessThanOrEqual(240);if(i)expect(Math.hypot(p.x-stroke.points[i-1].x,p.y-stroke.points[i-1].y),id).toBeLessThanOrEqual(1.001)}}
  }
 })
 it('includes both accidental orders and all new ornament directions',()=>{
  expect(symbolModel('sharp-order').strokes).toHaveLength(28)
  expect(symbolModel('flat-order').strokes).toHaveLength(14)
  expect(traceGroups['7.6']).toEqual(expect.arrayContaining(['ottava-up','ottava-down','gliss-up','gliss-down']))
 })
 it('retains existing routines, adds one complete routine per expression class, and limits drawing quizzes to ornaments',()=>{
  for(const folder of ['solfeo-course/book-audit/local-solfeo-','solfeo-infantil-course/books/local-solfeo-kids-']){
   for(let i=1;i<=6;i++){const b=JSON.parse(fs.readFileSync(`local-artifacts/${folder}m08-c0${i}.json`,'utf8'));expect(b.practice.filter((p:any)=>p.blocks.some((x:any)=>x.type==='symbol-trace'))).toHaveLength(1);expect(b.practice.length).toBe(9)}
   const b=JSON.parse(fs.readFileSync(`local-artifacts/${folder}m08-c06.json`,'utf8'));expect(b.pages[1].blocks.filter((x:any)=>x.type==='diagram')).toHaveLength(6)
   for(const p of b.practice.slice(0,8))for(const x of p.blocks.filter((x:any)=>x.type==='diagram')){expect(x.rows).toHaveLength(1);expect(x.rows[0].bars).toHaveLength(4);const key=x.rows[0].key;expect(x.rows[0].bars.at(-1).at(-1).pitch).toBe(({0:'C4',1:'G4','-1':'F4',2:'D4'} as any)[key])}
   const qs=courseQuestions(b,'es').filter(q=>(q.options as any).presentation==='symbol-trace');expect(qs).toHaveLength(10);expect(qs.every(q=>q.correct_answer?.startsWith('traced:'))).toBe(true)
   for(const id of ['m03-c02','m04-c02','m04-c12']){const b=JSON.parse(fs.readFileSync(`local-artifacts/${folder}${id}.json`,'utf8'));expect((b.questions??[]).some((q:any)=>q.traceSymbol)).toBe(false);if(id==='m04-c12')expect(b.noQuiz).toBeFalsy()}
  }
 })
})
describe('audible notation',()=>{
 it('octave examples use exact named pitches; glissandi reach the intended octave',()=>{
  expect(ornamentSample(7).score.events[0].frequency).toBe(lessonNote('C5').frequency)
  expect(ornamentSample(8).score.events[0].frequency).toBe(lessonNote('C4').frequency)
  expect(ornamentSample(9).score.events[0].endFrequency).toBe(lessonNote('C5').frequency)
  expect(ornamentSample(10).score.events[0].endFrequency).toBe(lessonNote('C4').frequency)
 })
 it('route clocks match every visit and tacet silences only the first pass',()=>{
  for(const kind of Object.keys(repeatRoutes) as (keyof typeof repeatRoutes)[]){const audio=repeatRouteAudio(kind);expect(audio.pulses).toHaveLength(repeatRoutes[kind].order.length*4);for(const e of audio.events){expect(e.start+e.duration).toBeLessThanOrEqual(audio.duration);expect(e.frequency).toBe(lessonNote(e.pitch).frequency)}}
  const tacet=repeatRouteAudio('tacet');expect(tacet.events[0].start).toBe(12.8);expect(tacet.pulses![0].start).toBe(0)
 })
})
