// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot,type Root} from 'react-dom/client'
import {afterEach,beforeEach,expect,it,vi} from 'vitest'
import {MascotEntrance} from '../mascot-entrance'
import {WelcomeCover} from '../welcome-cover'
import {GardenCover} from '../first-garden'
import {welcomeConversation} from '../welcome-conversation'
import {lessonNote} from '@/lib/solfeo/notes'

const audio=vi.hoisted(()=>({play:vi.fn().mockResolvedValue(undefined),stop:vi.fn()}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/solfeo/use-note-demonstration',()=>({useNoteDemonstration:()=>audio}))
vi.mock('@/components/playsense-studio/shared/video-watermark',()=>({VideoWatermark:()=>null}))
vi.mock('@/components/class-viewer/lesson-viewer/quiz-runner',()=>({QuizRunner:()=>null}))
vi.mock('../use-celebration-sound',()=>({useOutcomeSound:vi.fn()}))
let host:HTMLDivElement,root:Root
const enter=vi.fn(),music=vi.fn()
beforeEach(()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 host=document.createElement('div')
 document.body.append(host)
 root=createRoot(host)
 vi.clearAllMocks()
})
afterEach(async()=>{await act(async()=>root.unmount());host.remove();vi.useRealTimers();vi.unstubAllGlobals()})
const click=async(text:string)=>{
 const control=[...host.querySelectorAll('button')].find(b=>b.textContent===text)
 expect(control?.disabled).toBe(false)
 await act(async()=>control!.click())
}
it('opens only on request, retaining the credits and the motion toggle',async()=>{
 const start=vi.fn()
 await act(async()=>root.render(<WelcomeCover onStart={start}/>))
 expect(host.querySelector('[data-presentation=front] h2')?.textContent).toBe('Solfeo Aplicado')
 expect(host.textContent).toContain('Raffy Pérez')
 expect(host.querySelector('[data-speaker]')).toBeNull()
 const toggle=host.querySelector<HTMLButtonElement>('[role=switch][aria-label="Animaciones"]')!
 expect(toggle.getAttribute('aria-checked')).toBe('true')
 expect(toggle.textContent).toContain('ON')
 await act(async()=>toggle.click())
 expect(host.querySelector('[data-first-garden]')?.getAttribute('data-paused')).toBe('true')
 expect(toggle.getAttribute('aria-checked')).toBe('false')
 expect(toggle.textContent).toContain('OFF')
 await act(async()=>toggle.click())
 expect(host.querySelector('[data-first-garden]')?.getAttribute('data-paused')).toBe('false')
 expect(start).not.toHaveBeenCalled()
 await click('Comenzar')
 expect(start).toHaveBeenCalledOnce()
})
it('shows the illustrated dialogue in reading order, with a working door after the last reply',async()=>{
 vi.useFakeTimers()
 vi.stubGlobal('matchMedia',()=>({matches:false}))
 await act(async()=>root.render(<MascotEntrance onEnter={enter} onMusic={music}/>))
 for(const [i,line] of welcomeConversation.entries()){
  if(i)await click('Continuar')
  const speech=host.querySelector('[aria-live]')!
  await act(async()=>{speech.dispatchEvent(new Event('animationend',{bubbles:true}))})
  expect(speech.getAttribute('data-speaker')).toBe(line.speaker)
  expect(speech.getAttribute('data-scene')).toBe(line.scene)
  if(line.scene==='tangle'){
   expect(speech.querySelector('img')?.src).toContain('corcheita-tintero')
   expect(speech.querySelectorAll('[data-ink-tangle] [data-ink-symbol]')).toHaveLength(8)
   expect(speech.textContent).not.toContain('¡Juntos!')
  }
  if(line.scene==='ink')expect(speech.querySelector('img')?.src).toContain('corcheita-compositora')
  if(line.speaker==='owl')expect(speech.querySelector('[data-story-owl]')).not.toBeNull()
  if(line.scene==='star'){
   expect(speech.querySelector('img')?.src).toContain('corcheita-esperanza')
   expect(speech.textContent).not.toContain('¡Tú puedes!')
  }
  if(i>=3&&line.scene!=='door'){
   expect(speech.querySelector('[data-story-owl]')).not.toBeNull()
   expect(speech.querySelector('[data-word]')).toBeNull()
  }
  expect(speech.textContent).toContain(line.es)
  if(line.speaker==='corcheita')expect(speech.querySelector('h3')).toBeNull()
  if(i===0)expect(host.querySelector('h2')?.textContent).toBe('Soy Corcheíta')
  expect(!!host.querySelector('[data-story-owl],[aria-label^="Aprendamos juntos:"]')).toBe(i>=3)
  expect(enter).not.toHaveBeenCalled()
 }
 expect(host.querySelector('details summary')?.textContent).toBe('Para el profe')
 await click('Anterior')
 expect(host.textContent).toContain(welcomeConversation.at(-2)!.es)
 await click('Continuar')
 await click('Entrar al curso →')
 expect(music).toHaveBeenCalledOnce()
 await act(async()=>{vi.advanceTimersByTime(1800)})
 expect(enter).toHaveBeenCalledOnce()
})
it('gives each mystery sound a different star, withholding its name but playing its own pitch',async()=>{
 await act(async()=>root.render(<GardenCover complete={false}/>))
 expect(host.querySelector('aside p')?.textContent).toMatch(/^¡Psst! Soy Corcheita/)
 expect(host.querySelector('aside p strong')).toBeNull()
 const keys=host.querySelectorAll<HTMLButtonElement>('[data-sound-friends] button')
 expect(keys).toHaveLength(8)
 for(const [i,pitch] of ['C4','D4','E4','F4','G4','A4','B4','C5'].entries()){
  const key=keys[i]
  expect(key.getAttribute('aria-label')).toBe('Escuchar sonido misterioso '+(i+1))
  expect(key.textContent).toBe('?')
  expect(key.querySelector('span')?.style.backgroundImage).toContain('/solfeo-kids/worlds/'+(70+i)+'.webp')
  await act(async()=>key.click())
  expect(audio.play).toHaveBeenLastCalledWith([{pitch,frequency:lessonNote(pitch).frequency,beats:1,index:i}],{preview:true})
 }
})

it('moves the lever with arrow keys and swipes without toggling twice after release',async()=>{
 await act(async()=>root.render(<GardenCover complete={false}/>))
 const lever=host.querySelector<HTMLButtonElement>('[role=switch]')!
 lever.setPointerCapture=vi.fn()
 const send=async(event:Event)=>{await act(async()=>{lever.dispatchEvent(event)})}
 const pointer=(type:string,x:number)=>send(Object.assign(new MouseEvent(type,{bubbles:true,clientX:x}),{pointerId:4,isPrimary:true,pointerType:'touch'}))
 const active=()=>lever.getAttribute('aria-checked')
 await pointer('pointerdown',62)
 await pointer('pointermove',20)
 expect(lever.dataset.right).toBe('false')
 expect(active()).toBe('true')
 await pointer('pointerup',20)
 await send(new MouseEvent('click',{detail:1,bubbles:true}))
 expect(active()).toBe('false')
 await pointer('pointerdown',20)
 await pointer('pointermove',60)
 await pointer('pointercancel',60)
 expect(active()).toBe('false')
 expect(lever.dataset.right).toBe('false')
 await pointer('pointerdown',20)
 await pointer('pointerup',60)
 await send(new MouseEvent('click',{detail:1,bubbles:true}))
 expect(active()).toBe('true')
 await send(new KeyboardEvent('keydown',{bubbles:true,key:'ArrowLeft'}))
 expect(active()).toBe('false')
 await send(new KeyboardEvent('keydown',{bubbles:true,key:'ArrowRight'}))
 expect(active()).toBe('true')
})
