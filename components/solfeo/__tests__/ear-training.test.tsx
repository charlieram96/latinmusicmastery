// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {earPractices} from '../ear-training'
import {EarKeyboard,noteY} from '../ear-model'
import {tracker,duePitches,remember,workshops,load} from '../ear-progress'
import {earQuestions} from '@/lib/solfeo/ear-training'

Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/class-viewer/lesson-viewer/quiz-runner',()=>({QuizRunner:()=>null}))
vi.mock('@/components/solfeo-kids/first-garden',()=>({GardenFrame:()=>null}))
it('imports the real course renderers without accessing an undefined routines array',()=>{
  expect(earPractices.map(a=>a.length)).toEqual([...Array(31).fill(3),0])
  expect(earPractices.flat().every(r=>typeof r==='function')).toBe(true)
})
it('preserves written spellings on the treble staff and plays all chromatic keys',()=>{
  expect(['C4','C#4','Db4','E4','G4','B4','C5','F5','A5'].map(noteY)).toEqual([120,120,112,104,88,72,64,40,24])
  const host=document.createElement('div'),root=createRoot(host)
  const hit=vi.fn()
  try{
    act(()=>root.render(<EarKeyboard pitches={['Db4']} onKey={hit} compact/>))
    const buttons=host.querySelectorAll('button')
    expect(buttons).toHaveLength(13)
    act(()=>buttons.forEach(button=>button.click()))
    expect(hit.mock.calls.flat()).toEqual(['C4','Db4','D4','D#4','E4','F4','F#4','G4','G#4','A4','A#4','B4','C5'])
    act(()=>root.render(<EarKeyboard pitches={[]} onKey={hit} compact flats/>))
    act(()=>host.querySelectorAll('button')[6].click())
    expect(hit).toHaveBeenLastCalledWith('Gb4')
  }finally{act(()=>root.unmount())}
})
it('prioritizes missed notes and counts the first answer only',()=>{
  const q=earQuestions('test',3,true)[2],stats=tracker(3)
  stats.play(q.id,'grand')
  stats.grade(q,'C',0)
  stats.grade(q,'D',1)
  expect(duePitches(['C4','D4'])).toEqual(['D4','C4'])
  expect(JSON.parse(localStorage.getItem('lmm:ear:student:v1')!)).toHaveLength(1)
})

it('separates practice visits, reference use and first graded attempts by role',()=>{
  localStorage.clear()
  const q=earQuestions('test',3,true)[0],stats=tracker(3)
  stats.assist(q.id)
  stats.play(q.id,'grand')
  stats.play(q.id,'grand')
  stats.grade(q,'C',1)
  stats.grade(q,'D',0)
  remember(3,2,'name')
  remember(3,2,'name')
  expect(load()).toMatchObject([{plays:2,assisted:true,ok:true}])
  expect(workshops()).toMatchObject([{visits:2,lesson:3}])
  const previous=location.href
  try{
    history.replaceState(null,'','/admin/courses/solfeo-aplicado')
    expect(load()).toEqual([])
    expect(workshops()).toEqual([])
  }finally{history.replaceState(null,'',previous);localStorage.clear()}
})
