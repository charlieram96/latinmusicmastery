'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, GripVertical, SlidersHorizontal, X } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import type { StageLane } from './model'

interface Props {
  lanes: StageLane[]
  colors: Map<string, number>
  hidden: readonly string[]
  scoreInstruments: string[]
  onVisibilityChange: (ids: string[]) => boolean
  disabled: boolean
  onChange: (ids: string[]) => boolean
}

export function InstrumentLayout({ lanes, colors, hidden, scoreInstruments, onVisibilityChange, disabled, onChange }: Props) {
  const { locale } = useTranslation()
  const es = locale === 'es'
  const dialog = useRef<HTMLDialogElement>(null)
  const drag = useRef<string | null>(null)
  const [error, setError] = useState(false)
  const title = es ? 'Colocar instrumentos' : 'Arrange instruments'
  const close = () => dialog.current?.close()
  const change = (ids: string[]) => setError(!onChange(ids))
  const visibility = (ids: string[]) => setError(!onVisibilityChange(ids))
  const move = (id: string, to: number) => {
    const ids = lanes.map(lane => lane.id)
    const from = ids.indexOf(id)
    if (from < 0 || to < 0 || to >= ids.length || disabled) return
    ids.splice(from, 1)
    ids.splice(to, 0, id)
    change(ids)
  }

  return <>
    <button type="button" className="ps-arrange" aria-label={title} title={title} aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <SlidersHorizontal size={16} aria-hidden="true" /><span>{es ? 'Instrumentos' : 'Instruments'}</span>
    </button>
    <dialog ref={dialog} className="ps-instrument-layout" aria-label={title}>
      <header><strong>{title}</strong><button type="button" onClick={close} aria-label={es ? 'Cerrar' : 'Close'}><X size={17} /></button></header>
      <p>{es ? 'De izquierda a derecha. Arrastra o usa las flechas.' : 'Left to right. Drag or use the arrows.'}</p>
      {disabled && <p role="status">{es ? 'Pausa para cambiar la posición.' : 'Pause to change positions.'}</p>}
      <div className="ps-layout-actions">
        <button type="button" disabled={disabled} onClick={() => visibility(lanes.filter(l => !scoreInstruments.includes(l.id)).map(l => l.id))}>{es ? 'Solo los de la partitura' : 'Only score instruments'}</button>
        <button type="button" disabled={disabled} onClick={() => visibility([])}>{es ? 'Mostrar todos' : 'Show all'}</button>
        <button type="button" disabled={disabled} onClick={() => visibility(lanes.map(l => l.id))}>{es ? 'Ocultar todos' : 'Hide all'}</button>
      </div>
      <p>{es ? 'Los instrumentos ocultos se siguen evaluando.' : 'Hidden instruments still count toward your grade.'}</p>
      <ol>{lanes.map((lane, i) => {
        const visible = !hidden.includes(lane.id)
        return <li key={lane.id} draggable={!disabled} onDragStart={() => { drag.current = lane.id }}
          onDragEnd={() => { drag.current = null }} onDragOver={event => event.preventDefault()}
          onDrop={event => { event.preventDefault(); if (drag.current) move(drag.current, i); drag.current = null }}>
          <GripVertical size={15} aria-hidden="true" />
          <label>
            <input type="checkbox" checked={visible} disabled={disabled}
              onChange={() => visibility(visible ? [...hidden, lane.id] : hidden.filter(id => id !== lane.id))} />
            <i style={{ backgroundColor: '#' + colors.get(lane.id)!.toString(16).padStart(6, '0') }} />
            <span>{lane.label}</span>
          </label>
          <button type="button" disabled={disabled || i === 0} aria-label={`${es ? 'Mover a la izquierda' : 'Move left'}: ${lane.label}`} onClick={() => move(lane.id, i - 1)}><ArrowLeft size={16} /></button>
          <button type="button" disabled={disabled || i === lanes.length - 1} aria-label={`${es ? 'Mover a la derecha' : 'Move right'}: ${lane.label}`} onClick={() => move(lane.id, i + 1)}><ArrowRight size={16} /></button>
        </li>
      })}</ol>
      <p role="status">{error ? (es ? 'No se pudo guardar en este navegador.' : 'Could not save in this browser.') : (es ? 'Se guarda en este navegador para este instrumento.' : 'Saved in this browser for this instrument.')}</p>
      <div className="ps-layout-actions">
        <button type="button" disabled={disabled} onClick={() => change(lanes.map(l => l.id).reverse())}>{es ? 'Invertir lados' : 'Mirror layout'}</button>
        <button type="button" disabled={disabled} onClick={() => change([])}>{es ? 'Restablecer' : 'Reset'}</button>
        <button type="button" className="ps-layout-done" onClick={close}>{es ? 'Listo' : 'Done'}</button>
      </div>
    </dialog>
  </>
}
