// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
const keyboard=vi.hoisted(()=>({active:null,playing:false,play:vi.fn().mockResolvedValue(undefined),stop:vi.fn()}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>keyboard}))
import {SolfegeVoiceSample} from '../solfege-voice-sample'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
it('plays only digital sound and leaves human voice disabled',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const audio=vi.fn();vi.stubGlobal('Audio',audio)
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<SolfegeVoiceSample/>))
 const input=host.querySelector('input')!
 expect(input.checked).toBe(false);expect(input.disabled).toBe(true)
 const note=host.querySelector('[aria-label="Do C4"]') as HTMLButtonElement
 await act(async()=>note.click());expect(keyboard.play).toHaveBeenCalled();expect(audio).not.toHaveBeenCalled()
 await act(async()=>root.unmount());vi.unstubAllGlobals()
})
