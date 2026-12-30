// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {MeterTraceBoard} from '../meter-trace-board'
import {strokeLine} from '@/lib/solfeo/meter-workshop'
const mode=vi.hoisted(()=>({value:'classic'}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=>mode.value}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))
for(const world of ['classic','kids'])it('advances only the focused 7.3 drawing once per Space and saves at the last stroke in '+world,async()=>{
 const {SymbolTraceCard}=await import('../symbol-trace-practice')
 const {symbolModel}=await import('@/lib/solfeo/symbol-tracing')
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 mode.value=world
 const host=document.createElement('div'),root=createRoot(host),finish=vi.fn(),other=vi.fn()
 document.body.append(host)
 const press=(el:Element,init:KeyboardEventInit={})=>{
  const e=new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true,cancelable:true,...init})
  act(()=>{el.dispatchEvent(e)})
  return e.defaultPrevented
 }
 try{
  act(()=>root.render(<><SymbolTraceCard model={symbolModel('Grave')} onDone={finish} onReset={()=>{}}/>
   <SymbolTraceCard model={symbolModel('Largo')} onDone={other} onReset={()=>{}}/></>))
  const [first,second]=host.querySelectorAll('article')
  const board=first.querySelector<SVGSVGElement>('svg[aria-keyshortcuts="Space"]')!
  expect(first.textContent).toContain('barra espaciadora')
  board.focus()
  expect(document.activeElement).toBe(board)
  expect(press(board)).toBe(true)
  expect(press(board,{repeat:true})).toBe(true)
  expect(press(board,{altKey:true})).toBe(false)
  expect(press(first.querySelector('button')!)).toBe(false)
  expect(first.textContent).toContain('1 / 8 trazos')
  const button=[...first.querySelectorAll('button')].find(b=>b.textContent==='Avanzar trazo con teclado')!
  button.focus()
  for(let i=1;i<8;i++)expect(press(button)).toBe(true)
  expect(first.textContent).toContain('8 / 8 trazos')
  expect(second.textContent).toContain('0 / ')
  expect(finish).toHaveBeenCalledOnce()
  expect(other).not.toHaveBeenCalled()
  act(()=>first.querySelector('button')!.click())
  expect(first.textContent).toContain('0 / 8 trazos')
 }finally{act(()=>root.unmount());host.remove();vi.unstubAllGlobals();mode.value='classic'}
})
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

