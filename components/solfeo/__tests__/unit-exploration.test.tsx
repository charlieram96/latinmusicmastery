// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s})}))
const sound=vi.hoisted(()=>({active:null,playing:false,count:0,beatNumber:0,play:vi.fn(),stop:vi.fn()}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>sound}))
import {UnitExploration} from '../unit-exploration'
it('keeps the 4/4 explanation scoped and changes notation without changing duration',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<UnitExploration routine={0} onComplete={()=>{}}/>))
 expect(host.textContent).not.toContain('6/8')
 expect(host.querySelectorAll('[aria-label="Pentagrama 1"] [data-rhythm-glyph="note-0"]')).toHaveLength(1)
 const button=(s:string)=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent===s)!
 await act(async()=>button('Divide en ocho corcheas').click())
 expect(host.querySelectorAll('[aria-label="Pentagrama 1"] [data-rhythm-glyph="note-3"]')).toHaveLength(8)
 expect(host.textContent).toContain('cuatro pulsos')
 expect(host.querySelector('[aria-current="true"]')?.querySelectorAll('[data-rhythm-glyph="note-3"]')).toHaveLength(8)
 await act(async()=>root.unmount())
})
it('contrasts three groups of two with two groups of three while retaining six eighths',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<UnitExploration routine={3} onComplete={()=>{}}/>))
 expect(host.querySelectorAll('[aria-label="2 subdivisiones"]')).toHaveLength(3)
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='6/8 · Dos grupos de tres')!.click())
 expect(host.querySelectorAll('[aria-label="3 subdivisiones"]')).toHaveLength(2)
 expect(host.querySelectorAll('[aria-label="Pentagrama 1"] [data-rhythm-glyph="note-3"]')).toHaveLength(6)
 await act(async()=>root.unmount())
})
it('focuses the pulse pad after starting audio and Space counts without toggling playback',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div');document.body.append(host);const root=createRoot(host)
 await act(async()=>root.render(<UnitExploration routine={3} compoundStudy onComplete={()=>{}}/>))
 expect(host.textContent).toContain('Falta escuchar hasta el final: Unidad completa: blanca con puntillo')
 const buttons=()=>Array.from(host.querySelectorAll('button'))
 sound.play.mockClear()
 await act(async()=>buttons().find(b=>b.textContent?.includes('Escuchar ejemplo'))!.click())
 const pad=buttons().find(b=>b.textContent?.includes('Marca el pulso aquí'))!
 expect(document.activeElement).toBe(pad)
 await act(async()=>{pad.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true,cancelable:true}));pad.dispatchEvent(new KeyboardEvent('keyup',{key:' ',code:'Space',bubbles:true,cancelable:true}))})
 expect(pad.textContent).toContain('· 1')
 expect(sound.play).toHaveBeenCalledTimes(1)
 await act(async()=>root.unmount());host.remove()
})
