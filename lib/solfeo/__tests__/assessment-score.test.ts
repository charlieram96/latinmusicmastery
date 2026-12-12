import { describe, it, expect, vi } from 'vitest'
import { assessmentScore, imagePiano } from '../assessment-score'
import { assessmentVoice } from '../vocal-playback'

vi.mock('../aurielle-recordings.json',()=>({
  default: {
    keys:['0123456789abcdef'], lessons:['local-solfeo-m03-c01'],
    quiz:{'staff.svg':'0123456789abcdef','missing.wav':'badaudio'},
    images:{'staff.svg':[80,3,3,[['Bb4',0,1,.17],['A4',2,1,.17]]]}
  }
}))

describe('sung question engravings',()=>{
  it('only enables matching published takes',()=>{
    expect(assessmentVoice('staff.svg')).toBe('/local-course-assets/solfeo/aurielle/0123456789abcdef.mp3')
    expect(assessmentVoice('staff.svg','liam')).toBe('/local-course-assets/solfeo/liam/0123456789abcdef.mp3?v=grave1')
    expect(assessmentVoice('missing.wav')).toBeNull()
    expect(assessmentVoice('missing.wav','liam')).toBeNull()
    expect(assessmentScore('signature.svg')).toBeUndefined()
    expect(assessmentScore('staff.svg')?.slice(0,2)).toEqual([80,3])
  })
  it('preserves registers, flats, silences, duration and original pitches in piano mode',()=>{
    const sampleRate=24000
    const ctx={sampleRate,createBuffer:(_:number,length:number)=>{
      const data=new Float32Array(length)
      return {getChannelData:()=>data}
    }} as unknown as AudioContext
    expect(imagePiano(ctx,'other.svg')).toBeNull()
    const samples=imagePiano(ctx,'staff.svg')!.getChannelData(0)
    expect(samples.length).toBe(sampleRate*3)
    const frequency=(from:number)=>{
      const slice=samples.slice(from*sampleRate,(from+1)*sampleRate)
      return slice.filter((n,i)=>n>0 && slice[i-1]<=0).length
    }
    expect(Math.abs(frequency(0)-466.164)).toBeLessThan(1)
    expect(frequency(1)).toBe(0)
    expect(frequency(2)).toBe(440)
  })
})
