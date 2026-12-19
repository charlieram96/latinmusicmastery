import {expect,it} from 'vitest'
import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {balanceRecording,dynamics,expressiveScore} from '../expressive-playback'
import {expressionPrompt,balancePrompt} from '../assessment-score'
import {assessmentVoice} from '../vocal-playback'
import {performanceKey} from '../aurielle'
import {agogicSample} from '../agogic-samples'
import {bookAudioTimeline} from '../book-audio-timeline'

function score(gains:number[]):BookAudio {
  return {duration:gains.length,bpm:60,dynamicGainCeiling:.6,readingDurations:[4],
    events:gains.map((gain,i)=>({gain,start:i,duration:.94,visualIndex:i,pitch:'C4',frequency:261.63}))}
}
const ctx={createBuffer:(_:number,n:number,rate:number)=>{
  const data=new Float32Array(n)
  return {sampleRate:rate,length:n,numberOfChannels:1,duration:n/rate,getChannelData:()=>data}
}} as unknown as BaseAudioContext
const rms=(a:Float32Array)=>Math.sqrt(a.reduce((sum,x)=>sum+x*x,0)/a.length)
const db=(n:number)=>20*Math.log10(n)

it('separates every written level and preserves the recorded performance key',()=>{
  const source=score([-21,-15,-10,-5,0,6,9,12].map(d=>.14*10**(d/20)))
  const key=performanceKey(source)
  const levels=expressiveScore(source).events.map(e=>e.gain)
  Object.values(dynamics).forEach((level,i)=>expect(levels[i]).toBeCloseTo(level,6))
  for(let i=1;i<levels.length;i++)expect(levels[i]/levels[i-1]).toBeGreaterThan(1.35)
  expect(db(levels[5]/levels[2])).toBeCloseTo(18,0)
  expect(performanceKey(source)).toBe(key)
})

it('keeps rests, clicks, the attack and the sustained dynamic distinct',()=>{
  const source=score([0,.14*10**(.3),.14])
  source.events[1].gainAfterAttack=.14*10**(-.5)
  source.events[2].pitch='click'
  const [rest,fp,click]=expressiveScore(source).events
  expect(rest.gain).toBe(0)
  expect(fp.gain).toBeCloseTo(dynamics.f)
  expect(fp.gainAfterAttack).toBeCloseTo(dynamics.p)
  expect(click.gain).toBe(.14)
})

it('shapes repertoire and manual wedges while leaving unmarked scores alone',()=>{
  for(const [gains,repertoire] of [[[.085,.12,.16,.21],true],[[.07,.12,.17,.27],false]] as const){
    const source={...score([...gains]),dynamicGainCeiling:undefined,repertoire}
    const levels=expressiveScore(source).events.map(e=>e.gain)
    expect(levels[0]).toBeCloseTo(dynamics.p)
    expect(levels.at(-1)).toBeCloseTo(dynamics.f)
    expect(levels.every((g,i)=>!i||g>levels[i-1])).toBe(true)
  }
  const plain={...score([.17,.17]),dynamicGainCeiling:undefined}
  expect(expressiveScore(plain)).toBe(plain)
})

it('restores a gradual crescendo on equalized and already expressive takes without editing the original',()=>{
  for(const amplitudes of [[.15,.15,.15,.15],[.03,.07,.13,.28]]){
    const input=ctx.createBuffer(1,4000,1000)
    amplitudes.forEach((level,i)=>input.getChannelData(0).fill(level,i*1000,(i+1)*1000))
    const result=balanceRecording(ctx,input,score([.024,.048,.096,.192]).events)
    const values=amplitudes.map((_,i)=>rms(result.getChannelData(0).slice(i*1000+100,(i+1)*1000)))
    expect(db(values[3]/values[0])).toBeCloseTo(18,0)
    expect(result.duration).toBe(input.duration)
    expect(input.getChannelData(0)[0]).toBeCloseTo(amplitudes[0])
    expect(values.every((v,i)=>!i||v>values[i-1])).toBe(true)
  }
})

it('uses two distinct levels for the A/B quiz and exam on both voices and piano',()=>{
  const src='/local-course-assets/solfeo/reading-expression/expression-1-2.wav'
  const notes=expressionPrompt(src)!
  expect(notes[0].gain).toBe(dynamics.mf)
  expect(notes.find(n=>n.start===12.8)?.gain).toBe(dynamics.f)
  for(const url of [src,assessmentVoice(src,'aurielle')!,assessmentVoice(src,'liam')!]){
    const input=ctx.createBuffer(1,25600,1000)
    input.getChannelData(0).fill(.15)
    const output=balancePrompt(ctx as AudioContext,url,input).getChannelData(0)
    expect(output[13500]/output[700]).toBeCloseTo(2)
  }
})

it('keeps the written accelerando, ritardando and return synchronized after a BPM change',()=>{
  for(const i of [0,1,7]){
    const {score,tempos}=agogicSample(i)
    const {clicks}=bookAudioTimeline(expressiveScore(score),80)
    tempos.slice(0,-1).forEach((bpm,j)=>expect(clicks[j+5].start-clicks[j+4].start).toBeCloseTo(60/(bpm*.8)))
  }
})
