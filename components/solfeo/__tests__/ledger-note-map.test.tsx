// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es',t:(s:string)=>s})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'kids'}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s,svg:(s:string)=>s})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({active:null,playing:false,play:vi.fn(),stop:vi.fn()})}))
const playSection=vi.fn()
vi.mock('../use-book-audio',()=>({useBookAudio:()=>({active:[],continuations:[],playing:false,stop:vi.fn(),tempoFor:(bpm:number)=>bpm,play:playSection})}))
import {ManualBookPage} from '../manual-book-page'
it('shows the octave on pointer exploration and highlights only the required ledger lines',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<ManualBookPage page={{title:'Líneas adicionales y registros',blocks:[{type:'diagram',vector:'b66cddc8198c7b01'}]}} settings={{bpm:100}}/>))
 const groups=host.querySelectorAll('section[aria-label^="Ejemplo "]')
 expect(groups).toHaveLength(2)
 expect(host.textContent).not.toContain('Tempo del ejemplo')
 const toggles=Array.from(groups,group=>Array.from(group.querySelectorAll('label')).find(l=>l.textContent==='Activar metrónomo')!.querySelector('input')!)
 expect(toggles.map(t=>t.checked)).toEqual([true,true])
 act(()=>toggles[0].click())
 expect(toggles.map(t=>t.checked)).toEqual([false,false])
 act(()=>toggles[1].click())
 expect(toggles.map(t=>t.checked)).toEqual([true,true])
 for(const [i,section] of Array.from(groups).entries()){
  const staff=section.querySelector('[data-standard-staff]')!
  const play=section.querySelector<HTMLButtonElement>('[data-listen-example]')!
  expect(staff.compareDocumentPosition(play)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(staff.querySelectorAll('[role="button"]')).toHaveLength(5)
  await act(async()=>play.click())
  expect(playSection.mock.lastCall![0].events.map((e:{pitch:string})=>e.pitch)).toEqual(
    i===0?['A3','B3','C4','D4','E4']:['F5','G5','A5','B5','C6'])
 }
 const note=(name:string)=>host.querySelector(`[aria-label="Escuchar ${name}"]`)!
 for(const [name,ys] of [['La3',[77.6,70.8]],['Do4',[70.8]],['Re4',[]],['La5',[119]],['Do6',[119,112]]] as const){
  await act(async()=>note(name).dispatchEvent(new MouseEvent('pointerover',{bubbles:true})))
  expect(Array.from(host.querySelectorAll('[role="status"]')).map(el=>el.textContent).join(' ')).toContain(name)
  const expected:Record<string,string>={La3:'Segunda línea adicional inferior',Do4:'Primera línea adicional inferior',Re4:'Primer espacio inferior · sin línea adicional',La5:'Primera línea adicional superior',Do6:'Segunda línea adicional superior'}
  expect(host.textContent).toContain(expected[name])
  expect(Array.from(note(name).querySelectorAll('[data-ledger-highlight]')).map(l=>Number(l.getAttribute('y1')))).toEqual(ys)
  await act(async()=>note(name).dispatchEvent(new MouseEvent('pointerout',{bubbles:true})))
  expect(host.querySelectorAll('[data-ledger-highlight]')).toHaveLength(0)
 }
 expect(host.querySelector('[data-kids-ledgers=true]')).not.toBeNull()
 await act(async()=>root.unmount())
})
