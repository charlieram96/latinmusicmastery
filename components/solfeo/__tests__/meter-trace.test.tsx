// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {MeterTraceBoard} from '../meter-trace-board'
import {strokeLine} from '@/lib/solfeo/meter-workshop'
const mode=vi.hoisted(()=>({value:'classic'}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=>mode.value}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))
it('requires continuous pointer tracing before Finish, and resets completion on erase',()=>{
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 vi.stubGlobal('DOMPoint',class{constructor(public x:number,public y:number){}matrixTransform(){return this}})
 const host=document.createElement('div');document.body.append(host);const root=createRoot(host),finish=vi.fn(),reset=vi.fn()
 act(()=>root.render(<MeterTraceBoard label="Trace" strokes={[strokeLine(20,20,20,100)]} onFinish={finish} onReset={reset}/>))
 const svg=host.querySelector('svg')! as any;svg.getScreenCTM=()=>({inverse:()=>({})});svg.setPointerCapture=()=>{}
 const button=(text:string)=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent===text)!
 const pointer=(type:string,y:number,pointerType='mouse')=>act(()=>{const event=new MouseEvent(type,{bubbles:true,clientX:20,clientY:y});Object.defineProperties(event,{pointerId:{value:1},pointerType:{value:pointerType}});svg.dispatchEvent(event)})
 act(()=>button('Terminar').click());expect(finish).not.toHaveBeenCalled();expect(document.querySelector('[role=dialog]')?.textContent).toContain('Completa toda la rutina');act(()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Seguir practicando')!.click());pointer('pointerdown',100);expect(button('Terminar').disabled).toBe(false)
 pointer('pointerdown',20);for(let y=28;y<=60;y+=8)pointer('pointermove',y);pointer('pointerup',60)
 pointer('pointerdown',60,'touch');for(let y=68;y<=100;y+=8)pointer('pointermove',y,'touch')
 expect(button('Terminar').disabled).toBe(false);act(()=>button('Terminar').click());expect(finish).toHaveBeenCalledOnce()
 act(()=>button('Borrar y repetir').click());expect(reset).toHaveBeenCalledOnce();expect(button('Terminar').disabled).toBe(false)
 act(()=>root.unmount());host.remove();vi.unstubAllGlobals()
})
it('prevents text selection and keeps the completed drawing mounted until pointer release',()=>{
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 vi.stubGlobal('DOMPoint',class{constructor(public x:number,public y:number){}matrixTransform(){return this}})
 const host=document.createElement('div');document.body.append(host);const root=createRoot(host),finish=vi.fn()
 act(()=>root.render(<MeterTraceBoard autoFinish label="Trace" strokes={[strokeLine(20,20,20,100)]} onFinish={finish}/>))
 const svg=host.querySelector('svg')! as any;svg.getScreenCTM=()=>({inverse:()=>({})});svg.setPointerCapture=()=>{}
 const pointer=(type:string,y:number)=>{const e=new MouseEvent(type,{bubbles:true,cancelable:true,clientX:20,clientY:y});Object.defineProperty(e,'pointerId',{value:1});act(()=>svg.dispatchEvent(e));return e}
 expect(pointer('pointerdown',20).defaultPrevented).toBe(true)
 const mouse=new MouseEvent('mousedown',{bubbles:true,cancelable:true});act(()=>svg.dispatchEvent(mouse));expect(mouse.defaultPrevented).toBe(true)
 for(let y=28;y<=100;y+=8)pointer('pointermove',y)
 expect(finish).not.toHaveBeenCalled()
 pointer('pointerup',100);expect(finish).toHaveBeenCalledOnce()
 pointer('lostpointercapture',100);expect(finish).toHaveBeenCalledOnce()
 expect(svg.style.userSelect).toBe('none')
 act(()=>root.unmount());host.remove();vi.unstubAllGlobals()
})

it('moves Corcheita with accepted conducting strokes in kids mode only',()=>{
 mode.value='kids';vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const host=document.createElement('div'),root=createRoot(host),finish=vi.fn()
 act(()=>root.render(<MeterTraceBoard arrows label="Trace" strokes={[strokeLine(200,30,200,190)]} onFinish={finish}/>))
 expect(host.querySelector('[data-conducting-companion]')?.getAttribute('transform')).toBe('translate(200 30)')
 const advance=Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Avanzar trazo con teclado')!
 act(()=>advance.click())
 expect(host.querySelector('[data-conducting-companion]')?.getAttribute('transform')).not.toBe('translate(200 30)')
 mode.value='classic';act(()=>root.render(<MeterTraceBoard arrows label="Trace" strokes={[strokeLine(200,30,200,190)]} onFinish={finish}/>))
 expect(host.querySelector('[data-conducting-companion]')).toBeNull()
 act(()=>root.unmount());vi.unstubAllGlobals()
})
