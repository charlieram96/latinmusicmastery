// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {ActivitySound,AurielleProvider,useCourseVoice} from '../aurielle-provider'
import {LessonSoundChoice} from '../human-voice-placeholder'

vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})

function SoundProbe(){
  const {voice,singer}=useCourseVoice()
  return <><LessonSoundChoice/><output>{voice?singer:'piano'}</output></>
}

it('isolates every activity from the lesson preference, even when changing sections without a remount',()=>{
  const host=document.createElement('div'), root=createRoot(host)
  const stop=vi.fn()
  const render=(scope?:string)=>act(()=>root.render(
    <AurielleProvider id="local-solfeo-kids-m03-c01">
      <ActivitySound scope={scope}><SoundProbe/></ActivitySound>
    </AurielleProvider>
  ))
  const radios=()=>Array.from(host.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
  const toggle=()=>act(()=>host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click())
  const sound=()=>host.querySelector('output')!.textContent
  const locked=()=>{
    expect(sound()).toBe('piano')
    expect(radios().map(r=>r.disabled)).toEqual([false,true,true])
    expect(host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.checked).toBe(false)
  }
  sessionStorage.setItem('lmm:solfeo:aurielle','liam')
  window.addEventListener(BOOK_SOUND_STOP,stop)
  try{
    render()
    expect(host.textContent).not.toContain('Habilitar voz humana')
    expect(sound()).toBe('liam')
    render('exercise1')
    locked()
    toggle()
    expect(radios().map(r=>r.disabled)).toEqual([false,false,false])
    expect(sound()).toBe('piano')
    act(()=>radios()[1].click())
    expect(sound()).toBe('aurielle')
    stop.mockClear()
    toggle()
    expect(stop).toHaveBeenCalledOnce()
    locked()
    toggle()
    act(()=>radios()[2].click())
    expect(sound()).toBe('liam')
    render('exercise2')
    locked()
    render()
    expect(radios().map(r=>r.disabled)).toEqual([false,false,false])
    expect(sound()).toBe('liam')
  }finally{
    act(()=>root.unmount())
    window.removeEventListener(BOOK_SOUND_STOP,stop)
    sessionStorage.removeItem('lmm:solfeo:aurielle')
  }
})
