// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { BOOK_SOUND_STOP } from '@/lib/solfeo/book-playback'
import { NoteNameStaircase } from '../note-name-staircase'
import { StaircaseRecordingProvider, sungStep } from '../staircase-voice'

vi.mock('@/components/language-provider', () => ({ useTranslation: () => ({ locale: 'es' }) }))
Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })

let host: HTMLElement, root: ReturnType<typeof createRoot>
let tick: FrameRequestCallback
beforeEach(() => {
  host = document.createElement('div')
  root = createRoot(host)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async function (this: HTMLMediaElement) {
    Object.defineProperty(this, 'paused', { configurable: true, value: false })
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, 'paused', { configurable: true, value: true })
  })
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { tick = cb; return 1 })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})
afterEach(() => {
  act(() => root.unmount())
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
function render(src: string | null, editor = false, kids = false) {
  act(() => root.render(<StaircaseRecordingProvider src={src} editor={editor}>
    <NoteNameStaircase kids={kids} settings={{ bpm: 80, volume: .4 }}/>
  </StaircaseRecordingProvider>))
}
function load(duration: number) {
  const audio = host.querySelector('audio')!
  Object.defineProperty(audio, 'duration', { configurable: true, value: duration })
  act(() => { audio.dispatchEvent(new Event('loadedmetadata')) })
  return audio
}
const voiceButton = () => host.querySelector<HTMLButtonElement>('[role=group] button')!
const option = (label:string) => host.querySelector<HTMLInputElement>(`input[type=radio][aria-label="${label}"]`)!

it('keeps the original digital scale and no vocal source when the recording is missing', () => {
  render(null)
  expect(host.querySelector('audio,input[type=file]')).toBeNull()
  expect(option('Voz femenina humana').disabled).toBe(true)
  expect(option('Piano').checked).toBe(true)
  expect(host.textContent).toContain('Escuchar Do–Do y regreso')
})
it.each([false, true])('synchronizes both directions to media time and stops with the book (kids=%s)', async kids => {
  render('/scale.mp3', false, kids)
  const audio = load(9.025)
  expect(host.textContent).not.toMatch(/Aurielle/i)
  expect(audio.playbackRate).toBe(.8)
  expect(audio.preservesPitch).toBe(true)
  expect(audio.volume).toBe(.4)
  expect(audio.play).not.toHaveBeenCalled()
  await act(async () => voiceButton().click())
  const steps = [...host.querySelectorAll('button[aria-pressed]')]
  expect(steps).toHaveLength(8)
  for (const [i, step] of [0,1,2,3,4,5,6,7,6,5,4,3,2,1,0].entries()) {
    audio.currentTime = i * .6 + .02
    act(() => tick(0))
    expect(host.querySelector('[aria-pressed=true]')).toBe(steps[step])
  }
  expect(sungStep(9)).toBeNull()
  act(() => { window.dispatchEvent(new Event(BOOK_SOUND_STOP)) })
  expect(audio.paused).toBe(true)
  expect(host.querySelector('[aria-pressed=true]')).toBeNull()
  expect(cancelAnimationFrame).toHaveBeenCalled()
  await act(async () => voiceButton().click())
  expect(audio.currentTime).toBe(0)
  act(() => { audio.dispatchEvent(new Event('ended')) })
  expect(host.querySelector('[aria-pressed=true]')).toBeNull()
  expect(voiceButton().textContent).toContain('Escuchar')
})
it('keeps the editor file in memory only and rejects the wrong duration', async () => {
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:preview'), revokeObjectURL: vi.fn() })
  render(null, true)
  const field = host.querySelector('input[type=file]')!
  Object.defineProperty(field, 'files', { value: [new File(['test'], 'escala.wav')] })
  act(() => { field.dispatchEvent(new Event('change', { bubbles: true })) })
  const player = load(2)
  expect(option('Voz femenina humana').disabled).toBe(true)
  expect(player.getAttribute('src')).toBe('blob:preview')
  expect(host.querySelector('[role=alert]')?.textContent).toContain('15 notas')
  load(9)
  await act(async () => voiceButton().click())
  expect(player.play).toHaveBeenCalledOnce()
  act(() => { root.render(null) })
  expect(player.paused).toBe(true)
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview')
})
it('stops singing when switching to digital piano and offers the complete scale again', async () => {
  render('/scale.mp3')
  const player = load(9.2)
  expect(option('Voz femenina humana').checked).toBe(true)
  await act(async () => voiceButton().click())
  act(() => option('Piano').click())
  expect(player.paused).toBe(true)
  expect(option('Piano').checked).toBe(true)
  expect(host.querySelector('[aria-pressed=true]')).toBeNull()
  expect(host.textContent).toContain('Escuchar Do–Do y regreso')
  act(() => option('Voz femenina humana').click())
  expect(voiceButton().textContent).toContain('Escuchar escala cantada')
  expect(player.play).toHaveBeenCalledOnce()
})

it('switches both ways between complete performances and stops on piano',async()=>{
  act(()=>root.render(<StaircaseRecordingProvider src="/f.mp3" maleSrc="/m.mp3" editor={false}>
    <NoteNameStaircase settings={{bpm:80}}/>
  </StaircaseRecordingProvider>))
  const female=load(9)
  await act(async()=>voiceButton().click())
  act(()=>option('Voz masculina humana').click())
  expect(female.pause).toHaveBeenCalled()
  const male=load(9.56)
  expect(male.getAttribute('src')).toBe('/m.mp3')
  expect(male.playbackRate).toBe(.8)
  await act(async()=>voiceButton().click())
  act(()=>option('Piano').click())
  expect(male.pause).toHaveBeenCalled()
  act(()=>option('Voz femenina humana').click())
  expect(load(9).getAttribute('src')).toBe('/f.mp3')
})

it('retries a failed recording without changing the choice or offering a mismatched player',()=>{
  const reload=vi.spyOn(HTMLMediaElement.prototype,'load').mockImplementation(()=>{})
  act(()=>root.render(<StaircaseRecordingProvider src="/f.mp3" maleSrc="/m.mp3" editor={false}>
    <NoteNameStaircase/>
  </StaircaseRecordingProvider>))
  act(()=>option('Voz masculina humana').click())
  const player=host.querySelector('audio')!
  act(()=>{ player.dispatchEvent(new Event('error')) })
  expect(option('Voz masculina humana').checked).toBe(true)
  expect(host.textContent).not.toContain('Escuchar Do–Do')
  expect(voiceButton().textContent).toBe('Reintentar')
  act(()=>voiceButton().click())
  expect(reload).toHaveBeenCalledOnce()
  expect(load(9.2).getAttribute('src')).toBe('/m.mp3')
  expect(voiceButton().disabled).toBe(false)
})
