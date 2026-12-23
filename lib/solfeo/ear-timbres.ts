import { lessonNote } from './notes'

/** Concert-pitch registers. The picker never transposes a note to fit a preset. */
const families = {
  keys: ['Teclados', 'Keyboards'],
  strings: ['Cuerdas frotadas', 'Bowed strings'],
  plucked: ['Cuerdas pulsadas', 'Plucked strings'],
  winds: ['Maderas', 'Woodwinds'],
  sax: ['Saxofones', 'Saxophones'],
  brass: ['Metales', 'Brass'],
  mallets: ['Percusión afinada', 'Tuned percussion'],
  waves: ['Ondas', 'Waveforms'],
} as const

// Original additive models, not samples. Harmonic amplitudes are relative to
// the fundamental. Decay is in seconds to 1/e; upper partials fade faster.
// Tuned bars and electric tines have non-harmonic modes as well.
type Profile = {
  attack: number
  release: number
  decay: number
  amplitudes: number[]
  ratios?: number[]
  noise?: number
  shimmer?: number
  stiffness?: number
}

function instrument(id:string, family:keyof typeof families, es:string, en:string,
  low:string, high:string, profile:Profile) {
  const [familyEs, familyEn] = families[family]
  return {
    id, es, en, familyEs, familyEn, min:lessonNote(low).midi, max:lessonNote(high).midi,
    family, profile,
  }
}

