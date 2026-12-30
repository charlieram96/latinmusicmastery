// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {lessonNote} from '@/lib/solfeo/notes'
import {AppliedClefs,MiddleCPositions} from '../applied-clefs'
const audio=vi.hoisted(()=>({play:vi.fn(),stop:vi.fn(),active:null as number|null,playing:false}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>audio}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s})}))
it('compares middle C on five lines with equally sized clefs and aligned guides',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 try{
  await act(async()=>root.render(<MiddleCPositions settings={{}}/>))
  const clefs=host.querySelectorAll('svg[data-standard-staff] text[font-family="AppliedBravura"]')
  expect(clefs).toHaveLength(5)
  for(const [i,clef] of Array.from(clefs).entries()){
   const y=110-12*i
   expect(clef.textContent).toBe('\uE05C')
   expect(clef.getAttribute('font-size')).toBe('48')
   expect(Number(clef.getAttribute('y'))).toBe(y)
   if(i>0){
    const previousTarget=clefs[i-1].parentElement!.querySelector('[role="button"] rect')!
    expect(Number(previousTarget.getAttribute('x'))+Number(previousTarget.getAttribute('width'))).toBeLessThan(Number(clef.getAttribute('x')))
   }
   const group=clef.parentElement!
   expect(group.querySelector('path[transform^="translate("]')?.getAttribute('transform'))
    .toContain(`translate(${Number(clef.getAttribute('x'))+8} ${y})`)
   await act(async()=>{group.querySelector('[role="button"]')!.dispatchEvent(new MouseEvent('click',{bubbles:true}))})
   expect(audio.play.mock.lastCall![0][0].frequency).toBe(lessonNote('C4').frequency)
  }
 }finally{await act(async()=>root.unmount())}
})

it('preserves eight complete bars, independent releases, clef changes and playable black keys',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 async function listen(kind:string){
  await act(async()=>root.render(<AppliedClefs key={kind} kind={kind} settings={{}}/>))
  expect(host.querySelectorAll('svg[role="group"][aria-label^="Compases"]')).toHaveLength(2)
  await act(async()=>host.querySelector<HTMLButtonElement>('[data-listen-example]')!.click())
  return audio.play.mock.lastCall![0] as {beats:number;tones:{frequency:number;beats:number}[]}[]
 }
 const motion=await listen('motion')
 expect(motion[0].tones.map(n=>n.beats)).toEqual([2,4]);expect(motion[1].tones).toHaveLength(1)
 const change=await listen('change')
 expect(change[2].tones[0].frequency).toBe(lessonNote('A3').frequency)
 const staffNote=host.querySelector('[aria-label="Tocar La3, compás 3"]')!
 await act(async()=>staffNote.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 expect(host.querySelector('details')?.open).toBe(true)
 expect(audio.play.mock.lastCall![0][0].frequency).toBe(lessonNote('A3').frequency)
 const halves=await listen('change-midbar')
 expect(halves).toHaveLength(16)
 expect(halves.every(event=>event.beats===2)).toBe(true)
 for(const [index,pitch] of [[2,'C4'],[10,'E4']] as const){
  expect(halves.slice(index,index+2).map(event=>event.tones[0].frequency)).toEqual(Array(2).fill(lessonNote(pitch).frequency))
 }
 expect(Array.from(host.querySelectorAll('text[font-size="36"]'),symbol=>symbol.textContent)).toEqual(['\uE05C','\uE050'])
 const dance=await listen('dance')
 expect(dance).toHaveLength(48);expect(dance.reduce((n,e)=>n+e.beats,0)).toBeCloseTo(16)
 expect(dance[0].tones.map(n=>n.beats)).toEqual([1/3,2/3])
 expect(dance[30].tones).toHaveLength(1)
 await act(async()=>host.querySelector('[aria-label="Do#3"]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
 expect(audio.play.mock.lastCall![0][0].frequency).toBe(lessonNote('C#3').frequency)
 await act(async()=>root.unmount())
})

it('highlights the sounding note names and matching piano keys together',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 for(const [kind,pitch] of [['C1','Do4'],['C2','Do4'],['C3','Do4'],['C4','Do4'],['C5','Do4'],['F3','Fa3'],['F4','Fa3']]){
  audio.active=0
  await act(async()=>root.render(<AppliedClefs key={kind} kind={kind} settings={{}}/>))
  const staff=host.querySelector('svg[aria-label="Compases 1–4"]')!
  const soundingNames=()=>Array.from(staff.querySelectorAll('text[font-weight="700"]')).map(t=>t.textContent)
  expect(soundingNames()).toEqual([pitch])
  const pianoKey=host.querySelector(`g[aria-label="${pitch}"]`)!
  const referenceNames=()=>Array.from(host.querySelectorAll('details svg text'),label=>label.textContent)
  expect(referenceNames()).toEqual(['Do3','Do4'])
  expect(pianoKey.querySelector('rect')?.getAttribute('fill')).toBe('#f69428')
  audio.active=null
  await act(async()=>root.render(<AppliedClefs key={kind} kind={kind} settings={{}}/>))
  expect(soundingNames()).toEqual([])
  expect(referenceNames()).toEqual(['Do3','Do4'])
  expect(staff.querySelector('text[fill="currentColor"]')).toBeNull()
 }
 await act(async()=>root.unmount())
})
