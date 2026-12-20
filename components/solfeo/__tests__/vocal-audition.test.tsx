// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,beforeEach,expect,it,vi} from 'vitest'
import {INTERVAL_FAMILIES} from '@/lib/solfeo/interval-examples'
import recordings from '@/lib/solfeo/aurielle-recordings.json'
import {lessonNote} from '@/lib/solfeo/notes'
import {demonstrationScore} from '@/lib/solfeo/aurielle'
import {auditionCue} from '@/lib/solfeo/vocal-audition'
import {performanceUrl} from '@/lib/solfeo/vocal-playback'
import {SolfegeVoiceSample} from '../solfege-voice-sample'
import {LessonSoundChoice,LessonSoundInHeader,SoundPickerForPlayers} from '../human-voice-placeholder'
import {AurielleProvider} from '../aurielle-provider'
import {StaircaseRecordingProvider} from '../staircase-voice'
import {NoteNameStaircase} from '../note-name-staircase'
import {OctaveReferencePage} from '../octave-reference'
import {IntervalExampleView} from '../interval-example'
import {useNoteDemonstration} from '../use-note-demonstration'

vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))
Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})

const step=(pitch:string,index=0)=>({index,pitch,frequency:lessonNote(pitch).frequency,beats:4})
const cue=(pitch:string,neutral=false)=>auditionCue(demonstrationScore([step(pitch)],100).events[0],neutral)
const source=()=>({start:vi.fn(),stop:vi.fn(),connect:vi.fn(),disconnect:vi.fn(),playbackRate:{value:1},frequency:{value:0}})
const vocals:ReturnType<typeof source>[]=[],piano:ReturnType<typeof source>[]=[]
let sampleRate=44099
class FakeAudio{
  sampleRate=sampleRate
  currentTime=0
  destination={}
  resume=vi.fn(async()=>{})
  close=vi.fn()
  createBufferSource(){const node=source();vocals.push(node);return node}
  createOscillator(){const node=source();piano.push(node);return node}
  createGain(){return {gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}
  async decodeAudioData(data:ArrayBuffer){return {duration:new Float64Array(data)[0]}}
}
function response(seconds:number){
  return {ok:true,arrayBuffer:async()=>new Float64Array([seconds]).buffer}
}
let host:HTMLElement, root:ReturnType<typeof createRoot>
function mount(assessment=false){
  act(()=>root.render(<AurielleProvider id="local-solfeo-kids-m05-c01">
    <LessonSoundChoice/>
    <IntervalExampleView item={INTERVAL_FAMILIES.seconds[0]} settings={{bpm:100}} assessment={assessment}/>
  </AurielleProvider>))
}
const option=(name:string)=>host.querySelector<HTMLInputElement>('input[aria-label="'+name+'"]')!
const hit=async(selector='[data-pitch="Db4"]')=>{
  await act(async()=>{host.querySelector(selector)!.dispatchEvent(new MouseEvent('click',{bubbles:true}))})
}
beforeEach(()=>{
  sessionStorage.clear()
  sampleRate++
  piano.length=vocals.length=0
  host=document.createElement('div')
  root=createRoot(host)
  vi.stubGlobal('AudioContext',FakeAudio)
  vi.stubGlobal('fetch',vi.fn(async()=>response(cue('Db4').seconds)))
})
afterEach(()=>{
  act(()=>root.unmount())
  vi.unstubAllGlobals()
  sessionStorage.clear()
})
it('uses one selector for staff and keyboard, cancels on change, and never displays the singer name',async()=>{
  mount()
  expect(host.textContent).not.toMatch(/Aurielle/i)
  expect(option('Voz femenina humana').checked).toBe(true)
  await hit()
  expect(fetch).toHaveBeenCalledWith(cue('Db4').url)
  expect(vocals[0].start).toHaveBeenCalledOnce()
  expect(piano).toHaveLength(0)
  const key=host.querySelector('[aria-label="Escuchar tecla Re♭4"]')!
  await act(async()=>{key.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))})
  expect(vocals[0].stop).toHaveBeenCalledOnce()
  expect(vocals[1].start).toHaveBeenCalledOnce()
  expect(fetch).toHaveBeenCalledOnce()
  act(()=>option('Piano').click())
  expect(vocals[1].stop).toHaveBeenCalledOnce()
  await hit()
  await hit('[aria-label="Escuchar tecla Re♭4"]')
  expect(piano.map(n=>n.frequency.value)).toEqual([lessonNote('Db4').frequency,lessonNote('Db4').frequency])
  expect(vocals).toHaveLength(2)
  act(()=>option('Voz femenina humana').click())
  await hit()
  expect(vocals).toHaveLength(3)
})
it.each([false,true])('plays all seven G registers in lesson 1.5 with either voice or piano (kids=%s)',async kids=>{
  const pitches=['G1','G2','G3','G4','G5','G6','G7']
  act(()=>root.render(<AurielleProvider id="local-solfeo-kids-m01-c03">
    <LessonSoundChoice/>
    <OctaveReferencePage kids={kids}/>
  </AurielleProvider>))
  const buttons=Array.from(host.querySelectorAll<HTMLButtonElement>('button[data-pitch]'))
  expect(buttons.map(b=>b.dataset.pitch)).toEqual(pitches)
  expect(buttons.map(b=>b.querySelector('strong')?.textContent)).toEqual(pitches.map(p=>p.replace('G','Sol')))
  expect(buttons[3].ariaLabel).toBe('Escuchar Sol4 · Nuestra referencia')
  expect(host.textContent).not.toMatch(/toca una referencia|Do3 → Do4|Fa4 · SOL4/)
  const intro=host.textContent!.split('Nuestro punto de referencia')[0]
  expect(intro).toContain('El nombre y la altura de las notas musicales')
  expect(intro).toContain('← Más grave — Sol1 · Sol2 · Sol3 · Sol4 · Sol5 · Sol6 · Sol7 — Más agudo →')
  const panel=host.querySelector('details')!
  expect(panel.open).toBe(false)
  act(()=>panel.querySelector('summary')!.click())
  expect(panel.open).toBe(true)
  expect(panel.querySelectorAll('[data-piano-white]')).toHaveLength(52)
  expect(panel.querySelectorAll('[data-piano-black]')).toHaveLength(36)
  expect(panel.querySelectorAll('linearGradient')).toHaveLength(3)
  expect(panel.querySelector('[data-piano-white="F4"] text')?.textContent).toBe('Fa')
  const keys=Array.from(panel.querySelectorAll('[data-piano-white][role="button"]'))
  expect(keys.map(key=>key.getAttribute('data-piano-white'))).toEqual(pitches)
  expect(keys.map(key=>key.textContent)).toEqual(buttons.map(b=>b.querySelector('strong')?.textContent))
  const zoom=panel.querySelector<HTMLButtonElement>('button')!
  expect(zoom.textContent).toBe('Ver las 88 teclas')
  act(()=>zoom.click())
  expect(Array.from(panel.querySelectorAll('button')).filter(b=>b!==zoom).map(b=>b.textContent)).toEqual(keys.map(key=>key.getAttribute('aria-label')?.split(' ')[1]))
  expect(zoom.textContent).toBe('Ampliar teclado')
  act(()=>zoom.click())
  expect(intro).not.toMatch(/octava|frecuencia|intervalo/i)
  expect(host.textContent).toContain('Sol4: nuestro punto de partida')
  for(const singer of ['aurielle','liam'] as const){
    act(()=>option(singer==='liam'?'Voz masculina humana':'Voz femenina humana').click())
    const fetched=new Set<string>()
    for(const pitch of pitches){
      const expected=auditionCue(demonstrationScore([step(pitch)],100).events[0],false,undefined,singer)
      vi.stubGlobal('fetch',vi.fn(async()=>response(expected.seconds)))
      await hit(`button[data-pitch="${pitch}"]`)
      if(!fetched.has(expected.url))expect(fetch).toHaveBeenCalledWith(expected.url)
      fetched.add(expected.url)
      expect(vocals.at(-1)?.playbackRate.value).toBeCloseTo(expected.rate)
      expect(vocals.at(-1)?.start).toHaveBeenCalledWith(expect.any(Number),expected.from,expect.any(Number))
    }
  }
  expect(vocals).toHaveLength(14)
  expect(piano).toHaveLength(0)
  act(()=>option('Piano').click())
  expect(vocals.at(-1)?.stop).toHaveBeenCalledOnce()
  vi.useFakeTimers()
  try{
    for(const [i,button] of buttons.entries()){
      if(i%2)await act(async()=>button.click())
      else await hit(`[data-piano-white="${pitches[i]}"]`)
      act(()=>{vi.advanceTimersByTime(40)})
      expect(keys[i].getAttribute('data-sounding')).toBe('true')
      expect(Array.from(host.querySelectorAll('button[data-sounding="true"]'))).toEqual([button])
    }
    expect(piano.map(n=>n.frequency.value)).toEqual(pitches.map(p=>lessonNote(p).frequency))
    expect(piano[3].frequency.value).toBeCloseTo(392,1)
    expect(piano[6].frequency.value).toBeCloseTo(64*piano[0].frequency.value)
    act(()=>{vi.advanceTimersByTime(1000)})
    expect(host.querySelector('[data-sounding]')).toBeNull()
  }finally{vi.useRealTimers()}
})
it.each([false,true])('looks up written staircase pitches once for both registers (kids=%s)',async kids=>{
  const pause=vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
  try {
    act(()=>root.render(<AurielleProvider id="local-solfeo-kids-m01-c01">
      <StaircaseRecordingProvider src="/f.mp3" maleSrc="/m.mp3" editor={false}>
        <NoteNameStaircase kids={kids}/>
      </StaircaseRecordingProvider>
    </AurielleProvider>))
    for(const singer of ['liam','aurielle'] as const){
      act(()=>option(singer==='liam'?'Voz masculina humana':'Voz femenina humana').click())
      for(const [pitch,label] of [['C4','Do'],['C5','Do, más agudo']]){
        const expected=auditionCue(demonstrationScore([step(pitch)],100).events[0],false,undefined,singer)
        vi.stubGlobal('fetch',vi.fn(async()=>response(expected.seconds)))
        await hit('[aria-label="Escuchar '+label+'"]')
        expect(fetch).toHaveBeenCalledWith(expected.url)
        expect(vocals.at(-1)?.start).toHaveBeenCalledWith(expect.any(Number),expected.from,expect.any(Number))
      }
    }
    expect(vocals).toHaveLength(4)
    expect(piano).toHaveLength(0)
    act(()=>option('Piano').click())
    await hit('[aria-label="Escuchar Do"]')
    await hit('[aria-label="Escuchar Do, más agudo"]')
    expect(piano.map(n=>n.frequency.value)).toEqual([lessonNote('C4').frequency,lessonNote('C5').frequency])
  } finally {
    act(()=>root.render(null))
    pause.mockRestore()
  }
})
it('ignores a late response after switching to piano',async()=>{
  let finish!:(res:ReturnType<typeof response>)=>void
  vi.stubGlobal('fetch',vi.fn(()=>new Promise(resolve=>{finish=resolve})))
  mount()
  await hit()
  act(()=>option('Piano').click())
  await hit()
  await act(async()=>finish(response(cue('Db4').seconds)))
  expect(vocals).toHaveLength(0)
  expect(piano).toHaveLength(1)
})
it('reports a failed vocal request, retries and never substitutes a piano',async()=>{
  vi.mocked(fetch).mockRejectedValueOnce(new Error('offline'))
  mount()
  await hit()
  expect(host.textContent).toContain('No se pudo cargar la voz')
  expect(option('Voz femenina humana').checked).toBe(true)
  expect(piano).toHaveLength(0)
  await hit()
  expect(vocals).toHaveLength(1)
  expect(host.textContent).not.toContain('No se pudo cargar la voz')
})
it('respects enharmonic names and reserves the neutral syllable for dictation',async()=>{
  expect(cue('C#4')).not.toEqual(cue('Db4'))
  expect(cue('Gb4')).not.toEqual(cue('F#4'))
  expect(cue('B#3')).not.toEqual(cue('C4'))
  const neutral=cue('Db4',true)
  expect(neutral).toEqual(cue('C#4',true))
  expect(neutral).not.toEqual(cue('Db4'))
  vi.stubGlobal('fetch',vi.fn(async()=>response(cue('Db4').seconds)))
  mount(true)
  await hit()
  expect(fetch).toHaveBeenCalledWith(cue('Db4').url)
  expect(vocals[0].playbackRate.value).toBe(1)
})
it('seeks the selected note in the matching performance and cuts before its neighbour',async()=>{
  const score=demonstrationScore([step('C4'),step('Db4',1)],100)
  const url=performanceUrl(score)
  expect(url).toBeTruthy()
  vi.stubGlobal('fetch',vi.fn(async()=>response(score.duration)))
  function Player(){
    const demo=useNoteDemonstration({})
    return <>{score.events.map(event=><button key={event.pitch} onClick={()=>void demo.play([step(event.pitch)],{
      preview:true,original:{score,event}
    })}>{event.pitch}</button>)}</>
  }
  act(()=>root.render(<AurielleProvider id="local-solfeo-m05-c01"><Player/></AurielleProvider>))
  await hit('button:first-child')
  await hit('button:last-child')
  expect(fetch).toHaveBeenCalledWith(url)
  expect(fetch).toHaveBeenCalledOnce()
  expect(vocals[0].start.mock.calls[0][2]).toBeLessThan(score.events[1].start)
  expect(vocals[1].start.mock.calls[0][1]).toBeCloseTo(score.events[1].start,1)
  expect(piano).toHaveLength(0)
})

