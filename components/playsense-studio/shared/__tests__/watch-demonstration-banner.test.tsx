// @vitest-environment jsdom
import React,{act,createRef} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {ExerciseWatchScope,WatchDemonstrationBanner} from '../watch-demonstration-banner'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
it('shows the same media-timed banner for any Watch exercise, never graded practice or lessons',async()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const host=document.createElement('div'),root=createRoot(host),ref=createRef<HTMLVideoElement>()
 const render=(watch:boolean)=>root.render(<ExerciseWatchScope.Provider value={watch}><video ref={ref} src="/any-instrument.mp4"/><WatchDemonstrationBanner videoRef={ref}/></ExerciseWatchScope.Provider>)
 try{
  await act(async()=>render(true))
  expect(host.textContent).toBe('')
  await act(async()=>ref.current!.dispatchEvent(new Event('play')))
  expect(host.textContent).toBe('')
  await act(async()=>{ref.current!.currentTime=2;ref.current!.dispatchEvent(new Event('timeupdate'))})
  expect(host.textContent).toBe('')
  await act(async()=>{ref.current!.currentTime=4;ref.current!.dispatchEvent(new Event('timeupdate'))})
  expect(host.textContent).toContain('Te muestro cómo hacerlo')
  await act(async()=>{ref.current!.currentTime=9;ref.current!.dispatchEvent(new Event('timeupdate'))})
  expect(host.textContent).toBe('')
  await act(async()=>{ref.current!.currentTime=4;ref.current!.dispatchEvent(new Event('seeked'))})
  expect(host.textContent).toContain('Observa al instructor')
  await act(async()=>render(false))
  expect(host.textContent).toBe('')
 }finally{await act(async()=>root.unmount());vi.unstubAllGlobals()}
})
