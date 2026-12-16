'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AudioLines, ArrowRight } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { usePracticeLog } from '@/components/learning-progress/practice-log'
import { getInstrumentLabel } from '@/lib/play-sense/exercise-utils'
import { instrumentLabel } from '@/lib/i18n/instruments'
import { summarizePractice, type PracticeTake } from '@/lib/play-sense/practice'
import { PracticePlan } from '@/components/play-sense/practice-plan'

export type SavedAttempt = { created_at:string | null; accuracy:number | null; max_combo:number | null }

function destination({id,location}:PracticeTake) {
  const enc = encodeURIComponent
  if (!location) return '/dashboard/play-sense?song=' + enc(id)
  return '/dashboard/course/'+enc(location.course)+'/class/'+enc(location.lesson)+'?itemId='+enc(location.item)+'&part=exercise'
}

function Trend({ takes }: { takes:PracticeTake[] }) {
  const recent = takes.slice(0,12).reverse()
  const x = (i:number) => 5 + i*150/Math.max(1,recent.length-1)
  const y = (t:PracticeTake) => 39 - t.accuracy*.34
  return <svg className="h-11 w-40 max-w-full text-primary" viewBox="0 0 160 44" aria-hidden>
    <path d="M5 39H155M5 22H155M5 5H155" stroke="currentColor" opacity=".2" strokeDasharray="3 3" />
    <polyline points={recent.map((t,i)=>[x(i),y(t)].join(',')).join(' ')} stroke="currentColor" strokeWidth="2" fill="none" />
    {recent.map((t,i)=><circle key={i} cx={x(i)} cy={y(t)} r="3" fill="currentColor"/>)}
  </svg>
}

export function PracticeInsights({ saved }: {saved:SavedAttempt[] | null}) {
  const { locale } = useTranslation()
  const es = locale === 'es'
  const { takes,temporary } = usePracticeLog()
  const [filter,setFilter] = useState('')
  const instruments = Array.from(new Set(takes.map(t=>t.instrument)))
  const selected = instruments.includes(filter) ? filter : instruments[0]
  const groups = summarizePractice(takes.filter(t=>t.instrument === selected))
  const first = groups.find(g=>!g.secure)
  const label = (value:string)=>instrumentLabel(getInstrumentLabel(value),locale)
  const date = new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
  return <section aria-labelledby="practice-insights" className="mt-8 rounded-xl border border-border bg-card p-5 shadow-card">
    <div className="flex flex-wrap items-center gap-3">
      <AudioLines className="text-primary" size={20} aria-hidden/>
      <h2 className="text-base font-semibold" id="practice-insights">PlaySense · {es?'Mi práctica':'My practice'}</h2>
      {instruments.length>0 && <select aria-label={es?'Instrumento':'Instrument'} className="max-w-full rounded-lg border bg-background px-3 py-2 text-sm" value={selected} onChange={e=>setFilter(e.target.value)}>
        {instruments.map(key=><option value={key} key={key}>{label(key)}</option>)}
      </select>}
    </div>
    {groups.length ? <>
      <p className="mt-4 text-sm"><strong>{groups.filter(g=>g.secure).length} / {groups.length}</strong> {es?'ejercicios dominados · 90 % o más en las tres últimas tomas al mismo tempo.':'exercises mastered · 90% or higher on the last three takes at the same tempo.'}</p>
      {first && <div className="mb-4">
        <PracticePlan name={(es?'Sigue con ':'Practice next · ')+first.latest.title} plan={first.latest.plan} />
        <Link className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline" href={destination(first.latest)}>{es?'Abrir ejercicio':'Open exercise'} <ArrowRight size={15}/></Link>
      </div>}
      <p className="my-3 text-xs leading-relaxed text-muted-foreground">{es?'Solo tomas completas en este dispositivo. El cambio de precisión compara el mismo tempo. Menos variación en milisegundos indica un pulso más estable.':'Full takes on this device. Accuracy changes compare the same tempo. Lower timing spread in milliseconds means a steadier pulse.'}</p>
      <div className="max-h-96 divide-y overflow-auto rounded-lg border px-3">
      {groups.map(({takes:history,latest,delta,secure})=>
        <details key={JSON.stringify([latest.id,latest.location,selected])}>
          <summary className="cursor-pointer py-3 text-sm">
            <span className="font-semibold [overflow-wrap:anywhere]">{latest.title}</span>{secure && <span className="ml-2 text-xs text-success">{es?'Dominado':'Mastered'}</span>}
            <span className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs tabular-nums">
              <Trend takes={history}/>
              <strong className="text-lg">{Math.round(latest.accuracy)}%</strong>
              {delta!==null && <span>{delta>0?'+':''}{Number(delta.toFixed(1))} {es?'puntos':'pts'}</span>}
              <span>{latest.bpm} BPM</span>
              <span>{es?'Variación':'Spread'} {latest.spread===null?'—':latest.spread+' ms'}</span>
              <span>{es?'Mejor':'Best'} {Math.round(Math.max(...history.map(t=>t.accuracy)))}%</span>
            </span>
          </summary>
          <Link href={destination(latest)} className="text-sm font-semibold text-primary hover:underline">{es?'Abrir ejercicio':'Open exercise'}</Link>
          <ol className="my-3 divide-y text-xs tabular-nums">{history.map((t,i)=><li key={i} className="flex flex-wrap gap-x-4 gap-y-1 py-2"><span>{date.format(t.at)}</span><strong>{Math.round(t.accuracy)}%</strong><span>{t.bpm} BPM</span><span>{t.spread===null?'—':t.spread+' ms'}</span><span>{t.played} / {t.played+t.missed} {es?'notas':'notes'}</span></li>)}</ol>
        </details>)}
      </div>
    </> : <p className="mt-3 text-sm text-muted-foreground">{es?'Completa un ejercicio de PlaySense para ver tu precisión, pulso y próxima práctica en este dispositivo.':'Finish a PlaySense exercise to see your accuracy, timing and next practice on this device.'} <Link href="/dashboard/play-sense" className="font-semibold text-primary hover:underline">{es?'Practicar':'Start practicing'}</Link></p>}
    {temporary && <p role="status" className="mt-3 text-sm">{es?'Almacenamiento local no disponible. Las nuevas tomas solo se guardan durante esta sesión.':'Device storage unavailable. New takes are kept for this session only.'}</p>}
    {saved===null ? <p className="mt-3 text-xs">{es?'No se pudieron cargar los intentos de tu cuenta.':'Account attempts could not be loaded.'}</p> : saved.length>0 && <details className="mt-4 border-t pt-3 text-xs">
      <summary className="cursor-pointer font-semibold">{es?'Últimos intentos en tu cuenta, incluidos los parciales':'Recent account attempts, including partials'}</summary>
      <ol className="mt-2 max-h-56 divide-y overflow-auto">{saved.map((take,i)=><li key={i} className="flex flex-wrap gap-3 py-2 tabular-nums"><span>{take.created_at ? date.format(new Date(take.created_at)) : '—'}</span><strong>{take.accuracy===null?'—':Math.round(take.accuracy)+'%'}</strong><span>{es?'Racha':'Combo'} {take.max_combo ?? '—'}</span></li>)}</ol>
    </details>}
  </section>
}
