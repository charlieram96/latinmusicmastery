'use client'

import Image from 'next/image'
import {useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode} from 'react'
import {BookOpen, Search} from 'lucide-react'
import {Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger} from '@/components/ui/dialog'
import s from './neumes-library.module.css'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
}

function Magnifier({es, active, children}: {es: boolean; active: boolean; children: ReactNode}) {
  const source = useRef<HTMLDivElement>(null)
  const glass = useRef<HTMLDivElement>(null)
  const [{x, y}, setPoint] = useState({x: .71, y: .37})

  // Mirror the spread at its original layout width, without mounting a second set of dialogs.
  useLayoutEffect(() => {
    const view = glass.current
    if (!active || !view || !source.current) return
    const copy = source.current.cloneNode(true) as HTMLDivElement
    copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
    view.replaceChildren(copy)
    return () => view.replaceChildren()
  }, [active, children])

  useLayoutEffect(() => {
    const box = source.current?.getBoundingClientRect()
    const photo = source.current?.querySelector('img')?.getBoundingClientRect()
    if (box?.width && box.height && photo?.width) {
      setPoint({x: (photo.left - box.left + photo.width * .43) / box.width,
        y: (photo.top - box.top + photo.height * .37) / box.height})
    }
  }, [])

  function point(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    setPoint({x: clamp((e.clientX - rect.left) / rect.width), y: clamp((e.clientY - rect.top) / rect.height)})
  }
  const lensStyle = {
    '--x': x * 100 + '%', '--y': y * 100 + '%',
    '--tilt': (y > .57 ? 139 : 42) * (x > .5 ? 1 : -1) + 'deg',
  } as CSSProperties
  return <div className={s.spread} role="group" tabIndex={active ? 0 : undefined} data-loupe={active}
    aria-label={active ? (es ? 'Mueve la lupa con el ratón, el dedo o las flechas.' : 'Move the magnifier with the mouse, touch or arrow keys.') : undefined}
    onPointerDown={e => {
      if (!active || !e.isPrimary || e.button !== 0 || (e.target as Element).closest('button,a')) return
      if (e.pointerType !== 'mouse') e.currentTarget.setPointerCapture(e.pointerId)
      point(e)
    }}
    onPointerMove={e => {
      if (active && e.isPrimary && (e.pointerType === 'mouse' || e.currentTarget.hasPointerCapture(e.pointerId))) point(e)
    }}
    onKeyDown={e => {
      const delta = arrows[e.key]
      if (!active || e.target !== e.currentTarget || !delta || e.altKey || e.metaKey || e.ctrlKey) return
      e.preventDefault()
      const step = e.shiftKey ? .1 : .025
      setPoint(p => ({x: clamp(p.x + step * delta[0]), y: clamp(p.y + step * delta[1])}))
    }}>
    <div ref={source} className={s.pages}>{children}</div>
    {active && <div aria-hidden="true" inert className={s.layer}>
      <div className={s.lens} data-lens="" style={lensStyle}>
        <div className={s.glass} ref={glass}/>
      </div>
    </div>}
  </div>
}

