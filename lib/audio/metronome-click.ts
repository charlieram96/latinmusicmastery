import profile from './metronome-profile.json'
/** Approved click from “Partes de una figura musical”, shared by live and rendered audio. */
export const METRONOME_CLICK = profile
export function configureMetronomeClick(osc:OscillatorNode,gain:GainNode,time:number,accent=false,peak=.08){
 osc.type='sine'
 osc.frequency.value=accent?profile.accentHz:profile.beatHz
 gain.gain.setValueAtTime(0,time)
 gain.gain.linearRampToValueAtTime(peak,time+profile.attack)
 gain.gain.setValueAtTime(peak,time+profile.releaseStart)
 gain.gain.linearRampToValueAtTime(0,time+profile.duration)
}
export function metronomeSample(time:number,accent=false){
 if(time<0||time>=profile.duration)return 0
 const envelope=Math.min(1,time/profile.attack,(profile.duration-time)/(profile.duration-profile.releaseStart))
 return Math.sin(2*Math.PI*(accent?profile.accentHz:profile.beatHz)*time)*envelope
}
