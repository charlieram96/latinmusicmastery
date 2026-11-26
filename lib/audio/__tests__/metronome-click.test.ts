import {it,expect,vi} from 'vitest'
import fs from 'node:fs'
import {configureMetronomeClick,metronomeSample,METRONOME_CLICK} from '../metronome-click'
it('uses the approved lesson pitch and envelope for live clicks',()=>{
 const osc={type:'',frequency:{value:0}},gain={gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()}}
 configureMetronomeClick(osc as unknown as OscillatorNode,gain as unknown as GainNode,3,true,.08)
 expect(osc).toEqual({type:'sine',frequency:{value:1400}})
 expect(gain.gain.linearRampToValueAtTime.mock.calls).toEqual([[.08,3.008],[0,3.04]])
 expect(metronomeSample(0)).toBe(0);expect(metronomeSample(METRONOME_CLICK.duration)).toBe(0)
})
it.each(['module-one-exam-meter.wav','duration-subdivision-16.wav'])('renders the same clicks in %s without moving the count-in',file=>{
 const wav=fs.readFileSync('public/local-course-assets/'+file),rate=wav.readUInt32LE(24),peak=file.startsWith('module')?.5:.45
 for(let beat=0;beat<4;beat++)for(let i=0;i<rate*.04;i+=17){const actual=wav.readInt16LE(44+(beat*rate+i)*2)/32767;expect(actual).toBeCloseTo(peak*metronomeSample(i/rate,beat===0),4)}
 expect(wav.readInt16LE(44+Math.round(rate*.1)*2)).toBe(0)
})