it('traces a complete multi-stroke ornament with mouse and touch, keeping orange strokes and resetting',async()=>{
 const {SymbolTraceCard}=await import('../symbol-trace-practice')
 const {symbolModel}=await import('@/lib/solfeo/symbol-tracing')
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 vi.stubGlobal('DOMPoint',class{constructor(public x:number,public y:number){}matrixTransform(){return this}})
 const host=document.createElement('div'),root=createRoot(host),done=vi.fn(),reset=vi.fn(),model=symbolModel('acciaccatura')
 act(()=>root.render(<SymbolTraceCard model={model} onDone={done} onReset={reset}/>))
 const svg=host.querySelector('svg')! as any;svg.getScreenCTM=()=>({inverse:()=>({})});svg.setPointerCapture=()=>{}
 const send=(type:string,p:{x:number;y:number},pointerType:string)=>act(()=>{const e=new MouseEvent(type,{bubbles:true,cancelable:true,clientX:p.x,clientY:p.y});Object.defineProperties(e,{pointerId:{value:1},pointerType:{value:pointerType}});svg.dispatchEvent(e)})
 for(const [i,stroke] of model.strokes.entries()){
  const kind=i%2?'touch':'mouse';send('pointerdown',stroke.points[0],kind)
  for(let j=3;j<stroke.points.length;j+=3)send('pointermove',stroke.points[j],kind)
  send('pointermove',stroke.points.at(-1)!,kind);send('pointerup',stroke.points.at(-1)!,kind)
 }
 expect(done).toHaveBeenCalledOnce();expect(host.textContent).toContain('5 / 5 trazos')
 expect([...host.querySelectorAll('polyline')].filter(e=>e.getAttribute('stroke')==='var(--notation-accent)')).toHaveLength(5)
 act(()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Borrar y repetir')!.click())
 expect(reset).toHaveBeenCalledOnce();expect(host.textContent).toContain('0 / 5 trazos')
 act(()=>root.unmount());vi.unstubAllGlobals()
})

it('uses one time signature after the clef and completes every 5.1 and 5.2 guide',async()=>{
 const {SymbolTraceCard}=await import('../symbol-trace-practice')
 const {symbolModel,traceGroups}=await import('@/lib/solfeo/symbol-tracing')
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const host=document.createElement('div'),root=createRoot(host)
 for(const id of [...traceGroups.flags,...traceGroups.ties]){
  const model=symbolModel(id),done=vi.fn()
  act(()=>root.render(<SymbolTraceCard key={id} model={model} onDone={done} onReset={()=>{}}/>))
  expect([...host.querySelectorAll('svg.meter-trace [data-rhythm-header] text')].map(t=>t.textContent)).toEqual(['\uE050',...(id==='tie-within'?['4','4']:id==='tie-across'?['2','4']:['3','4'])])
  expect(host.querySelectorAll('[data-time-signature]')).toHaveLength(1)
  const staff=host.querySelector<SVGSVGElement>('[data-staff-viewport] > svg[data-standard-staff]')!
  expect(staff.style.maxWidth).toBe('963px')
  expect(staff.style.getPropertyValue('--staff-reading-width')).toBe('963px')
  expect([...staff.querySelectorAll('path')].filter(p=>p.getAttribute('d')?.match(/^M27 (80|92|104|116|128)H936$/))).toHaveLength(5)
  expect(host.querySelector('svg.meter-trace')?.getAttribute('viewBox')).toBe('0 0 963 200')
  expect(host.querySelector('[data-time-signature]')?.getAttribute('font-size')).toBe('27')
  expect(host.querySelectorAll('svg.meter-trace text[font-size="48"]')).toHaveLength(model.notes.length+1)
  const advance=[...host.querySelectorAll('button')].find(b=>b.textContent==='Avanzar trazo con teclado')!
  for(let i=0;i<200&&!advance.disabled;i++)act(()=>advance.click())
  expect(done).toHaveBeenCalledOnce()
  expect(host.textContent).toContain(`${model.strokes.length} / ${model.strokes.length} trazos`)
 }
 act(()=>root.unmount());vi.unstubAllGlobals()
})

it('reveals each complete key-signature name below the staff and clears it on reset',async()=>{
 const {SymbolTraceCard}=await import('../symbol-trace-practice')
 const {symbolModel,completedTracePitchNames}=await import('@/lib/solfeo/symbol-tracing')
 for(const id of ['sharp','flat','natural','double-sharp','double-flat']){
  const m=symbolModel(id)
  expect(completedTracePitchNames(m,m.strokes.length-1,true)).toEqual([])
  expect(completedTracePitchNames(m,m.strokes.length,true)[0]).toMatch(/^Mi /)
 }
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const host=document.createElement('div'),root=createRoot(host)
 for(const [id,expected] of [['sharp-order','Fa sostenido — Do sostenido — Sol sostenido — Re sostenido — La sostenido — Mi sostenido — Si sostenido'],['flat-order','Si bemol — Mi bemol — La bemol — Re bemol — Sol bemol — Do bemol — Fa bemol']]){
  act(()=>root.render(<SymbolTraceCard key={id} model={symbolModel(id)} onDone={()=>{}} onReset={()=>{}}/>))
  const advance=()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Avanzar trazo con teclado')!
  expect(host.querySelector('[data-trace-pitch-names]')?.textContent).toBe('')
  let steps=0
  while(!advance().disabled&&steps++<300)act(()=>advance().click())
  expect(host.querySelector('[data-trace-pitch-names]')?.textContent).toBe(expected)
  act(()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Borrar y repetir')!.click())
  expect(host.querySelector('[data-trace-pitch-names]')?.textContent).toBe('')
 }
 act(()=>root.unmount());vi.unstubAllGlobals()
})
