import {expect, it, vi, afterEach} from 'vitest'
import {existsSync} from 'node:fs'
import {preparePiano,pianoKey} from '../acoustic-piano'
import {renderPianoPrompt} from '../assessment-score'
import {lessonNote} from '../notes'
import recordings from '../aurielle-recordings.json'

afterEach(()=>vi.unstubAllGlobals())

function hardware(){
  vi.stubGlobal('AudioBuffer',class{})
  const request=vi.fn(async (url:string)=>({ok:existsSync('public'+url),arrayBuffer:async()=>new ArrayBuffer(1)}))
  vi.stubGlobal('fetch',request)
  const setValueAtTime=vi.fn()
  const context={
    sampleRate:44100,
    decodeAudioData:async()=>({length:1,numberOfChannels:1,sampleRate:44100,getChannelData:()=>[.1]}),
    createBufferSource:()=>({playbackRate:{setValueAtTime},start:vi.fn(),stop:vi.fn(),connect:vi.fn()}),
  }
  return {ctx:context as unknown as AudioContext,request,setValueAtTime}
}

it('plays all 88 keys from same-origin recordings with at most a semitone of transposition',async()=>{
  const {ctx,request,setValueAtTime}=hardware()
  const keys=Array.from({length:88},(_,i)=>lessonNote('A0').frequency*2**(i/12))
  const bank=await preparePiano(ctx,[...keys,...keys])
  expect(bank.size).toBe(30)
  expect(request).toHaveBeenCalledTimes(30)
  for (const hz of keys){
    expect(pianoKey(ctx,bank,hz,10,1)?.node.buffer).toBeTruthy()
    const [rate,at]=setValueAtTime.mock.lastCall!
    expect(at).toBe(10)
    expect(Math.abs(12*Math.log2(rate))).toBeLessThan(1.001)
  }
})

it('renders the assessment catalog on its existing clock and leaves voice recordings alone',async()=>{
  const {ctx}=hardware()
  vi.stubGlobal('OfflineAudioContext',class {
    createBufferSource=ctx.createBufferSource
    createGain(){return {gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn()}}
    startRendering(){return {rendered:true}}
  })
  for(const src of Object.keys(recordings.quiz)){
    expect(await renderPianoPrompt(ctx,src),src).toEqual({rendered:true})
  }
  expect(await renderPianoPrompt(ctx,'/local-course-assets/solfeo/liam/take.mp3')).toBeNull()
})
