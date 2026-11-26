import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {expect,it} from 'vitest'
import {cascaraAccentBars,ritmoTeachingCues,ritmoGuideFrame,ritmoGuideTimeline,ritmoGuideClickGrid,ritmoGuidePosition} from '../ritmo-teaching-guides'
import {RitmoTeachingGuide} from '@/components/playsense-studio/shared/ritmo-teaching-guide'
const src='/local-course-assets/codex-ritmo/codex-ritmo-audio-corrected.mp4'
it('uses four opening measures and the same sixteen audible beats for their numbers',()=>{
 const bars=ritmoGuideTimeline.filter(m=>m.mode==='pulse')
 expect(bars).toHaveLength(4)
 const grid=ritmoGuideClickGrid(src,[])
 expect(grid).toHaveLength(16)
 grid.forEach((t,i)=>expect(Math.floor(ritmoGuideFrame(t)!.slot/2)).toBe(i%4))
 expect(ritmoGuideFrame(bars[3].end)).toBe(null)
})
it('changes bar and active subdivision on seeking in either direction',()=>{
 for(const [time,bar] of [[141,0],[144,1],[141,0],[178,0],[180,1],[358,0],[360,1],[375,0],[376,1]])expect(ritmoGuideFrame(time)?.bar).toBe(bar)
 const m=ritmoGuideTimeline.find(m=>m.section===3)!
 for(let i=0;i<8;i++)expect(ritmoGuideFrame(m.slots[i]+.01)?.slot).toBe(i)
})
it('removes grids and clicks during the authored silent counting measures',()=>{
 for(const t of [231.5,232,240.9,248,252.5,257]){
  expect(ritmoGuideFrame(t)?.silent).toBe(true)
  expect(ritmoTeachingCues.some(c=>t>=c.start&&t<c.end)).toBe(false)
  expect(ritmoGuideClickGrid(src,[t])).not.toContain(t)
 }
 expect(ritmoGuideClickGrid('/another-video.mp4',[231.5])).toEqual([231.5])
})
it('retains the MXL accent positions in both measures and the son clave legend',()=>{
 expect(cascaraAccentBars.map(bar=>bar.flatMap((n,i)=>n.accent?[i]:[]))).toEqual([[0,2,5],[0,3,5]])
 for(const cue of ritmoTeachingCues.filter(c=>c.guide?.mode==='accents')){
  const html=renderToStaticMarkup(<RitmoTeachingGuide cue={cue} time={cue.start} lang="es"/>);
  expect(html).toContain('4/4');expect(html).toContain('Clave de son · 2–3')
 }
})

it('caps each scored demonstration at four played bars without counting silent bars',()=>{
 for(const section of new Set(ritmoGuideTimeline.map(m=>m.section))){
  const played=ritmoGuideTimeline.filter(m=>m.section===section&&!m.silent&&m.start!==337.56)
  expect(played.filter(m=>m.visible)).toHaveLength(Math.min(4,played.length))
  expect(played.slice(4).every(m=>!m.visible)).toBe(true)
 }
 const bars=ritmoGuideTimeline.filter(m=>m.section===6)
 expect(bars.slice(0,4).map(m=>m.bar)).toEqual([0,1,0,1])
 expect(ritmoTeachingCues.some(c=>274>=c.start&&274<c.end)).toBe(false)
})
it('keeps the 4:24 close-up clear and uses upper left after the 4:34 camera cut',()=>{
 expect(ritmoGuideFrame(265)).toMatchObject({x:830,y:410,visible:true})
 expect(ritmoGuidePosition(6,274,24,100)).toEqual({x:24,y:100})
 expect(ritmoGuideFrame(274)?.visible).toBe(false)
})