const presets = [
  instrument('grand','keys','Piano de cola','Grand piano','A0','C8',{
    attack:.004,release:.09,decay:1.55,noise:.065,stiffness:.00011,
    amplitudes:[1,.66,.46,.23,.28,.13,.08,.025,.09,.072,.04,.022,.02,.013],
  }),
  instrument('electric','keys','Piano eléctrico','Electric piano','E1','E7',{
    attack:.005,release:.105,decay:1.28,shimmer:4.3,
    amplitudes:[1,.21,.06,.14,.048,.022],ratios:[1,2,3,4.01,6.1,10.01],
  }),
  instrument('organ','keys','Órgano','Organ','C2','C7',{
    attack:.012,release:.03,decay:0,amplitudes:[1,.81,.44,.04,.025,.42,.013,.32],
  }),
  instrument('violin','strings','Violín','Violin','G3','E7',{
    attack:.061,release:.09,decay:0,noise:.08,shimmer:5.6,
    amplitudes:[1,.77,.46,.51,.31,.24,.11,.17,.28,.23,.14,.11,.076,.055,.043,.038,.031,.024],
  }),
  instrument('viola','strings','Viola','Viola','C3','E6',{
    attack:.074,release:.1,decay:0,noise:.07,shimmer:5.2,
    amplitudes:[1,.94,.55,.38,.22,.12,.25,.19,.26,.12,.074,.051,.039,.03,.026],
  }),
  instrument('cello','strings','Violonchelo','Cello','C2','G5',{
    attack:.081,release:.13,decay:0,noise:.063,shimmer:5,
    amplitudes:[1,.63,.81,.24,.49,.23,.14,.24,.1,.056,.063,.031,.025,.017],
  }),
  instrument('bass','strings','Contrabajo','Double bass','E1','C4',{
    attack:.099,release:.15,decay:0,noise:.044,shimmer:4.2,
    amplitudes:[1,.89,.67,.52,.39,.21,.13,.07,.065,.04,.039,.024],
  }),
  instrument('guitar','plucked','Guitarra acústica','Acoustic guitar','E2','B5',{
    attack:.003,release:.09,decay:.87,noise:.095,stiffness:.00006,
    amplitudes:[1,.81,.55,.25,.084,.03,.17,.17,.082,.058,.035,.023,.019],
  }),
  instrument('harp','plucked','Arpa','Harp','C1','G7',{
    attack:.008,release:.16,decay:1.63,noise:.042,stiffness:.0001,
    amplitudes:[1,.18,.26,.059,.15,.04,.073,.023,.048,.01,.02],
  }),
  instrument('flute','winds','Flauta','Flute','C4','C7',{
    attack:.046,release:.085,decay:0,noise:.11,shimmer:5.1,
    amplitudes:[1,.14,.063,.023,.008,.005],
  }),
  instrument('clarinet','winds','Clarinete','Clarinet','D3','C7',{
    attack:.041,release:.067,decay:0,noise:.038,
    amplitudes:[1,.052,.59,.036,.25,.032,.12,.017,.044,.009,.013],
  }),
  instrument('oboe','winds','Oboe','Oboe','Bb3','A6',{
    attack:.038,release:.062,decay:0,noise:.055,shimmer:5.8,
    amplitudes:[1,.64,.95,.78,.56,.31,.17,.15,.086,.076,.036,.026],
  }),
  instrument('bassoon','winds','Fagot','Bassoon','Bb1','E5',{
    attack:.06,release:.09,decay:0,noise:.045,
    amplitudes:[1,.49,.65,.87,.53,.28,.081,.039,.023,.017],
  }),
  instrument('soprano-sax','sax','Saxofón soprano','Soprano saxophone','Ab3','E6',{
    attack:.036,release:.061,decay:0,noise:.073,shimmer:5.5,
    amplitudes:[1,.88,.27,.44,.34,.17,.28,.13,.076,.049,.038,.028],
  }),
  instrument('alto-sax','sax','Saxofón alto','Alto saxophone','Db3','Ab5',{
    attack:.048,release:.083,decay:0,noise:.069,shimmer:4.8,
    amplitudes:[1,.72,.38,.59,.25,.4,.12,.064,.036,.027,.012],
  }),
  instrument('trumpet','brass','Trompeta','Trumpet','E3','D6',{
    attack:.029,release:.061,decay:0,noise:.024,
    amplitudes:[1,.92,.86,.63,.48,.41,.33,.21,.14,.104,.081,.058,.037,.025,.02],
  }),
  instrument('trombone','brass','Trombón','Trombone','E2','Bb4',{
    attack:.051,release:.069,decay:0,noise:.029,
    amplitudes:[1,.86,.72,.46,.26,.17,.13,.089,.057,.042,.03,.015],
  }),
  instrument('horn','brass','Trompa','French horn','B1','F5',{
    attack:.084,release:.1,decay:0,noise:.014,
    amplitudes:[1,.62,.31,.15,.083,.047,.025,.012,.008],
  }),
  instrument('tuba','brass','Tuba','Tuba','D1','F4',{
    attack:.089,release:.135,decay:0,noise:.017,
    amplitudes:[1,.79,.36,.26,.17,.092,.068,.047,.032,.015],
  }),
  instrument('vibraphone','mallets','Vibráfono','Vibraphone','F3','F6',{
    attack:.0025,release:.15,decay:1.74,noise:.046,shimmer:4.9,
    amplitudes:[1,.24,.12,.032],ratios:[1,4,10.015,16.94],
  }),
  instrument('marimba','mallets','Marimba','Marimba','C2','C7',{
    attack:.002,release:.085,decay:.45,noise:.12,
    amplitudes:[1,.44,.22,.096],ratios:[1,4,10,18.8],
  }),
  instrument('xylophone','mallets','Xilófono','Xylophone','F4','C8',{
    attack:.0015,release:.04,decay:.22,noise:.18,
    amplitudes:[1,.56,.29,.08],ratios:[1,3,6.03,11.05],
  }),
  instrument('sine','waves','Sinusoidal','Sine','A0','C8',{
    attack:.01,release:.035,decay:0,amplitudes:[1],
  }),
  instrument('triangle','waves','Triangular','Triangle','A0','C8',{
    attack:.01,release:.035,decay:0,
    amplitudes:Array.from({length:31},(_,i)=> i%2 ? 0 : (i%4?-1:1)/(i+1)**2),
  }),
  instrument('square','waves','Cuadrada','Square','A0','C8',{
    attack:.01,release:.035,decay:0,
    amplitudes:Array.from({length:31},(_,i)=> i%2 ? 0 : 1/(i+1)),
  }),
]

