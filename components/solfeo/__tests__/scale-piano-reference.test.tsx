// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import fs from 'node:fs'
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))
import {ScalePianoReference} from '../scale-piano-reference'
import {lessonNote} from '@/lib/solfeo/notes'
it('keeps scale keys synchronized with staff indices, including sharps and descending order',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host),onNote=vi.fn()
 const notes=['A4','G#4','F4','E4','D4','C4','B3','A3'].map(pitch=>({pitch}))
 await act(async()=>root.render(<ScalePianoReference notes={notes} active={[1]} onNote={onNote} onStop={()=>{}}/>))
 expect(host.querySelector('details')!.open).toBe(false)
 expect(host.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 1580 320')
 const key=host.querySelector('[aria-label="Escuchar G#4"]')!
 expect(key.getAttribute('data-sounding')).toBe('true')
 await act(async()=>key.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 expect(onNote).toHaveBeenLastCalledWith(1)
 await act(async()=>host.querySelector('[aria-label="Escuchar A3"]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
 expect(onNote).toHaveBeenLastCalledWith(7)
 await act(async()=>root.unmount())
})
it('uses only the authored scale pitches with eight full 4/4 measures in each direction',()=>{
 const book=JSON.parse(fs.readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m05-c05.json','utf8'))
 const expected=[['C4 D4 E4 F4 G4 A4 B4 C5','C5 B4 A4 G4 F4 E4 D4 C4'],['A3 B3 C4 D4 E4 F4 G4 A4','A4 G4 F4 E4 D4 C4 B3 A3'],['A3 B3 C4 D4 E4 F4 G#4 A4','A4 G#4 F4 E4 D4 C4 B3 A3'],['A3 B3 C4 D4 E4 F#4 G#4 A4','A4 G4 F4 E4 D4 C4 B3 A3']]
 book.pages.slice(0,4).forEach((page:any,i:number)=>{
  const blocks=page.blocks.filter((b:any)=>b.kind==='score');expect(blocks).toHaveLength(1)
  const block=blocks[0],v=book.vectors[block.vector]
  expect(v.notes.map((n:any)=>n.pitch).join(' ')).toBe(expected[i].join(' '))
  expect(v.continuousScale).toBe(true);expect(v.scalePiano).toBe(true)
  expect(block.rows[0].meter).toBe('4/4');expect(block.rows[1].meter).toBeUndefined()
  expect(block.rows[0].barStyles).toEqual({});expect(block.rows[1].barStyles['7']).toBe('final')
  block.rows.forEach((row:any)=>{expect(row.bars).toHaveLength(8);expect(row.centerWholeMeasures).toBe(true);expect(row.explainSemitones).toBeUndefined()})
  expect(v.audio.duration).toBeCloseTo(38.4);expect(v.audio.stops).toEqual([v.audio.duration])
  v.audio.events.forEach((e:any,k:number)=>{expect(e.frequency).toBeCloseTo(lessonNote(v.notes[k].pitch).frequency);expect(e.start).toBeCloseTo(k*2.4)})
  if(i===3)expect(block.rows[1].bars.filter((bar:any)=>bar[0].showAcc).map((bar:any)=>bar[0].pitch)).toEqual(['G4','F4'])
 })
})
it('follows melodic-minor descent automatically and places interval guides below the keys',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host),onNote=vi.fn()
 const notes='A3 B3 C4 D4 E4 F#4 G#4 A4 A4 G4 F4 E4 D4 C4 B3 A3'.split(' ').map(pitch=>({pitch}))
 await act(async()=>root.render(<ScalePianoReference notes={notes} active={[6]} onNote={onNote} onStop={()=>{}}/>))
 expect(host.querySelector('[aria-label="Escuchar G#4"]')?.getAttribute('data-sounding')).toBe('true')
 await act(async()=>root.render(<ScalePianoReference notes={notes} active={[9]} onNote={onNote} onStop={()=>{}}/>))
 expect(host.querySelector('[aria-label="Escuchar G4"]')?.getAttribute('data-sounding')).toBe('true')
 expect(host.querySelector('[aria-label="Escuchar G#4"]')).toBeNull()
 expect(host.textContent).not.toContain('Ver ascenso')
 expect(host.textContent).not.toContain('Ver descenso')
 const bottom=Math.max(...Array.from(host.querySelectorAll('rect')).map(r=>Number(r.getAttribute('y'))+Number(r.getAttribute('height'))))
 for(const path of host.querySelectorAll('path'))expect(Number(path.getAttribute('d')!.match(/^M[\d.]+ ([\d.]+)/)![1])).toBeGreaterThan(bottom)
 await act(async()=>host.querySelector('[aria-label="Escuchar G4"]')!.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 expect(onNote).toHaveBeenLastCalledWith(9)
 await act(async()=>root.unmount())
})

it('selects and retains melodic descent, disables raised keys and auditions the selected staff',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host),onNote=vi.fn(),onStop=vi.fn(),onListen=vi.fn()
 const notes='A3 B3 C4 D4 E4 F#4 G#4 A4 A4 G4 F4 E4 D4 C4 B3 A3'.split(' ').map(pitch=>({pitch}))
 const render=(active:number[])=>root.render(<ScalePianoReference notes={notes} active={active} onNote={onNote} onStop={onStop} onListen={onListen}/>)
 await act(async()=>render([]))
 const button=(text:string)=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent===text)!
 await act(async()=>button('Descendente').click())
 expect(onStop).toHaveBeenCalled()
 expect(button('Descendente').getAttribute('aria-pressed')).toBe('true')
 expect(host.querySelector('[aria-label="Escuchar F#4"]')).toBeNull()
 expect(host.querySelector('[aria-label="Escuchar G#4"]')).toBeNull()
 await act(async()=>host.querySelector('[aria-label="Escuchar F4"]')!.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 expect(onNote).toHaveBeenLastCalledWith(10)
 await act(async()=>button('Escuchar descendente').click())
 expect(onListen).toHaveBeenLastCalledWith(1)
 await act(async()=>render([10]))
 await act(async()=>render([]))
 expect(button('Descendente').getAttribute('aria-pressed')).toBe('true')
 await act(async()=>button('Ascendente').click())
 expect(host.querySelector('[aria-label="Escuchar F4"]')).toBeNull()
 expect(host.querySelector('[aria-label="Escuchar F#4"]')).not.toBeNull()
 await act(async()=>root.unmount())
})
