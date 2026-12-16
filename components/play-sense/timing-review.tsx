'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { Activity, ChevronLeft, ChevronRight, Repeat2 } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import type { TimingMeasure, TimingReview as Review } from '@/lib/play-sense/timing-review'
import type { EventResult, ExerciseEvent } from '@/lib/play-sense/types'
import { TIMBAL_SETUP, timbalLaneId } from '@/lib/play-sense/timbal-setup'
import { midiToNoteName } from '@/lib/play-sense/pitch-utils'
import './timing-review.css'

const labels = {
  en: { early: 'Early', on_time: 'On time', late: 'Late', miss: 'Missed', unknown: 'Untimed',
    perfect: 'Perfect', good: 'Good', ok: 'Okay', pass: 'Pass', measure: 'Measure', beat: 'Beat', note: 'Note' },
  es: { early: 'Antes', on_time: 'A tiempo', late: 'Tarde', miss: 'Fallo', unknown: 'Sin dato',
    perfect: 'Perfecto', good: 'Bien', ok: 'Regular', pass: 'Vuelta', measure: 'Compás', beat: 'Tiempo', note: 'Nota' },
}

const rowFor = (r: EventResult) => r.grade === 'miss' ? 'miss' : r.timing ?? 'unknown'
const rows = ['early', 'on_time', 'late', 'miss', 'unknown'] as const

function targetName(event: ExerciseEvent, es: boolean) {
  if (event.expectedNoteName) return event.expectedNoteName
  if (event.expectedPitch != null) return midiToNoteName(event.expectedPitch)
  if (event.instrument === 'timbale') {
    const lane = timbalLaneId(event)
    const piece = TIMBAL_SETUP.find(p => p.id === lane)
    if (piece) return es ? piece.es : piece.en
  }
  return event.strokeLabel || event.surface
}

/** Timing and grade are distinct. A perfect hit can fall a little early.
 * Wrong notes can have an offset but should never appear as on-time hits. */
function NoteStrip({ group, es }: { group: TimingMeasure; es: boolean }) {
  const text = es ? labels.es : labels.en
  const notes = group.notes
  const [selected, setSelected] = useState(() => Math.max(0,
    notes.findIndex(n => n.result.grade === (group.misses ? 'miss' : group.ok ? 'ok' : 'good'))))
  const current = notes[selected] ?? notes[0]
  const target = targetName(current.event, es)
  const track = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = track.current
    const marker = el?.children[selected]
    if (!el || !marker || el.scrollWidth <= el.clientWidth) return
    const box = el.getBoundingClientRect()
    const note = marker.getBoundingClientRect()
    if (note.left < box.left || note.right > box.right) {
      el.scrollLeft += note.left - box.left + (note.width - box.width) / 2
    }
  }, [selected])
  const visible = rows.filter(row => row !== 'unknown' || notes.some(n => rowFor(n.result) === row))
  const describe = (r: EventResult) => {
    if (r.grade === 'miss') {
      if (r.surfaceCorrect === false) return es ? 'Instrumento incorrecto' : 'Wrong drum'
      if (r.pitchCorrect === false && r.offsetMs != null) return es ? 'Revisa la nota' : 'Check pitch'
      return text.miss
    }
    const offset = r.offsetMs != null && Number.isFinite(r.offsetMs) && r.timing && r.timing !== 'on_time'
      ? `${Math.round(Math.abs(r.offsetMs))} ms ` : ''
    return `${text[r.grade]} · ${offset}${offset ? text[rowFor(r)].toLowerCase() : text[rowFor(r)]}`
  }
  const beat = (value: number) => value.toLocaleString(es ? 'es' : 'en', { maximumFractionDigits: 3 })
  return <>
    <div className="ps-timing-plot">
      <div className="ps-timing-axis">{visible.map(row => <span key={row}>{text[row]}</span>)}</div>
      <div ref={track} className="ps-timing-track" role="group" aria-label={es ? 'Notas en orden de ejecución' : 'Notes in playing order'}>
        {notes.map(({ result, event }, i) => {
          const row = rowFor(result)
          const label = targetName(event, es)
          return <button key={result.eventIndex} type="button" aria-pressed={selected === i}
            aria-label={`${text.note} ${i + 1}, ${text.beat} ${beat(event.beat)}, ${label ? label + ", " : ""}${describe(result)}`}
            tabIndex={i === selected ? 0 : -1} data-row={row} onClick={() => setSelected(i)}
            onKeyDown={event => {
              const next = event.key === 'ArrowRight' ? i + 1 : event.key === 'ArrowLeft' ? i - 1
                : event.key === 'Home' ? 0 : event.key === 'End' ? notes.length - 1 : null
              if (next == null) return
              event.preventDefault()
              const target = event.currentTarget.parentElement?.children[next] as HTMLButtonElement | undefined
              if (target) { setSelected(next); target.focus() }
            }}>
            <i style={{ gridRow: visible.indexOf(row) + 1 }} aria-hidden />
          </button>
        })}
      </div>
      <div className="ps-timing-axis ps-timing-counts">{visible.map(row =>
        <b key={row}><span className="sr-only">{text[row]} </span>{notes.filter(n => rowFor(n.result) === row).length}</b>)}</div>
    </div>
    <div className="ps-timing-readout" aria-live="polite" aria-atomic="true">
      <span>{text.note} {selected + 1}/{notes.length} · {text.beat} {beat(current.event.beat)}{target && <b> · {target}</b>}</span>
      <strong>{describe(current.result)}</strong>
    </div>
  </>
}

export function TimingReview({ review, onPractice }: {
  review: Review
  onPractice?: (measure: number) => (() => void) | undefined
}) {
  const { locale } = useTranslation()
  const es = locale === 'es'
  const text = es ? labels.es : labels.en
  const { measures, focus, repeated } = review
  const [index, setIndex] = useState(focus)
  const group = measures[index]
  if (!group) return null
  const practice = onPractice?.(group.measure)
  return <section className="ps-timing" aria-label={es ? 'Análisis del ritmo' : 'Timing review'}>
    <div className="ps-timing-heading">
      <h3><Activity size={16} aria-hidden />{es ? 'Ritmo por compás' : 'Timing by measure'}</h3>
      <div className="ps-timing-nav">
        <button type="button" disabled={!index} onClick={() => setIndex(index - 1)}
          aria-label={es ? 'Compás anterior' : 'Previous measure'}><ChevronLeft size={16}/></button>
        <select aria-label={es ? 'Seleccionar compás' : 'Select measure'} value={index} onChange={e => setIndex(Number(e.target.value))}>
          {measures.map((m, i) => <option key={i} value={i}>
            {repeated ? `${text.pass} ${m.pass} · ` : ''}{text.measure} {m.measure}{m.misses ? ` (×${m.misses})` : ''}
          </option>)}
        </select>
        <button type="button" disabled={index === measures.length - 1} onClick={() => setIndex(index + 1)}
          aria-label={es ? 'Compás siguiente' : 'Next measure'}><ChevronRight size={16}/></button>
      </div>
    </div>
    <NoteStrip group={group} key={index} es={es} />
    <div className="ps-timing-hint">
      <span>{es ? 'Selecciona una nota para ver su resultado.' : 'Select a note to see its timing.'}</span>
      {practice && <button type="button" onClick={practice}><Repeat2 size={14} />
        {es ? 'Repetir compás' : 'Loop measure'}</button>}
    </div>
  </section>
}
