// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({play:vi.fn(),stop:vi.fn()})}))
import {PracticeSkipContext} from '../practice-completion-button'
import {clefPractices} from '../clef-practice'
it('requires each named note in order and clears the whole routine',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 Object.assign(SVGElement.prototype,{getTotalLength:()=>100,getPointAtLength:(x:number)=>({x,y:0})})
 const host=document.createElement('div'),root=createRoot(host),Practice=clefPractices[2],complete=vi.fn()
 await act(async()=>root.render(<Practice onComplete={complete}/>))
 const press=async(name:string)=>{const el=host.querySelector(`[aria-label="${name}"]`)!;await act(async()=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})))}
 await press('Sol4');expect(host.textContent).toContain('0 / 17')
 for(const note of ['Mi4','Sol4','Si4','Re5','Fa5','Fa4','La4','Do5','Mi5','Do4','Re4','Mi4','Fa4','Sol4','La4','Si4','Do5'])await press(note)
 expect(host.textContent).toContain('Rutina completada')
 const next=[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('Continuar'))!
 expect(next.disabled).toBe(false)
 await act(async()=>next.click());expect(complete).toHaveBeenCalledOnce()
 await act(async()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Limpiar y repetir')!.click())
 expect(host.textContent).toContain('0 / 17');await act(async()=>next.click())
 expect(complete).toHaveBeenCalledOnce()
 expect(document.body.textContent).toContain('Completa toda la rutina')
 await act(async()=>root.unmount())
})
it('requires tracing before dots and resets trace and dots together',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 Object.assign(SVGElement.prototype,{getTotalLength:()=>100,getPointAtLength:(x:number)=>({x,y:0})})
 const host=document.createElement('div'),root=createRoot(host),Practice=clefPractices[0]
 await act(async()=>root.render(<Practice onComplete={()=>{}}/>))
 expect(host.querySelector('[aria-label="Colocar punto 1"]')).toBeNull()
 for(let i=0;i<5;i++)await act(async()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Avanzar trazo con teclado')!.click())
 for(const i of [2,1,2])await act(async()=>host.querySelector(`[aria-label="Colocar punto ${i}"]`)!.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 expect(host.textContent).toContain('Trazo completado')
 await act(async()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Limpiar y repetir')!.click())
 expect(host.querySelector('[aria-label="Colocar punto 1"]')).toBeNull();expect(host.textContent).toContain('0%')
 await act(async()=>root.unmount())
})
it('pauses a mouse or touch stroke outside the corridor and resumes at its endpoint',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true,DOMPoint:class{constructor(public x:number,public y:number){}matrixTransform(){return this}}})
 Object.assign(SVGElement.prototype,{getTotalLength:()=>100,getPointAtLength:(x:number)=>({x,y:0}),getScreenCTM:()=>({inverse:()=>({})}),setPointerCapture:()=>{}})
 const host=document.createElement('div'),root=createRoot(host),Practice=clefPractices[0]
 await act(async()=>root.render(<Practice onComplete={()=>{}}/>))
 const svg=host.querySelector('svg[role="group"]')!
 const pointer=async(type:string,x:number,y:number,pointerType='mouse')=>act(async()=>{const event=new Event(type,{bubbles:true});Object.assign(event,{clientX:x,clientY:y,pointerId:1,pointerType});svg.dispatchEvent(event)})
 await pointer('pointerdown',0,0);await pointer('pointermove',15,0)
 expect(host.textContent).toContain('15%')
 await pointer('pointermove',90,50);expect(host.textContent).toContain('Vuelve al punto naranja')
 await pointer('pointermove',30,0);expect(host.textContent).not.toContain('30%')
 await pointer('pointerdown',15,0,'touch');await pointer('pointermove',30,0,'touch')
 expect(host.textContent).toContain('30%')
 await pointer('pointercancel',30,0);await pointer('pointermove',40,0)
 expect(host.textContent).toContain('30%')
 await act(async()=>root.unmount())
})

