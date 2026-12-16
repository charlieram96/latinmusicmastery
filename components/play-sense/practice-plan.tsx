'use client'

import { Repeat2 } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import type { Plan } from '@/lib/play-sense/practice'

const cues = {
  en: { input:'Check your input before repeating. No hits reached the microphone.', pulse:'Count the beat aloud, then add the notes between beats.', timing:'Play with the click and keep each attack evenly spaced.', aim:'Find the right key or drum first. Add the pulse on the next pass.', space:'Leave each rest silent. Make one clear attack per note.', steady:'Repeat at this tempo and keep the same feel through the last beat.' },
  es: { input:'Revisa el micrófono antes de repetir. No se detectaron golpes.', pulse:'Cuenta en voz alta y luego añade las notas entre pulsos.', timing:'Toca con el metrónomo y mantén los ataques regulares.', aim:'Encuentra primero la tecla o el tambor. Añade el pulso en la próxima vuelta.', space:'Respeta los silencios. Toca una sola vez por nota.', steady:'Repite al mismo tempo y mantén el pulso hasta el final.' },
}
export function PracticePlan({ plan, onStart, full, name }: {plan:Plan; onStart?:()=>void; full?:boolean; name?:string}) {
  const es = useTranslation().locale === 'es'
  return <div className="my-3 flex flex-wrap items-center gap-3 rounded-xl border border-primary/25 bg-primary/[.06] p-4 text-left text-foreground">
    <div className="min-w-0 flex-[1_1_16rem]">
      <p className="mb-1 text-xs font-semibold text-primary">{name || (es ? 'Práctica sugerida' : 'Suggested practice')}</p>
      {plan.reason !== 'input' && <strong className="text-sm tabular-nums">{es ? 'Compás' : 'Measure'} {plan.measure} · {plan.bpm} BPM · {plan.repeats} {es ? 'vueltas' : 'repeats'}</strong>}
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{cues[es ? 'es' : 'en'][plan.reason]}</p>
    </div>
    {onStart && plan.reason !== 'input' && <Button size="sm" type="button" onClick={onStart}><Repeat2 size={15} />
      {full ? (es ? 'Ejercicio a este tempo' : 'Full exercise at this tempo') : (es ? 'Practicar compás' : 'Start drill')}</Button>}
  </div>
}
