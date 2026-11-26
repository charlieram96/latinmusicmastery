// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s})}))
const sound=vi.hoisted(()=>({active:null,playing:false,play:vi.fn(),stop:vi.fn()}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>sound}))
vi.mock('../meter-trace-board',()=>({MeterTraceBoard:({label,onFinish,onReset}:any)=><div><button onClick={onFinish}>{label}</button><button onClick={onReset}>Reset note</button></div>}))
import {UnitRow} from '../metric-unit-practice'
it('requires every note and progressively fills an initially empty bar',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 for(const [denominator,count] of [[4,4],[8,8]]){
 const host=document.createElement('div'),root=createRoot(host),finished=vi.fn(),undone=vi.fn()
 await act(async()=>root.render(<UnitRow notes={[{denominator}]} meter={[4,4]} label="Practice" trace onDone={finished} onUndone={undone}/>))
 const figures=()=>host.querySelectorAll('[aria-label="Pentagrama 1"] [data-rhythm-glyph]')
 expect(figures()).toHaveLength(0)
 const draws=Array.from(host.querySelectorAll('button')).filter(b=>b.textContent?.startsWith('Traza figura'))
 expect(draws).toHaveLength(count)
 for(let i=0;i<count;i++){await act(async()=>draws[i].click());expect(figures()).toHaveLength(i+1)}
 expect(finished).toHaveBeenCalledTimes(1)
 expect(host.textContent).toContain('Escuchar ejemplo')
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Reset note')!.click())
 expect(figures()).toHaveLength(count-1);expect(undone).toHaveBeenCalled();expect(host.textContent).not.toContain('Escuchar ejemplo')
 await act(async()=>root.unmount())
 }
})

it('replaces a traced note with a retraced rest and preserves silent playback duration',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<UnitRow notes={[{denominator:4}]} meter={[2,4]} label="Practice" trace onDone={()=>{}} onUndone={()=>{}}/>))
 const draw=()=>Array.from(host.querySelectorAll('button')).filter(b=>b.textContent?.startsWith('Traza figura'))
 await act(async()=>{draw()[0].click();draw()[1].click()})
 const select=host.querySelector('select')!
 await act(async()=>{select.value='rest';select.dispatchEvent(new Event('change',{bubbles:true}))})
 expect(host.querySelectorAll('[aria-label="Pentagrama 1"] [data-rhythm-glyph]')).toHaveLength(1)
 await act(async()=>draw()[0].click())
 sound.play.mockClear()
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes('Escuchar ejemplo'))!.click())
 const events=sound.play.mock.calls[0][0]
 expect(events[0].frequency).toBeUndefined();expect(events[0].beats).toBe(1);expect(events[1].frequency).toBeGreaterThan(0)
 await act(async()=>root.unmount())
})
