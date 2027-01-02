// @vitest-environment jsdom
import React,{act,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import {staffPitch} from '../dictation-drop'
import {DictationPhrase,type DictationDraft} from '../dictation-phrase'

vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
afterEach(()=>{localStorage.clear()})

function Exercise(){
  const [pitches,setPitches]=useState<string[]>([])
  const [draft,setDraft]=useState<DictationDraft>({})
  return <div>
    <DictationPhrase plan={{bars:1,beats:4,key:'C',bpm:100,rhythm:true}} active={null} pitches={pitches}
      edit={p=>{setPitches(p);setDraft({})}} barIndex={0} changeBar={()=>{}} draft={draft} setDraft={setDraft}
      beamed setBeamed={()=>{}} stop={()=>{}}/>
    <output>{pitches.join(' ')}</output>
  </div>
}

it('maps each line, space, ledger and written sharp independently in treble clef',()=>{
  expect(Array.from({length:17},(_,i)=>staffPitch(129-i*7,'C'))).toEqual(
    'A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6'.split(' '))
  expect(staffPitch(94,'G')).toBe('F#4')
  expect(staffPitch(66,'D')).toBe('C#5')
  expect(staffPitch(66,'G')).toBe('C5')
  expect(staffPitch(45,'D')).toBe('F#5')
})

it('places the clef on G4, hides gray hints and accepts a pitch from the keyboard',()=>{
  const host=document.createElement('div'),root=createRoot(host)
  const click=(selector:string)=>act(()=>host.querySelector<HTMLButtonElement>(selector)!.click())
  const key=(key:string)=>act(()=>{host.querySelector('[data-dictation-measure] [role=button]')!.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))})
  const answer=()=>host.querySelector('output')?.textContent
  try{
    act(()=>root.render(<IllustratedReader.Provider value="orchard"><Exercise/></IllustratedReader.Provider>))
    const staff=host.querySelector('[data-dictation-staff]')!
    expect(staff.querySelectorAll('line')).toHaveLength(5)
    expect(staff.querySelector('text')?.getAttribute('y')).toBe(staff.querySelectorAll('line')[3].getAttribute('y1'))
    expect(staff.querySelectorAll('[role=button]')).toHaveLength(1)
    click('button:has([data-rhythm-value=note])')
    key('ArrowUp'); key('Enter')
    expect(answer()).toBe('F4/1')
  }finally{act(()=>root.unmount())}
})

it.each(['orchard','valley','reef','depths','core','crystals','grove','sky','planets','galaxy','home',undefined])('enables notes and rests for the illustrated reader %s',reader=>{
  const host=document.createElement('div'),root=createRoot(host)
  try{
    act(()=>root.render(<IllustratedReader.Provider value={reader}><Exercise/></IllustratedReader.Provider>))
    expect(!!host.querySelector('[data-drag-notes]')).toBe(!!reader)
    if(!reader)return
    const rest=host.querySelector<HTMLButtonElement>('[data-pieces=rests] button')!
    expect(rest.disabled).toBe(false)
    act(()=>rest.click())
    act(()=>{host.querySelector('[data-dictation-measure] [role=button]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))})
    expect(host.querySelector('output')?.textContent).toBe('R/1')
    expect(host.querySelector('[data-dictation-measure]')?.getAttribute('data-entries')).toBe('1')
  }finally{act(()=>root.unmount())}
})

// Browsers can return an SVGMatrix without DOMMatrix.is2D from getScreenCTM.
// Simulate the scaled, scrolled score rather than bypassing pointer handlers.
it('drags a note and a rest into a scaled staff and cancels a drop outside it',()=>{
  const host=document.createElement('div'),root=createRoot(host)
  const previous=Object.getOwnPropertyDescriptor(document,'elementsFromPoint')
  try{
    act(()=>root.render(<IllustratedReader.Provider value="depths"><Exercise/></IllustratedReader.Provider>))
    const svg=host.querySelector<SVGSVGElement>('[data-dictation-staff]')!
    const bar=host.querySelector<SVGGElement>('[data-dictation-measure]')!
    const drag=(kind:'notes'|'rests',y:number)=>{
      const source=host.querySelectorAll<HTMLButtonElement>('[data-pieces='+kind+'] button')[2]
      source.setPointerCapture=()=>{}
      const move=(type:string,x:number,y:number)=>act(()=>{
        const event=new MouseEvent(type,{bubbles:true,clientX:x,clientY:y,button:0})
        Object.assign(event,{pointerId:1,isPrimary:true})
        source.dispatchEvent(event)
      })
      move('pointerdown',5,400)
      move('pointermove',150,y)
      expect(!!host.querySelector('[data-drop-preview]')).toBe(y>100)
      move('pointerup',150,y)
      expect(host.querySelector('[data-drop-preview]')).toBeNull()
    }
    Object.defineProperty(document,'elementsFromPoint',{configurable:true,value:(_x:number,y:number)=>y>100?[bar,svg]:[]})
    Object.assign(bar,{getScreenCTM:()=>({a:2,b:0,c:0,d:2,inverse:()=>({a:.5,d:.5,e:-50,f:-50})})})
    Object.assign(svg,{createSVGPoint:()=>({x:0,y:0,matrixTransform(m:DOMMatrix){
      return {x:this.x*m.a+m.e,y:this.y*m.d+m.f}
    }})})
    drag('notes',60)
    expect(host.querySelector('output')?.textContent).toBe('')
    drag('notes',274)
    expect(host.querySelector('output')?.textContent).toBe('G4/4')
    drag('rests',190)
    expect(host.querySelector('output')?.textContent).toBe('R/4 G4/4')
  }finally{
    act(()=>root.unmount())
    if(previous)Object.defineProperty(document,'elementsFromPoint',previous)
    else Reflect.deleteProperty(document,'elementsFromPoint')
  }
})
