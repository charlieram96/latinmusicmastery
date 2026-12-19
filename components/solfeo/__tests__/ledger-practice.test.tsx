// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({play:vi.fn(),stop:vi.fn()})}))
import {LedgerRoutine} from '../ledger-practice'
import {ledgerSteps,ledgerY,lineTrace,noteTrace,ledgerNoteAt,LEDGER_PRACTICE_NOTES} from '@/lib/solfeo/ledger-practice'
it('maps ledger lines independently for low and high notes, including exterior spaces',()=>{
 expect(ledgerSteps(-2).map(ledgerY)).toEqual([240]) // C4
 for(const [pitch,y,lines] of [['D4',230,[]],['G5',130,[]],['B5',110,[120]]] as const){
  const note=LEDGER_PRACTICE_NOTES.find(n=>n.pitch===pitch)!
  expect(ledgerNoteAt(note.step).pitch).toBe(pitch)
  expect(ledgerY(note.step)).toBe(y)
  expect(ledgerSteps(note.step).map(ledgerY)).toEqual(lines)
 }
 expect(ledgerSteps(-5).map(ledgerY)).toEqual([240,260]) // G3 space
 expect(ledgerSteps(-9).map(ledgerY)).toEqual([240,260,280,300]) // C3 space
 expect(ledgerSteps(10).map(ledgerY)).toEqual([120]) // A5
 expect(LEDGER_PRACTICE_NOTES.every(n=>ledgerSteps(n.step).filter(s=>s<0).length<=2)).toBe(true)
 expect(ledgerNoteAt(0).pitch).toBe('E4')
 expect(ledgerNoteAt(1).pitch).toBe('F4')
 expect(ledgerNoteAt(14).pitch).toBe('E6')
 expect(ledgerSteps(14).map(ledgerY)).toEqual([120,100,80]) // E6
})
it('requires guided pointer drawing, supports touch, and clears every completed line',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true,DOMPoint:class{constructor(public x:number,public y:number){}matrixTransform(){return this}}})
 const host=document.createElement('div'),root=createRoot(host)
 const complete=vi.fn()
 await act(async()=>root.render(<LedgerRoutine routine={0} onComplete={complete}/>))
 const svg=host.querySelector('svg[role="group"]')! as SVGSVGElement
 Object.assign(svg,{getScreenCTM:()=>({inverse:()=>({})}),setPointerCapture:vi.fn()})
 const event=(type:string,x:number,y:number)=>{const e=new MouseEvent(type,{clientX:x,clientY:y,bubbles:true});Object.assign(e,{pointerId:1,pointerType:'touch'});svg.dispatchEvent(e)}
 const next=()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes('Continuar'))!
 const expectIncomplete=async()=>{
  const calls=complete.mock.calls.length
  await act(async()=>next().click())
  expect(complete).toHaveBeenCalledTimes(calls)
  expect(document.body.textContent).toContain('Completa toda la rutina')
  await act(async()=>Array.from(document.body.querySelectorAll('button')).find(b=>b.textContent==='Seguir practicando')!.click())
 }
 await expectIncomplete()
 await act(async()=>{event('pointerdown',314,240);event('pointermove',350,300)})
 expect(host.textContent).toContain('Retoma el punto naranja')
 await expectIncomplete()
 for(const y of [240,260])await act(async()=>{event('pointerdown',314,y);for(const p of lineTrace(y))event('pointermove',p.x,p.y);event('pointerup',386,y)})
 await act(async()=>next().click())
 expect(complete).toHaveBeenCalledOnce()
 expect(svg.querySelectorAll('line[stroke="#f58213"]')).toHaveLength(2)
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Limpiar dibujo')!.click())
 await expectIncomplete()
 expect(svg.querySelectorAll('line[stroke="#f58213"]')).toHaveLength(0)
 await act(async()=>root.render(<LedgerRoutine key="notes" routine={2} onComplete={vi.fn()}/>))
 const noteSvg=host.querySelector('svg[role="group"]')! as SVGSVGElement
 Object.assign(noteSvg,{getScreenCTM:()=>({inverse:()=>({})}),setPointerCapture:vi.fn()})
 const trace=async(points:{x:number;y:number}[])=>act(async()=>{
  for(const [i,p] of points.entries()){
   const e=new MouseEvent(i===0?'pointerdown':'pointermove',{clientX:p.x,clientY:p.y,bubbles:true})
   Object.assign(e,{pointerId:2,pointerType:'touch'});noteSvg.dispatchEvent(e)
  }
 })
 await trace(lineTrace(240))
 expect(host.textContent).toContain('Traza la redonda de Do4')
 expect(noteSvg.querySelector('ellipse')).toBeNull()
 await trace(noteTrace(240))
 expect(noteSvg.querySelector('ellipse')?.getAttribute('cy')).toBe('240')
 const nextNote=Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes('Siguiente nota'))!
 expect(nextNote.disabled).toBe(false)
 await act(async()=>nextNote.click())
 expect(host.textContent).toContain('Escribe La3')
 expect(noteSvg.querySelectorAll('line[stroke="#f58213"]')).toHaveLength(0)
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Escritura libre')!.click())
 // Touch a space inside the staff; no ledger line should be required.
 await act(async()=>{const e=new MouseEvent('pointerdown',{clientX:450,clientY:210,bubbles:true});Object.assign(e,{pointerId:2,pointerType:'touch'});noteSvg.dispatchEvent(e)})
 expect(host.textContent).toContain('Escribe Fa4')
 expect(host.textContent).toContain('Traza la redonda de Fa4')
 expect(noteSvg.querySelectorAll('line[stroke="#f58213"]')).toHaveLength(0)
 await trace(noteTrace(210,450))
 expect(noteSvg.querySelector('ellipse')?.getAttribute('cx')).toBe('450')
 expect(noteSvg.querySelector('ellipse')?.getAttribute('cy')).toBe('210')
 await act(async()=>root.unmount())
})
