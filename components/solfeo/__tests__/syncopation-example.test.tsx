// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {readFileSync} from 'node:fs'
import {expect,it,vi} from 'vitest'
import {SyncopationExample} from '../syncopation-example'
import type {ManualBlock} from '../manual-book-page'
import {bookText} from '@/lib/solfeo/book-translation'
import {lessonNote} from '@/lib/solfeo/notes'

const playback=vi.hoisted(()=>({play:vi.fn(),tempo:80,es:true}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>playback}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:playback.es,t:(s:string)=>bookText(s,playback.es?'es':'en')})}))
vi.mock('../example-metronome',()=>({ExampleMetronome:()=>null}))

for(const file of [
  'local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c03.json',
  'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-c03.json',
]){
  it('keeps the disclosure between the prose and the original pulse grid in '+file,async()=>{
    const book=JSON.parse(readFileSync(file,'utf8'))
    const blocks:ManualBlock[]=book.pages[0].blocks
    const index=blocks.findIndex(b=>b.type==='syncopation-example')
    expect(blocks[index-1].text).toMatch(/ataques sonoros\.$/)
    expect(blocks[index+1].vector).toMatch(/-metric-grid$/)
    expect(book.vectors[blocks[index+1].vector!].svg).toContain('El pulso permanece')
    expect(JSON.stringify(blocks)).not.toContain('Las tres síncopas empiezan')
    Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
    const host=document.createElement('div'),root=createRoot(host)
    playback.play.mockClear()
    playback.es=!file.includes('kids')
    await act(async()=>root.render(<SyncopationExample block={blocks[index]} settings={{}}/>))
    const details=host.querySelector('details')!
    expect(details.open).toBe(false)
    expect(details.querySelector('summary')?.textContent).toBe(playback.es?'Ejemplo de síncopa':'Example of syncopation')
    const toggle=async()=>act(async()=>{
      details.open=!details.open
      details.dispatchEvent(new Event('toggle'))
    })
    await toggle()
    expect(details.querySelectorAll('tbody tr')).toHaveLength(4)
    expect(details.textContent).toContain(playback.es?'Semifuerte':'Secondary accent')
    expect(details.textContent).toContain(playback.es?'segunda mitad del tercero':'half a beat early')
    const scores=Array.from(details.querySelectorAll('svg[data-standard-staff]'))
    expect(scores.map(s=>s.querySelectorAll('[data-tie]').length)).toEqual([1,0,1])
    for(const score of scores)expect(score.querySelector('[data-time-signature="4/4"]')).toBeTruthy()
    for(const button of details.querySelectorAll<HTMLButtonElement>('[data-listen-example]'))button.click()
    const phrases=playback.play.mock.calls.map(([steps])=>steps)
    expect(phrases.map(steps=>steps.map((step:{beats:number})=>step.beats))).toEqual([[2,.5,.5,.5,.5],[2,.5,1,.5]])
    expect(phrases[1][2].tiedHeads).toEqual([{index:6,offset:.5}])
    for(const note of phrases.flat())expect(note.frequency).toBe(lessonNote('G4').frequency)
    await toggle()
    expect(details.querySelector('[data-listen-example]')).toBeNull()
    await act(async()=>root.unmount())
  })
}