function RecordDialog({es}: {es: boolean}) {
  return <Dialog>
    <DialogTrigger asChild>
      <button type="button">{es ? 'Ficha y créditos' : 'Record and credits'}</button>
    </DialogTrigger>
    <DialogContent className={s.record} showCloseButton={false}>
      <DialogTitle>{es ? 'Cantatorio de San Galo' : 'St. Gall Cantatorium'}</DialogTitle>
      <DialogDescription>
        {es ? 'San Galo fue un monje. Su nombre también lo lleva la abadía de Suiza donde hoy se guarda este libro de cantos. El manuscrito es del siglo X. En esta página todavía no hay líneas de pentagrama.'
          : 'Gall was a monk. The abbey in Switzerland that preserves this chant book is named after him. The manuscript dates to the 10th century. There are no staff lines on this page yet.'}
      </DialogDescription>
      <Image unoptimized width={832} height={1248} src="/local-course-assets/neumas-st-gallen-359-p5.jpg"
        alt={es ? 'Página 5 completa del manuscrito de San Galo' : 'Full page 5 of the St. Gall manuscript'}/>
      <p>{es ? 'Fotografía de la Stiftsbibliothek St. Gallen' : 'Photograph by Stiftsbibliothek St. Gallen'} ·{' '}
        <a href="https://www.e-codices.unifr.ch/en/list/one/csg/0359" target="_blank" rel="noopener noreferrer">Cod. Sang. 359, {es ? 'página' : 'page'} 5</a> ·{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.{' '}
        {es ? 'La lupa muestra un detalle recortado de la página. La encuadernación y la escena de la biblioteca son ilustrativas.'
          : 'The magnifier shows a cropped detail of the page. The binding and the library scene are illustrative.'}</p>
      <DialogClose asChild><button type="button" className={s.cta}>{es ? 'Volver al libro' : 'Return to the book'}</button></DialogClose>
    </DialogContent>
  </Dialog>
}

export function NeumesLibrary({es, image, enlarge}: {es: boolean; image: ReactNode; enlarge: ReactNode}) {
  const [active, setActive] = useState(true)
  const hint = useId()
  return <div className={s.library}>
    <Magnifier es={es} active={active}>
      <div className={s.book}>
        <div className={s.spine} aria-hidden="true"/>
        <section className={`${s.page} ${s.left}`}>
          <div className={s.copy}>
            <span className={s.label}><BookOpen size={19} aria-hidden/>{es ? 'ARCHIVO MUSICAL · SIGLO X' : 'MUSIC ARCHIVE · 10TH CENTURY'}</span>
            <h2>{es ? 'La memoria del canto' : 'The memory of song'}</h2>
            <p>{es ? <>En el monasterio de San Galo, los cantores aprendían de oído. Para recordar la melodía, seguían unos pequeños signos sobre las palabras. ¡Se llaman <strong>neumas</strong>!</>
              : <>At the monastery of St. Gall, singers learned by ear. To remember the melody, they followed little marks above the words. They’re called <strong>neumes</strong>!</>}</p>
          </div>
          <div className={s.scene} role="img" aria-label={es ? 'Corcheíta escucha y dirige con su batuta en una biblioteca imaginada de la abadía.' : 'Corcheíta listens and conducts with her baton in an imagined abbey library.'}/>
        </section>
        <section className={`${s.page} ${s.right}`}>
          <h3 className={s.rubric}>{es ? 'Cantatorio de San Galo' : 'St. Gall Cantatorium'}</h3>
          <div className={s.photo}>{image}</div>
          <div className={s.meta}>
            <small>Cod. Sang. 359 · {es ? 'pág.' : 'p.'} 5</small>
            <RecordDialog es={es}/>
            {enlarge}
          </div>
        </section>
        <div className={s.ribbon} aria-hidden="true"><i>♪</i></div>
      </div>
      <div className={s.action}>
        <div>
          <h3>{es ? '¿Encuentras los neumas?' : 'Can you find the neumes?'}</h3>
          <p id={hint}>{active
            ? (es ? 'Mueve la lupa por las dos páginas. ¡Busca los trazos sobre las palabras!' : 'Move the magnifier across both pages. Look for the marks above the words!')
            : (es ? 'Busca los trazos sobre las palabras. ¡Todavía no hay líneas de pentagrama!' : 'Look for marks above the words. There are no staff lines yet!')}</p>
        </div>
        <button type="button" className={s.cta} aria-describedby={hint} onClick={() => setActive(!active)}>
          <Search size={24} strokeWidth={2.6} aria-hidden/>
          {active ? (es ? 'Guardar la lupa' : 'Put magnifier away') : (es ? 'Usar la lupa' : 'Use magnifier')}
        </button>
      </div>
    </Magnifier>
  </div>
}