it('keeps each bookmark inside a published performance and preserves its sounded pitch',()=>{
  for(const [name,[key,seconds,start,end]] of Object.entries(recordings.cues)){
    expect(recordings.keys).toContain(key)
    expect(start).toBeGreaterThanOrEqual(0)
    expect(end).toBeGreaterThan(Number(start))
    expect(end).toBeLessThanOrEqual(Number(seconds))
    if(!name.startsWith('la/')){
      const selected=cue(name)
      expect(selected.url).toContain(key)
      expect(selected.rate).toBe(1)
    }
  }
})
it('includes the consonant before the beat with room between the notes',()=>{
  const pitches=['C4','D4','E4','F4','G4','A4','B4','C5']
  const scale=[...pitches,...pitches.reverse()]
  const score=demonstrationScore(scale.map(step),75)
  for(const e of score.events)e.duration=3.0666666666666664
  for(const e of score.events){
    const selected=auditionCue(e,false,{score,event:e})
    expect(selected.url).toBe(performanceUrl(score))
    expect(selected.from).toBeCloseTo(e.start?e.start-2/15:0)
    expect(selected.to).toBeCloseTo(e.start+e.duration)
  }
})

it.each([true,false])('uses the chosen singer on the staff and piano across lessons (assessment=%s)',async assessment=>{
  const original=cue('Db4')
  vi.stubGlobal('fetch',vi.fn(async()=>response(original.seconds)))
  mount(assessment)
  expect(host.textContent).not.toMatch(/Liam|Aurielle/i)
  await hit()
  act(()=>option('Voz masculina humana').click())
  expect(vocals[0].stop).toHaveBeenCalledOnce()
  await hit()
  expect(fetch).toHaveBeenLastCalledWith(original.url.replace('/aurielle/','/liam/')+'?v=grave1')
  await hit('[aria-label="Escuchar tecla Re♭4"]')
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(vocals).toHaveLength(3)
  expect(piano).toHaveLength(0)
  act(()=>root.render(null))
  mount(assessment)
  expect(option('Voz masculina humana').checked).toBe(true)
  act(()=>option('Voz femenina humana').click())
  await hit()
  expect(vocals).toHaveLength(4)
  expect(fetch).toHaveBeenCalledTimes(2)
})

