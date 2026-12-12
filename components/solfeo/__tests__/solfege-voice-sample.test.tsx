// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
const keyboard=vi.hoisted(()=>({active:null,playing:false,play:vi.fn().mockResolvedValue(undefined),stop:vi.fn()}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>keyboard}))
import {SolfegeVoiceSample} from '../solfege-voice-sample'
it('keeps single keys digital and offers a complete scale without enabling unpublished takes',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const audio=vi.fn();vi.stubGlobal('Audio',audio)
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<SolfegeVoiceSample/>))
 const input=host.querySelector<HTMLInputElement>('input[aria-label="Voz femenina humana"]')!
 expect(input.checked).toBe(false);expect(input.disabled).toBe(true)
 const note=host.querySelector('[aria-label="Do C4"]') as HTMLButtonElement
 await act(async()=>note.click());expect(keyboard.play).toHaveBeenCalled();expect(audio).not.toHaveBeenCalled()
 const scale=[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('Escuchar la escala'))!
 await act(async()=>scale.click())
 expect(keyboard.play.mock.calls.at(-1)?.[0].map((n:{pitch:string})=>n.pitch)).toEqual(['C4','D4','E4','F4','G4','A4','B4','C5'])
 await act(async()=>root.unmount());vi.unstubAllGlobals()
})
