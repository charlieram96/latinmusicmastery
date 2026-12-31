// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {ReferencePitch} from '../reference-pitch'
const route=vi.hoisted(()=>({path:'/dashboard/course/solfeo-aplicado',query:'class=first'}))
vi.mock('next/navigation',()=>({usePathname:()=>route.path,useSearchParams:()=>new URLSearchParams(route.query)}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
it.each(['classic','kids'])('keeps the reference in lessons and off course covers in %s mode',async mode=>{
 document.documentElement.dataset.learningMode=mode
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const root=createRoot(document.createElement('div'))
 const solfeo='/dashboard/course/solfeo-aplicado'
 try{
  for(const [url,visible] of [
   [solfeo,false],[solfeo+'?class=first',true],[solfeo+'?class=first&activity=quiz',true],
   [solfeo,false],[solfeo+'?class=',false],[solfeo+'?module=intro',false],
   ['/dashboard/course/solfeo-infantil-aplicado',false],['/dashboard/courses',false],
   ['/admin/courses/solfeo-aplicado',true],['/admin/courses/',false],
   ['/dashboard/course/timbal/class/1',true],['/dashboard/course/timbal',false],['/dashboard',false],
  ] as const){
   const [path,query='']=url.split('?')
   Object.assign(route,{path,query})
   await act(async()=>root.render(<ReferencePitch/>))
   expect(!!document.querySelector('[data-reference-pitch]'),url).toBe(visible)
  }
 }finally{
  Object.assign(route,{path:solfeo,query:'class=first'})
  delete document.documentElement.dataset.learningMode
  act(()=>root.unmount());vi.unstubAllGlobals()
 }
})
it.each(['classic','kids'])('plays and drags the reference in %s mode and follows fullscreen',async mode=>{
 document.documentElement.dataset.learningMode=mode
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const param=()=>({setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()})
 const voices:{type:string;frequency:ReturnType<typeof param>;stop:ReturnType<typeof vi.fn>}[]=[]
 const close=vi.fn()
 vi.stubGlobal('AudioContext',class{
  currentTime=10;destination={};resume=vi.fn(async()=>{});close=close
  createGain(){return {gain:param(),connect:vi.fn(),disconnect:vi.fn()}}
  createOscillator(){const voice={type:'',frequency:param(),connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};voices.push(voice);return voice}
 })
 const host=document.createElement('div');document.body.append(host);const root=createRoot(host)
 await act(async()=>root.render(<ReferencePitch/>))
 const button=()=>document.querySelector('[data-reference-pitch] button') as HTMLButtonElement
 const pointer=(type:string,x:number,y:number)=>act(()=>{const event=new MouseEvent(type,{bubbles:true,clientX:x,clientY:y,button:0});Object.defineProperty(event,'pointerId',{value:1});button().dispatchEvent(event)})
 button().setPointerCapture=vi.fn();button().hasPointerCapture=()=>true;button().releasePointerCapture=vi.fn()
 await act(async()=>{window.dispatchEvent(new Event('resize'));await new Promise(resolve=>requestAnimationFrame(resolve))})
 const anchor=document.querySelector<HTMLElement>('[data-reference-pitch]')!
 expect(parseFloat(anchor.style.left)).toBeCloseTo(window.innerWidth*.932-28)
 expect(parseFloat(anchor.style.top)).toBeCloseTo(window.innerHeight*.327-24)
 const before=document.querySelector('[data-reference-pitch]')!.getAttribute('style')
 pointer('pointerdown',20,20);pointer('pointermove',200,240);pointer('pointerup',200,240)
 act(()=>button().dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})))
 expect(document.querySelector('[data-reference-pitch]')!.getAttribute('style')).not.toBe(before)
 expect(voices).toHaveLength(0)
 pointer('pointerdown',200,240);pointer('pointerup',200,240)
 expect(voices).toHaveLength(0)
 await act(async()=>button().click())
 expect(voices[0].type).toBe('triangle')
 expect(voices[0].frequency.setValueAtTime.mock.calls[0][0]).toBeCloseTo(261.625565,5)
 expect(voices[0].stop).toHaveBeenCalledWith(11.62)
 await act(async()=>button().click())
 expect(voices).toHaveLength(2);expect(voices[0].stop).toHaveBeenCalledTimes(2)
 const full=document.createElement('div');document.body.append(full)
 Object.defineProperty(document,'fullscreenElement',{configurable:true,value:full})
 act(()=>document.dispatchEvent(new Event('fullscreenchange')))
 expect(full.querySelector('[data-reference-pitch]')).not.toBeNull()
 act(()=>root.unmount());expect(close).toHaveBeenCalledOnce();expect(voices[1].stop).toHaveBeenCalledTimes(2)
 delete document.documentElement.dataset.learningMode
 host.remove();full.remove();Object.defineProperty(document,'fullscreenElement',{configurable:true,value:null});vi.unstubAllGlobals()
})

it('docks at the upper edge while scrolling and returns to the original position',async()=>{
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const panel=document.createElement('main')
 panel.dataset.courseScroll=''
 document.body.append(panel)
 const root=createRoot(panel)
 const measure=()=>act(async()=>{panel.dispatchEvent(new Event('scroll'));await new Promise(resolve=>requestAnimationFrame(resolve))})
 try{
  await act(async()=>root.render(<ReferencePitch/>))
  await measure()
  const top=()=>parseFloat(document.querySelector<HTMLElement>('[data-reference-pitch]')!.style.top)
  const initial=top()
  expect(initial).toBeGreaterThan(8)
  panel.scrollTop=40;await measure();expect(top()).toBe(initial-40)
  panel.scrollTop=1000;await measure();expect(top()).toBe(8)
  panel.scrollTop=0;await measure();expect(top()).toBe(initial)
 }finally{act(()=>root.unmount());panel.remove();vi.unstubAllGlobals()}
})
