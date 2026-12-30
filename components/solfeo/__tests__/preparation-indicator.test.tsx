// @vitest-environment jsdom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach, expect, it, vi} from 'vitest'
import {BOOK_SOUND_STOP, meterPulse, publishBookPlayback} from '@/lib/solfeo/book-playback'
import {BookPreparation} from '../preparation-indicator'
vi.mock('@/components/language-provider', () => ({useTranslation: () => ({locale:'es'})}))
;(globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT:boolean}).IS_REACT_ACT_ENVIRONMENT=true

const panel = () => document.querySelector('[data-solfeo-preparation]')
const current = () => panel()?.querySelector('[aria-current="step"]')?.textContent
let root: ReturnType<typeof createRoot>
function mount() {
  root = createRoot(document.createElement('div'))
  act(() => root.render(<BookPreparation/>))
}
afterEach(() => {act(() => root.unmount())})

it.each(['2/4','3/4','4/4','5/4','6/8','9/8','12/8'])('follows the primary pulses in %s and clears on music', meter => {
  mount()
  const {beatsPerBar} = meterPulse(meter)
  for (let beat=1;beat<=beatsPerBar;beat++) {
    act(() => publishBookPlayback({playing:true,beat,beatsPerBar,count:beatsPerBar-beat+1}))
    expect(panel()?.textContent).toContain('Preparación')
    expect(panel()?.querySelectorAll('[aria-hidden] > span')).toHaveLength(beatsPerBar)
    expect(current()).toBe(String(beat))
  }
  act(() => publishBookPlayback({playing:true,beat:1,beatsPerBar,count:0}))
  expect(panel()).toBeNull()
})
it.each([2,3,4])('advances through all thirds of %i pulses only with subdivision enabled', beatsPerBar => {
  mount()
  for(let i=0;i<3*beatsPerBar;i++){
    const beat=1+Math.floor(i/3)
    act(()=>publishBookPlayback({playing:true,beat,beatsPerBar,count:beatsPerBar-beat+1,subdivision:i%3+1}))
    expect(current()).toBe(String(i+1))
    expect(panel()?.querySelectorAll('[aria-hidden] > span')).toHaveLength(3*beatsPerBar)
  }
  act(()=>{window.dispatchEvent(new Event(BOOK_SOUND_STOP))})
  expect(panel()).toBeNull()
  act(()=>publishBookPlayback({playing:true,beat:1,beatsPerBar,count:1}))
  expect(current()).toBe('1')
  act(()=>publishBookPlayback({playing:false,beat:0,beatsPerBar,count:0}))
  expect(panel()).toBeNull()
})