it('skips only the visible staff group, with no credit for skipped notes, and resets cleanly',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 Object.assign(SVGElement.prototype,{getTotalLength:()=>100,getPointAtLength:(x:number)=>({x,y:0})})
 const host=document.createElement('div'),root=createRoot(host),Practice=clefPractices[2]
 document.body.append(host)
 const complete=vi.fn(),navigate=vi.fn()
 const click=async(label:string)=>{await act(async()=>{
  const button=[...document.querySelectorAll('button')].find(b=>b.textContent===label)
  if(button)button.click()
  else host.querySelector('[aria-label="'+label+'"]')!.dispatchEvent(new MouseEvent('click',{bubbles:true}))
 })}
 const skip=async()=>{await click('Continuar →');await click('Pasar por alto')}
 const notes=()=>[...host.querySelectorAll('svg [role=button]')].map(el=>el.getAttribute('aria-label'))
 const lines=['Mi4','Sol4','Si4','Re5','Fa5'],spaces=['Fa4','La4','Do5','Mi5'],scale=['Do4','Re4','Mi4','Fa4','Sol4','La4','Si4','Do5']
 try{
  await act(async()=>root.render(<PracticeSkipContext.Provider value={navigate}><Practice onComplete={complete}/></PracticeSkipContext.Provider>))
  expect(notes()).toEqual(lines)
  await skip()
  expect(notes()).toEqual(spaces)
  await skip()
  expect(notes()).toEqual(scale)
  expect(navigate).not.toHaveBeenCalled()
  await skip()
  expect(navigate).toHaveBeenCalledOnce()
  expect(complete).not.toHaveBeenCalled()
  await click('Limpiar y repetir')
  await click('Mi4')
  await click('Continuar →')
  await click('Seguir practicando')
  expect(notes()).toEqual(lines)
  expect(host.textContent).toContain('1 / 17')
  await skip()
  expect(notes()).toEqual(spaces)
  for(const pitch of spaces)await click(pitch)
  expect(notes()).toEqual(scale)
  expect(host.textContent).toContain('5 / 17')
  for(const pitch of scale)await click(pitch)
  await click('Continuar →')
  expect(navigate).toHaveBeenCalledTimes(2)
  expect(complete).not.toHaveBeenCalled()
  await click('Limpiar y repetir')
  for(const pitch of [...lines,...spaces,...scale])await click(pitch)
  await click('Continuar →')
  expect(complete).toHaveBeenCalledOnce()
 }finally{
  await act(async()=>root.unmount())
  host.remove()
 }
})

it.each([false,true])('keeps three treble traces on one continuous staff, skip first = %s',async skipFirst=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 Object.assign(SVGElement.prototype,{getTotalLength:()=>20,getPointAtLength:(x:number)=>({x,y:0})})
 const host=document.createElement('div'),root=createRoot(host),Trace=clefPractices[0]
 const complete=vi.fn(),skip=vi.fn()
 document.body.append(host)
 const click=async(text:string)=>act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent===text)!.click())
 try{
  await act(async()=>root.render(<PracticeSkipContext.Provider value={skip}><Trace onComplete={complete}/></PracticeSkipContext.Provider>))
  for(let i=1;i<=3;i++){
   expect(host.textContent).toContain(`Trazo ${i} de 3`)
   expect(host.querySelectorAll('svg[role=group]')).toHaveLength(1)
   expect(host.querySelectorAll('[data-clef-trace]')).toHaveLength(3)
   expect(host.querySelector('[aria-current=step]')?.getAttribute('data-clef-trace')).toBe(String(i))
   expect(host.querySelectorAll('[data-complete=true]')).toHaveLength(Math.max(0,i-1-Number(skipFirst)))
   expect(host.querySelector('[aria-label="Colocar punto 1"]')).toBeNull()
   expect(complete).not.toHaveBeenCalled()
   expect(skip).not.toHaveBeenCalled()
   if(i===1&&skipFirst){
    await click('Continuar →')
    await click('Pasar por alto')
    continue
   }
   if(i===2){
    // The second and third clefs share the original guide, translated by one or two cells.
    Object.assign(globalThis,{DOMPoint:class{constructor(public x:number,public y:number){}matrixTransform(){return this}}})
    Object.assign(SVGElement.prototype,{getScreenCTM:()=>({inverse:()=>({})}),setPointerCapture:()=>{}})
    const svg=host.querySelector('svg[role=group]')!
    for(const x of [220,240]){
     const event=new Event(x===220?'pointerdown':'pointermove',{bubbles:true})
     Object.assign(event,{clientX:x,clientY:0,pointerId:1,pointerType:'touch',isPrimary:true})
     await act(async()=>{svg.dispatchEvent(event)})
    }
    expect(host.querySelector('[aria-label="Colocar punto 1"]')).toBeTruthy()

    await click('Limpiar y repetir')
    expect(host.textContent).toContain('Trazo 2 de 3')
   }
   await click('Avanzar trazo con teclado')
   for(const dot of [1,2])await act(async()=>{host.querySelector(`[aria-label="Colocar punto ${dot}"]`)!.dispatchEvent(new MouseEvent('click',{bubbles:true}))})
  }
  expect(host.querySelectorAll('[data-complete=true]')).toHaveLength(skipFirst?2:3)
  await click('Continuar →')
  expect(complete).toHaveBeenCalledTimes(skipFirst?0:1)
  expect(skip).toHaveBeenCalledTimes(skipFirst?1:0)
 }finally{await act(async()=>root.unmount());host.remove()}
})