export const earTimbres = presets.map(({id,es,en,familyEs,familyEn,min,max})=>({id,es,en,familyEs,familyEn,min,max}))

export function pickEarTimbre(midis:number[], exclude?:string):string {
  const candidates=presets.filter(p=>p.family!=='waves' && midis.every(n=>n>=p.min && n<=p.max))
  const alternatives=candidates.filter(p=>p.id!==exclude)
  const pool=alternatives.length?alternatives:candidates
  return pool[Math.floor(Math.random()*pool.length)]?.id ?? 'sine'
}

export const earSampleRate = 24000

/** Render a mono note for playback or analysis, using its exact supplied pitch.
 * A damped oscillator recurrence avoids evaluating trig functions per sample.
 * Both edges of the envelope are inside the written duration. */
export function renderEarTone(id:string,hz:number,seconds:number,rate=earSampleRate) {
  const preset=presets.find(p=>p.id===id) ?? presets[0]
  const {amplitudes,ratios,attack,release,decay,noise,shimmer,stiffness}=preset.profile
  if (!(hz>0 && hz<rate/2 && seconds>0 && Number.isFinite(seconds))) return new Float32Array(0)
  const samples=new Float32Array(Math.ceil(rate*seconds))
  const voiced=preset.family!=='waves'
  for(let i=0;i<amplitudes.length;i++){
    const ratio=ratios?.[i] ?? i+1
    const frequency=hz*ratio*Math.sqrt(1+(stiffness??0)*(ratio**2-1))
    if(frequency>=rate*.49)break
    if(!amplitudes[i])continue
    const phase=voiced?i*i*2.4:0
    const angle=2*Math.PI*frequency/rate
    const damp=decay?Math.exp(-(1+i*.65)/(decay*rate)):1
    const recur=2*damp*Math.cos(angle)
    const onset=Math.max(1,Math.round(Math.min(attack*(1+i*.066),seconds*.28)*rate))
    let prev=amplitudes[i]*Math.sin(phase-angle)/damp
    let current=amplitudes[i]*Math.sin(phase)
    for(let t=0;t<samples.length;t++){
      samples[t]+=t<onset ? current*t/onset : current
      const next=recur*current-damp*damp*prev
      prev=current
      current=next
    }
  }

  // A short hammer/pluck or a quieter sustained bow/breath component.
  const releaseSamples=Math.max(1,Math.min(release,seconds*.3)*rate)
  const noiseDecay=Math.exp(-1/(.025*rate))
  const noiseFloor=decay?0:.22
  const pulse=shimmer?2*Math.PI*shimmer/rate:0
  const depth=(id==='vibraphone'||id==='electric') ? .14 : .035
  let seed=127, amount=noise??0, peak=0
  for(let t=0;t<samples.length;t++){
    let v=samples[t]
    if(noise){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      v+=(seed/2147483648-1)*(amount+noise*noiseFloor)*Math.min(1,t/(.005*rate))
      amount*=noiseDecay
    }
    if(pulse)v*=1+depth*Math.sin(t*pulse)
    v*=Math.min(1,(samples.length-1-t)/releaseSamples)
    samples[t]=v
    peak=Math.max(peak,Math.abs(v))
  }
  if(peak>0)for(let t=0;t<samples.length;t++)samples[t]/=peak
  return samples
}

export function playEarTimbre(ctx:AudioContext,output:AudioNode,id:string,hz:number,at:number,seconds:number,gain:number):AudioScheduledSourceNode[] {
  if (!(gain>0 && Number.isFinite(gain))) return []
  const samples=renderEarTone(id,hz,seconds)
  if(!samples.length)return []
  const buffer=ctx.createBuffer(1,samples.length,earSampleRate)
  buffer.copyToChannel(samples,0)
  const source=ctx.createBufferSource()
  const level=ctx.createGain()
  source.buffer=buffer
  level.gain.value=gain
  source.connect(level)
  level.connect(output)
  source.onended=()=>{source.disconnect(); level.disconnect()}
  source.start(at)
  return [source]
}
