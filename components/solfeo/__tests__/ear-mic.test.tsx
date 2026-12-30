// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {lessonNote} from '@/lib/solfeo/notes'
import {saveIntonation} from '../ear-progress'
import {EarMic,Singing} from '../ear-mic'
import {voiceKey} from '@/lib/audio/voice-check'

vi.mock('@/lib/supabase/client',()=>({createClient:()=>({auth:{
  getSession:async()=>({data:{session:{user:{id:'voice-student'}}}}),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe:()=>{}}}}),
}})}))

vi.mock('../ear-progress',()=>({saveIntonation:vi.fn()}))
Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
afterEach(()=>{
  vi.restoreAllMocks()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

function setup(lesson=false){
  let clock=100
  vi.spyOn(performance,'now').mockImplementation(()=>clock)
  const port = {postMessage:vi.fn(),onmessage:null as null|((event:unknown)=>void)}
  const track = {stop:vi.fn(),getSettings:()=>({deviceId:'test'}),label:'Test'}
  const stream = {getTracks:()=>[track],getAudioTracks:()=>[track]}
  const getUserMedia=vi.fn().mockResolvedValue(stream)
  vi.stubGlobal('navigator',{mediaDevices:{
    getUserMedia,enumerateDevices:async()=>[{kind:'audioinput',label:'Test',deviceId:'test'}],
  }})
  class FakeAudio {
    state='running'
    resume=async()=>{}
    close=async()=>{}
    createMediaStreamSource=()=>({connect:vi.fn(),disconnect:vi.fn()})
    createBiquadFilter=()=>({frequency:{value:0},connect:vi.fn(),disconnect:vi.fn()})
    audioWorklet={addModule:async()=>{}}
  }
  class FakeWorklet {port=port; disconnect=vi.fn()}
  vi.stubGlobal('AudioContext',FakeAudio)
  vi.stubGlobal('AudioWorkletNode',FakeWorklet)
  vi.stubGlobal('cancelAnimationFrame',vi.fn())
  const host=document.createElement('div')
  const root=createRoot(host)
  act(()=>root.render(lesson?<EarMic pitch="F#4" es/>:<Singing pitch="F#4" es/>))
  const button=host.querySelector('button')!
  const sample=(hz:number|null,clip=false,rms=.2)=>act(()=>{
    clock+=100
    port.onmessage?.({data:{hz,peak:clip?1:.4,rms,clarity:1}})
  })
  return {host,root,button,track,stream,sample,getUserMedia}
}

it('listens only on request and saves one stable summary on playback interruption',async()=>{
  const {host,root,button,track,sample,getUserMedia}=setup()
  try{
    expect(getUserMedia).not.toHaveBeenCalled()
    const select=host.querySelector('select')!
    act(()=>{select.value='lower';select.dispatchEvent(new Event('change',{bubbles:true}))})
    expect(host.textContent).toContain('Fa♯3')
    await act(async()=>button.click())
    expect(getUserMedia).toHaveBeenCalledWith({audio:expect.any(Object)})
    expect(host.textContent).toContain('Test')
    const hz=lessonNote('F#3').frequency
    for(let i=0;i<8;i++)sample(hz*2**(-40/1200))
    expect(host.textContent).toContain('Muy grave')
    for(let i=0;i<8;i++)sample(hz*2**(-8/1200))
    expect(host.textContent).toContain('Afinación estable')
    expect(host.textContent).toContain('−8 cents')
    for(let i=0;i<8;i++)sample(hz*2**(45/1200))
    expect(host.textContent).toContain('Muy aguda')
    expect(saveIntonation).not.toHaveBeenCalled()
    act(()=>{window.dispatchEvent(new Event(BOOK_SOUND_STOP))})
    expect(track.stop).toHaveBeenCalledOnce()
    expect(saveIntonation).toHaveBeenCalledWith('F#3',-8)
    expect(host.textContent).toContain('Última lectura estable')
  }finally{act(()=>root.unmount())}
  expect(saveIntonation).toHaveBeenCalledOnce()
})

it('does not retain a clipped signal or an unstable pitch',async()=>{
  const {root,button,sample}=setup()
  try{
    await act(async()=>button.click())
    for(let i=0;i<10;i++)sample(lessonNote('F#4').frequency,true)
    act(()=>button.click())
  }finally{act(()=>root.unmount())}
  expect(saveIntonation).not.toHaveBeenCalled()
})

it.each(['unmount','stop'])('releases a permission grant arriving after %s',async action=>{
  const {root,button,track,stream,getUserMedia}=setup()
  let grant!: (value:typeof stream)=>void
  getUserMedia.mockReturnValue(new Promise(resolve=>{grant=resolve}))
  act(()=>button.click())
  expect(getUserMedia).toHaveBeenCalledOnce()
  if(action==='unmount')act(()=>root.unmount())
  else act(()=>button.click())
  await act(async()=>grant(stream))
  expect(track.stop).toHaveBeenCalledOnce()
  if(action==='stop')act(()=>root.unmount())
})

it('guides the first singing practice, hands off the chosen mic, then offers a quick check',async()=>{
  const {root,host,sample,getUserMedia,track}=setup(true)
  document.body.appendChild(host)
  const details=host.querySelector('details')!
  const toggle=async(value:boolean)=>act(async()=>{
    details.open=value
    details.dispatchEvent(new Event('toggle'))
  })
  const button=(name:string)=>[...document.querySelectorAll('button')].find(b=>b.textContent?.trim()===name)
  const click=async(name:string)=>act(async()=>{expect(button(name),name).toBeDefined();button(name)!.click()})
  const key=voiceKey('voice-student')
  try{
    await toggle(true)
    expect(getUserMedia).not.toHaveBeenCalled()
    await click('Activar micrófono')
    await click('Medir ambiente')
    for(let i=0;i<33;i++)sample(null,false,.001)
    expect(document.body.textContent).toContain('Encuentra tu nota')
    for(let i=0;i<16;i++)sample(lessonNote('D4').frequency)
    expect(button('Comenzar la práctica')).toBeUndefined()
    for(let i=0;i<17;i++)sample(lessonNote('C4').frequency)
    await click('Comenzar la práctica')
    expect(getUserMedia).toHaveBeenLastCalledWith({audio:expect.objectContaining({deviceId:{exact:'test'}})})
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual({note:'C4',deviceId:'test',deviceLabel:'Test',noise:.001,at:expect.any(String)})
    expect(host.textContent).toContain('Fa♯4')
    expect(saveIntonation).not.toHaveBeenCalled()
    await toggle(false)
    expect(track.stop).toHaveBeenCalledTimes(2)
    await toggle(true)
    expect(document.body.textContent).toContain('Comprueba tu voz')
    await click('Activar micrófono')
    for(let i=0;i<13;i++)sample(lessonNote('A3').frequency)
    expect(button('Comenzar la práctica')).toBeDefined()
    expect(saveIntonation).not.toHaveBeenCalled()
  }finally{
    act(()=>root.unmount());host.remove();localStorage.removeItem(key)
  }
})
