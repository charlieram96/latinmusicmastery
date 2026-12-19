import {expect,it} from 'vitest'
import {prepareVoice} from '../straight-voice'
import {lessonNote} from '../notes'
import map from '../voice-map.json'
import takes from '../aurielle-recordings.json'
import favorites from '../../solfeo-kids/favorite-takes.json'

const rate=24000
const url=(voice:string,key:string)=>'/local-course-assets/solfeo/'+voice+'/'+key+'.mp3?v=test'
const buffer=(data:Float32Array)=>({sampleRate:rate,length:data.length,numberOfChannels:1,getChannelData:()=>data}) as unknown as AudioBuffer
function singing(f:number){
  let phase=0
  return Float32Array.from({length:rate*3},(_,i)=>{
    const t=i/rate
    phase+=2*Math.PI*f/rate*(1-.16*Math.max(0,1-t*2)-.11*Math.max(0,t-2)+.015*Math.sin(33*t))
    return .14*Math.sin(phase)+.035*Math.sin(2*phase)
  })
}
function frequency(data:Float32Array,from:number){
  const crossings:number[]=[]
  for(let i=from;i<from+2400;i++){
    if(data[i]<0&&data[i+1]>=0)crossings.push(i-data[i]/(data[i+1]-data[i]))
  }
  return rate*(crossings.length-1)/(crossings[crossings.length-1]-crossings[0])
}

it('covers the full released bank, including children’s songs and neutral takes',()=>{
  expect(Object.keys(map.phrases).sort()).toEqual([...new Set([...takes.keys,...favorites])].sort())
  for(const [name,[key]] of Object.entries(takes.cues)){
    if(name.startsWith('la/'))expect(map.phrases[key as keyof typeof map.phrases]).not.toMatch(/,[13]( |$)/)
  }
})
it.each(['aurielle','liam'])('softens the 7.1 scoop and falling ending while preserving the original vibrato in %s',voice=>{
  const f=lessonNote('B4').frequency/(voice==='liam'?2:1)
  const data=singing(f)
  expect(frequency(data,240)).toBeLessThan(.9*f)
  const before=data.slice()
  const original=buffer(data)
  expect(prepareVoice(original,url(voice,String(takes.cues['la/71'][0])))).toBe(original)
  for(const from of [240,69000]){
    const cents=(x:Float32Array)=>Math.abs(1200*Math.log2(frequency(x,from)/f))
    expect(cents(data)).toBeLessThan(cents(before)*.72)
    expect(cents(data)).toBeGreaterThan(8)
  }
  expect(data.subarray(7200,67000).every((v,i)=>v===before[i+7200])).toBe(true)
})
it.each(['aurielle','liam'])('restores the s only on sung Sol, never the hidden G in %s',voice=>{
  const f=lessonNote('G4').frequency/(voice==='liam'?2:1)
  const voiced=singing(f),neutral=voiced.slice()
  prepareVoice(buffer(voiced),url(voice,String(takes.cues.G4[0])))
  prepareVoice(buffer(neutral),url(voice,String(takes.cues['la/67'][0])))
  const noise=(a:Float32Array)=>a.slice(200,900).reduce((sum,x,i)=>sum+(x-a[i+201])**2,0)
  expect(noise(voiced)).toBeGreaterThan(5*noise(neutral))
  expect(noise(voiced.subarray(3000))).toBeCloseTo(noise(neutral.subarray(3000)),5)
})
it('leaves explicit glissandi, chords, external audio and piano intact',()=>{
  const input=singing(300)
  const skipped=Object.entries(map.phrases).filter(([,s])=>s.split(' ').every(row=>row.endsWith(',2')))
  expect(skipped.length).toBeGreaterThan(2)
  for(const src of [url('piano','other'),'/preview.mp3',...skipped.map(([key])=>url('liam',key))]){
    const data=input.slice()
    prepareVoice(buffer(data),src)
    expect(data.every((v,i)=>v===input[i])).toBe(true)
  }
})
