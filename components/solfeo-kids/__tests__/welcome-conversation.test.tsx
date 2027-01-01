// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot,type Root} from 'react-dom/client'
import {beforeEach,afterEach,expect,it,vi} from 'vitest'
import {welcomeConversation} from '../welcome-conversation'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('../first-garden',()=>({GardenFrame:({children,title}:any)=><section><h2>{title}</h2>{children}</section>}))
vi.mock('../answer-reaction',()=>({KidsCorcheita:()=> <div/>}))
vi.mock('@/components/playsense-studio/shared/video-watermark',()=>({VideoWatermark:()=>null}))
import {MascotEntrance} from '../mascot-entrance'
let host:HTMLDivElement,root:Root
const enter=vi.fn(),music=vi.fn()
beforeEach(async()=>{
 vi.useFakeTimers({toFake:['setInterval','clearInterval','setTimeout','clearTimeout','performance']})
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 window.matchMedia=vi.fn().mockReturnValue({matches:true})
 host=document.createElement('div');document.body.appendChild(host);root=createRoot(host)
 enter.mockClear();music.mockClear()
 await act(async()=>root.render(<MascotEntrance onEnter={enter} onMusic={music}/>))
})
afterEach(async()=>{await act(async()=>root.unmount());host.remove();vi.useRealTimers()})
const button=(name:string)=>[...host.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')??b.textContent)===name)!
const advance=async(ms:number)=>{await act(async()=>{vi.advanceTimersByTime(ms)})}
const next=async()=>{await act(async()=>button('Continuar').click())}
const finish=async()=>{for(let i=1;i<welcomeConversation.length;i++)await next()}
it('waits indefinitely for a click, advances one line, and restarts',async()=>{
 await advance(120000)
 expect(host.textContent).toContain(welcomeConversation[0].es)
 await next()
 expect(host.textContent).toContain(welcomeConversation[1].es)
 await advance(120000)
 expect(host.textContent).toContain(welcomeConversation[1].es)
 await act(async()=>button('↺ Reiniciar bienvenida').click())
 expect(host.textContent).toContain(welcomeConversation[0].es)
 expect(enter).not.toHaveBeenCalled()
})
it.each(['Entrar al curso →','door','owl'])('waits at the end, then enters once using %s',async(control)=>{
 expect(host.querySelector<HTMLButtonElement>('[aria-label="Abrir la puerta del curso"]')!.disabled).toBe(false)
 await finish();await advance(60000)
 expect(enter).not.toHaveBeenCalled()
 const target=control==='door'?host.querySelector<HTMLButtonElement>('[aria-label="Abrir la puerta del curso"]')!:control==='owl'?host.querySelector<HTMLButtonElement>('[aria-label^="Aprendamos juntos:"]')!:button(control)
 await act(async()=>target.click());await advance(60)
 expect(enter).toHaveBeenCalledOnce()
})
it('only accepts an owl drag dropped on the door',async()=>{
 await finish()
 const owl=host.querySelector<HTMLButtonElement>('[aria-label^="Aprendamos juntos:"]')!,door=host.querySelector<HTMLButtonElement>('[aria-label="Abrir la puerta del curso"]')!
 owl.setPointerCapture=vi.fn()
 door.getBoundingClientRect=()=>({left:400,right:500,top:0,bottom:150} as DOMRect)
 const pointer=async(type:string,x:number,y:number)=>{const e=new MouseEvent(type,{bubbles:true,clientX:x,clientY:y});Object.defineProperty(e,'pointerId',{value:1});await act(async()=>owl.dispatchEvent(e))}
 await pointer('pointerdown',100,30);await pointer('pointermove',450,30)
 expect(door.dataset.open).toBe('true')
 expect(music).not.toHaveBeenCalled()
 await pointer('pointermove',250,30)
 expect(door.dataset.open).toBe('false')
 await pointer('pointerup',250,30)
 await act(async()=>owl.click())
 await advance(100)
 expect(enter).not.toHaveBeenCalled()
 await pointer('pointerdown',100,30);await pointer('pointermove',450,30);await pointer('pointercancel',450,30)
 expect(door.dataset.open).toBe('false')
 expect(owl.style.transform).toBe('')
 window.matchMedia=vi.fn().mockReturnValue({matches:false})
 await pointer('pointerdown',100,30);await pointer('pointermove',450,30);await pointer('pointerup',450,30)
 expect(door.dataset.open).toBe('true')
 expect(owl.style.getPropertyValue('--from-x')).toBe('350px')
 expect(music).toHaveBeenCalledOnce()
 await advance(900)
 expect(enter).not.toHaveBeenCalled()
 await act(async()=>root.render(<MascotEntrance onEnter={()=>enter()} onMusic={music}/>))
 await advance(900)
 expect(enter).toHaveBeenCalledOnce()
})

it('shows one bubble belonging to the speaker, brings Owl in after the request, and starts silently',async()=>{
 expect(host.querySelectorAll('[aria-live="polite"]')).toHaveLength(1)
 expect(host.querySelector('[aria-live]')?.getAttribute('data-speaker')).toBe('corcheita')
 expect(host.querySelector('[aria-label^="Aprendamos juntos:"]')).toBeNull()
 expect(button('Activar voces').getAttribute('aria-pressed')).toBe('false')
 for(let i=0;i<3;i++)await next()
 expect(host.querySelector('[data-story-owl]')).not.toBeNull()
 expect(host.querySelector('[aria-live]')?.getAttribute('data-speaker')).toBe('owl')
 expect(host.querySelectorAll('[aria-live="polite"]')).toHaveLength(1)
})

it('goes back through every dialogue and restores the final entry state when advancing again',async()=>{
 expect(button('Anterior').disabled).toBe(true)
 await finish()
 expect(button('Continuar').disabled).toBe(true)
 await act(async()=>button('Anterior').click())
 expect(host.textContent).toContain(welcomeConversation.at(-2)!.es)
 expect(host.querySelector<HTMLButtonElement>('[aria-label="Abrir la puerta del curso"]')!.disabled).toBe(false)
 expect(button('Entrar al curso →')).toBeUndefined()
 await next()
 expect(button('Entrar al curso →')).toBeDefined()
 for(let i=1;i<welcomeConversation.length;i++)await act(async()=>button('Anterior').click())
 expect(host.textContent).toContain(welcomeConversation[0].es)
 expect(button('Anterior').disabled).toBe(true)
 expect(host.querySelector('[aria-label^="Aprendamos juntos:"]')).toBeNull()
 expect(enter).not.toHaveBeenCalled()
})

it('lets the door skip the story from the first line without unlocking the other entry actions',async()=>{
 expect(button('Entrar al curso →')).toBeUndefined()
 expect(host.querySelector('[aria-label^="Aprendamos juntos:"]')).toBeNull()
 const door=host.querySelector<HTMLButtonElement>('[aria-label="Abrir la puerta del curso"]')!
 expect(door.disabled).toBe(false)
 await act(async()=>door.click());await advance(60)
 expect(enter).toHaveBeenCalledOnce()
})
