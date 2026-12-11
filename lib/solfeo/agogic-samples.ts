import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {lessonNote} from './notes'

// Teaching realizations, not prescribed ratios or durations.
// Trinity: https://www.trinitycollege.com/resource/?id=785
// Rubato context: https://www.mcg.uva.nl/mmm-2003/papers/mmm-21/mmm-21.html
const ramp=(a:number,b:number,n=16)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
const four=(n:number)=>Array(4).fill(n) as number[]
export const AGOGIC_REFERENCES=[
 ['♩ = 100 → ♩ = 130','Aumenta en cada pulso.','Increases on each beat.'],
 ['♩ = 100 → ♩ = 70','Disminuye en cada pulso.','Decreases on each beat.'],
 ['♩ = 100 → ♩ = 70','Aquí se demuestra como ritardando; no exige frenar más.','Shown like ritardando here; it does not require stronger slowing.'],
 ['♩ = 100 → ♩ = 70','Ejemplo elegido: 100 → 70 BPM al comenzar el segundo compás; ritenuto no prescribe estas cifras.','Chosen example: 100 → 70 BPM at measure two; ritenuto does not prescribe these numbers.'],
 ['♩ ≈ 100 ↗ 112 ↘ 88 → 100','Flexibilidad de frase ilustrativa; no es una oscilación obligatoria ni un metrónomo estricto.','Illustrative phrase flexibility, not mandatory oscillation or a strict metronome.'],
 ['♩ = 100 → ♩ = 120','Más movimiento desde el segundo compás.','More movement from measure two.'],
 ['♩ = 100 → ♩ = 80','Ejemplo elegido: 100 → 80 BPM desde el segundo compás; meno mosso no prescribe estas cifras.','Chosen example: 100 → 80 BPM from measure two; meno mosso does not prescribe these numbers.'],
 ['♩ = 100 → 70 → ♩ = 100','Tras ralentizar, recupera el tempo anterior en el tercer compás.','After slowing, restores the previous tempo in measure three.'],
 ['♩ = 100 → 120 → 80 → ♩ = 100','El cuarto compás recupera el tempo inicial, no el último tempo diferente.','Measure four restores the initial tempo, not the last different tempo.'],
 ['♩ = 100 → 𝄐 → ♩ = 100','Sostiene el sonido al final del segundo compás durante el equivalente a ocho tiempos (dos compases de 4/4), con el clic suspendido. Esta duración es ilustrativa, no una regla del calderón.','Holds the sound at the end of measure two for the equivalent of eight beats (two 4/4 measures), with the click suspended. This duration is illustrative, not a fermata rule.'],
 ['♩ = 100 · respiración · ♩ = 100','El sonido se separa antes del tercer compás; aquí el clic sigue regular. Respira sin añadir un tiempo.','Sound separates before measure three; the click stays regular here. Breathe without adding a beat.'],
 ['♩ = 100 → // → ♩ = 100','Después del segundo compás se interrumpen sonido y clic; luego se retoma. Pausa ilustrativa.','After measure two, sound and click pause, then resume. Illustrative pause.'],
] as const

export function agogicSample(index:number):{score:BookAudio;tempos:number[]}{
 const patterns=[ramp(100,130),ramp(100,70),ramp(100,70),[...four(100),...Array(12).fill(70)],
 [100,103,107,112,110,106,100,94,90,88,90,94,97,99,100,100],
 [...four(100),...Array(12).fill(120)],[...four(100),...Array(12).fill(80)],
 [...four(100),...ramp(100,70,4),...Array(8).fill(100)],
 [...four(100),...four(120),...four(80),...four(100)],
 Array(16).fill(100),Array(16).fill(100),Array(16).fill(100)]
 const tempos:number[]=patterns[index]??patterns[0]
 let elapsed=0
 const pulses=tempos.map((bpm,i)=>{
  const pulse={start:elapsed,beat:i%4+1,beatsPerBar:4,beatSeconds:60/bpm}
  elapsed+=pulse.beatSeconds+(i===7?(index===9?7*pulse.beatSeconds:index===11?1.2:0):0)
  return pulse
 })
 const events:BookAudio['events']=index>=9?pulses.map((p,i)=>({
  pitch:'C5',frequency:lessonNote('C5').frequency,visualIndex:i,start:p.start,gain:.12,
  duration:index===9&&i===7?8*p.beatSeconds-.02:index===10&&i===7?.24:p.beatSeconds*.85,
 })):[]
 return {tempos,score:{bpm:tempos[0],authoredTempo:true,duration:elapsed,pulses,events}}
}
