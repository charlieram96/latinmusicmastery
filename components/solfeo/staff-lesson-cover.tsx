'use client'
import { useTranslation } from '@/components/language-provider'
import {AppleNote} from '@/components/solfeo-kids/apple-note'
import { GardenFrame } from '@/components/solfeo-kids/first-garden'
import { LessonStartCard } from '@/components/playsense-studio/shared/lesson-start-card'
import { Button } from '@/components/ui/button'
import { Play } from 'lucide-react'

export function StaffLessonCover({ kids, code, onStart }: { kids: boolean; code: string; onStart: () => void }) {
  const { locale } = useTranslation()
  const es = locale === 'es'
  const title = es ? 'Pentagrama, líneas y espacios' : 'Staff, lines and spaces'
  const action = es ? 'Empezar lección' : 'Start lesson'
  if (kids) return <GardenFrame title={title}
    detail={es ? '¡Descubramos las cinco líneas y los cuatro espacios de la música!' : 'Let’s discover music’s five lines and four spaces!'}
    mascotMessage={es ? '¡Ven conmigo! Vamos a mirar, contar y descubrir, paso a paso.' : 'Come with me! Let’s look, count and discover, step by step.'}>
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 rounded-3xl bg-card/80 p-6 text-center">
      <svg viewBox="0 0 240 120" className="w-full max-w-64" role="img" aria-label={es ? 'Cinco líneas para explorar' : 'Five lines to explore'}>
        {['#f3a1b4','#f4c778','#8bc9b3','#91b9e8','#baa1df'].map((color, i) => <path key={color} d={`M20 ${20 + i * 20} H220`} stroke={color} strokeWidth="5" strokeLinecap="round" />)}
        {Array.from({length:9},(_,i)=><AppleNote key={i} x={34+21*i} y={100-i*10} size={i%2?16:19} variant={i}/>)}
      </svg>
      <p>{es ? 'Mira y cuenta conmigo. Tú decides cuándo empezar.' : 'Look and count with me. Start when you’re ready.'}</p>
      <Button onClick={onStart}><Play size={18} className="mr-2" />{action}</Button>
    </div>
  </GardenFrame>
  return <LessonStartCard inFlow showAction title={title} label={(es ? 'SOLFEO APLICADO · CLASE ' : 'APPLIED SOLFEGE · LESSON ') + code} instructor="Raffy Pérez"
    detail={es ? 'Lee, escucha y comprende. Avanza una página a la vez, a tu ritmo.' : 'Read, listen and understand. Turn one page at a time, at your own pace.'}
    pills={es ? ['Escucha', 'Lectura', 'Precisión'] : ['Listen', 'Read', 'Precision']} action={action} onStart={onStart} />
}