it('never switches singer after a failed request or a late response',async()=>{
  let finish!:(res:ReturnType<typeof response>)=>void
  vi.stubGlobal('fetch',vi.fn().mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve})).mockRejectedValueOnce(new Error('offline')))
  mount()
  await hit()
  act(()=>option('Voz masculina humana').click())
  await act(async()=>finish(response(cue('Db4').seconds)))
  await hit()
  expect(option('Voz masculina humana').checked).toBe(true)
  expect(host.textContent).toContain('No se pudo cargar la voz')
  expect(vocals).toHaveLength(0)
  expect(piano).toHaveLength(0)
})

it('offers all three sounds in the closing scale even with the reader toolbar present',async()=>{
  act(()=>root.render(<AurielleProvider id="local-solfeo-kids-m01-c01">
    <LessonSoundInHeader.Provider value={true}><SolfegeVoiceSample/></LessonSoundInHeader.Provider>
  </AurielleProvider>))
  expect(host.querySelectorAll('input[type=radio]:enabled')).toHaveLength(3)
  const play=[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('Escuchar la escala'))!
  for(const singer of ['aurielle','liam'] as const){
    act(()=>option(singer==='liam'?'Voz masculina humana':'Voz femenina humana').click())
    const expected=auditionCue(demonstrationScore([step('C4')],100).events[0],false,undefined,singer)
    vi.stubGlobal('fetch',vi.fn(async()=>response(expected.seconds)))
    await hit('[aria-label="Do C4"]')
    expect(fetch).toHaveBeenCalledWith(expected.url)
    expect(vocals.at(-1)?.start).toHaveBeenCalledOnce()
    await act(async()=>host.querySelectorAll('button')[1].click())
    const scale=['C4','D4','E4','F4','G4','A4','B4','C5'].map((pitch,index)=>({...step(pitch,index),beats:1}))
    const score=demonstrationScore(scale,100)
    const url=performanceUrl(score,singer)
    vi.stubGlobal('fetch',vi.fn(async()=>response(score.duration)))
    await act(async()=>play.click())
    expect(fetch).toHaveBeenCalledWith(url)
    expect(vocals.at(-1)?.start).toHaveBeenCalledOnce()
    act(()=>option('Piano').click())
    expect(vocals.at(-1)?.stop).toHaveBeenCalledOnce()
  }
  await hit('[aria-label="Do C5"]')
  expect(piano.at(-1)?.frequency.value).toBe(lessonNote('C5').frequency)
})

it('shows one visible picker for multiple lesson examples and removes it on text pages',()=>{
  function Example(){useNoteDemonstration({});return null}
  const render=(count:number)=>act(()=>root.render(<AurielleProvider id="local-solfeo-m01-c03">
    <SoundPickerForPlayers enabled>{Array.from({length:count},(_,i)=><Example key={i}/>)}</SoundPickerForPlayers>
  </AurielleProvider>))
  for(const count of [0,2,1,0]) {
    render(count)
    expect(host.querySelectorAll('input[type=radio]:enabled')).toHaveLength(count?3:0)
  }
})
