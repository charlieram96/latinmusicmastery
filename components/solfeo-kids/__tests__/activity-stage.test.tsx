// @vitest-environment jsdom
import React,{act,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {IllustratedView,activityScene,useActivityStage} from '../activity-stage'
import {staffPitch} from '../../solfeo/dictation-drop'
import {DictationPhrase,type DictationDraft} from '../../solfeo/dictation-phrase'

vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
afterEach(()=>{localStorage.clear()})

function Exercise(){
  const {props,banner}=useActivityStage('piano','Dictado musical')
  const [pitches,setPitches]=useState<string[]>([])
  const [draft,setDraft]=useState<DictationDraft>({})
  return <div {...props}>{banner}
    <DictationPhrase plan={{bars:1,beats:4,key:'C',bpm:100,rhythm:true}} active={null} pitches={pitches}
      edit={p=>{setPitches(p);setDraft({})}} barIndex={0} changeBar={()=>{}} draft={draft} setDraft={setDraft}
      beamed setBeamed={()=>{}} stop={()=>{}}/>
    <output>{pitches.join(' ')}</output>
  </div>
}

it('scopes the scenery and the new writer to land and ocean modules',()=>{
  expect([activityScene(0,false),activityScene(1,false),activityScene(1,true),activityScene(2,false)]).toEqual(['fence','tree','piano','river'])
  const host=document.createElement('div'),root=createRoot(host)
  try {
    for (const moduleNumber of [undefined,1,2,3,4,5,6,7,8,9,10,11,12]){
      act(()=>root.render(<IllustratedView moduleNumber={moduleNumber}><Exercise/></IllustratedView>))
      const enabled=[1,2,3,4,7,11].includes(moduleNumber??0)
      expect(!!host.querySelector('[data-music-scene-switch]')).toBe(enabled)
      expect(!!host.querySelector('[data-drag-notes]')).toBe(enabled)
    }
  }finally{act(()=>root.unmount())}
})

it('uses one distinct marine illustration per activity across both ocean modules',()=>{
  function Activity({scene}:{scene:Parameters<typeof useActivityStage>[0]}){
    const {props,banner}=useActivityStage(scene)
    return <div {...props}>{banner}</div>
  }
  const host=document.createElement('div'),root=createRoot(host)
  try{
    for(const moduleNumber of [3,4]){
      for(const [scene,title] of [
        ['fence','El arrecife de las conchas'],['tree','La ruta de las tortugas'],
        ['piano','El pulpo pianista'],['river','El reto de las ballenas'],['exam','La orquesta del océano']
      ] as const){
        act(()=>root.render(<IllustratedView moduleNumber={moduleNumber}><Activity scene={scene}/></IllustratedView>))
        expect(host.querySelector('[data-music-scene]')?.getAttribute('data-music-scene')).toBe(scene)
        expect(host.querySelector('[data-music-scene-header] strong')?.textContent).toBe(title)
      }
    }
  }finally{act(()=>root.unmount())}
})

it('maps each line, space, ledger and written sharp independently in treble clef',()=>{
  expect(Array.from({length:17},(_,i)=>staffPitch(129-i*7,'C'))).toEqual(
    'A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6'.split(' '))
  expect(staffPitch(94,'G')).toBe('F#4')
  expect(staffPitch(66,'D')).toBe('C#5')
  expect(staffPitch(66,'G')).toBe('C5')
  expect(staffPitch(45,'D')).toBe('F#5')
})

it('keeps the writing on a round trip, with no gray choices in the piano view',()=>{
  const host=document.createElement('div'),root=createRoot(host)
  const click=(selector:string)=>act(()=>host.querySelector<HTMLButtonElement>(selector)!.click())
  const key=(key:string)=>act(()=>{host.querySelector('[data-dictation-measure] [role=button]')!.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))})
  const answer=()=>host.querySelector('output')?.textContent
  try{
    act(()=>root.render(<IllustratedView moduleNumber={1}><Exercise/></IllustratedView>))
    const staff=host.querySelector('[data-dictation-staff]')!
    expect(staff.querySelectorAll('line')).toHaveLength(5)
    expect(staff.querySelector('text')?.getAttribute('y')).toBe(staff.querySelectorAll('line')[3].getAttribute('y1'))
    expect(staff.querySelectorAll('[role=button]')).toHaveLength(1)
    click('button:has([data-rhythm-value=note])')
    key('ArrowUp'); key('Enter')
    expect(answer()).toBe('F4/1')
    click('[data-music-scene-switch]')
    expect(host.querySelector('[data-drag-notes]')).toBeNull()
    expect(answer()).toBe('F4/1')
    click('[data-music-scene-switch]')
    expect(host.querySelector('[data-drag-notes]')).toBeTruthy()
    expect(answer()).toBe('F4/1')
  }finally{act(()=>root.unmount())}
})
