import {describe, expect, it, vi} from 'vitest'
import {mpm, MPM_DEFAULTS} from '../../tuner/pitch-engine'
import {lessonNote} from '../notes'
import {earSampleRate, earTimbres, pickEarTimbre, playEarTimbre, renderEarTone} from '../ear-timbres'

describe('local ear-training sound bank', () => {
  it('has distinct bilingual presets and obeys concert-pitch limits', () => {
    expect(new Set(earTimbres.map(p => p.id)).size).toBe(25)
    for (const p of earTimbres) {
      expect(p.min).toBeLessThan(p.max)
      expect(p.es && p.en && p.familyEs && p.familyEn).toBeTruthy()
    }
    const candidates = [lessonNote('Db4').midi, lessonNote('B5').midi]
    for (let i = 0; i < 50; i++) {
      const pick = pickEarTimbre(candidates, 'grand')
      const choice = earTimbres.find(p => p.id === pick)!
      expect(choice).toBeDefined()
      expect(choice.id).not.toBe('grand')
      expect(choice.familyEn).not.toBe('Waveforms')
      expect(choice.min).toBeLessThanOrEqual(candidates[0])
      expect(choice.max).toBeGreaterThanOrEqual(candidates[1])
    }
  })

  it('keeps the target pitch over a chromatic octave for every model', () => {
    for (const name of ['C4','C#4','D4','Eb4','E4','F4','F#4','G4','Ab4','A4','Bb4','B4','C5']) {
      const {frequency} = lessonNote(name)
      for (const {id} of earTimbres) {
        const samples = renderEarTone(id,frequency,.35)
        const start = Math.round(.115*earSampleRate)
        const pitch = mpm(samples.subarray(start,start+MPM_DEFAULTS.bufferSize),earSampleRate,60,1300,.93)
        expect(pitch, id+name).toBeTruthy()
        const cents = 1200*Math.log2(pitch!.hz/frequency)
        expect(Math.abs(cents), id+name).toBeLessThan(3)
      }
    }
  })

  it('renders bounded, distinct signals with silent edges and deterministic spelling', () => {
    const note = lessonNote('F#4')
    const signals = earTimbres.map(({id}) => {
      const samples = renderEarTone(id, note.frequency, .16)
      expect(samples).toEqual(renderEarTone(id, lessonNote('Gb4').frequency,.16))
      expect(samples).toHaveLength(earSampleRate*.16)
      expect(Math.abs(samples[0])).toBe(0)
      expect(Math.abs(samples[samples.length-1])).toBe(0)
      expect(Math.max(...samples.map(Math.abs))).toBeCloseTo(1)
      return Array.from(samples.slice(600,638)).join(',')
    })
    expect(new Set(signals).size).toBe(earTimbres.length)
  })

  it('routes through the supplied audio bus at the requested gain with a stoppable source', () => {
    const source = {start:vi.fn(),connect:vi.fn(),disconnect:vi.fn(),onended:()=>{}}
    const level = {gain:{value:0},connect:vi.fn(),disconnect:vi.fn()}
    const bus = {} as AudioNode
    const createBuffer = vi.fn(()=>({copyToChannel:vi.fn()}))
    const context = {createBuffer,createBufferSource:()=>source,createGain:()=>level} as unknown as AudioContext
    expect(playEarTimbre(context,bus,'flute',lessonNote('C4').frequency,7,.5,.14)).toEqual([source])
    expect(createBuffer).toHaveBeenCalledWith(1,earSampleRate*.5,earSampleRate)
    expect(source.start).toHaveBeenCalledWith(7)
    expect(source.connect).toHaveBeenCalledWith(level)
    expect(level.gain.value).toBe(.14)
    expect(level.connect).toHaveBeenCalledWith(bus)
    source.onended()
    expect(source.disconnect).toHaveBeenCalled()
    expect(level.disconnect).toHaveBeenCalled()
    expect(playEarTimbre(context,bus,'flute',0,7,.5,.14)).toEqual([])
  })
})
