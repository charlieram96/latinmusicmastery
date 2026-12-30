'use client'

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, Disc3, GraduationCap, Layers, Loader2, Music, Search, X } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { useLearningMode } from '@/components/learning-mode/store'
import { findEntries, type ResultKind, type SearchDirectory } from '@/lib/dashboard/catalog-search'
import { cn } from '@/lib/utils'

const icons = {course: BookOpen, module: Layers, lesson: Music, teacher: GraduationCap, style: Music, instrument: Disc3}
const key = 'dashboard.header.search.'

export function HeaderSearch() {
  const router = useRouter()
  const { t, locale } = useTranslation()
  const mode = useLearningMode()
  const es = locale === 'es'
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [directory, setDirectory] = useState<SearchDirectory | 'error' | null>(null)
  const [retry, setRetry] = useState(0)
  const isMac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => true
  )
  const results = directory && directory !== 'error' ? findEntries(directory.entries, query) : []
  const labels: Record<ResultKind, string> = {
    course: t(key + 'groups.courses'), module: es ? 'Módulos' : 'Modules',
    lesson: t(key + 'groups.lessons'), teacher: t(key + 'groups.teachers'),
    style: t(key + 'groups.styles'), instrument: t(key + 'groups.instruments'),
  }

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        input.current?.focus()
        input.current?.select()
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  // One account-scoped lookup per opening. Keystrokes are matched locally
  // so a previous network answer cannot replace a more recent search.
  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const {signal} = controller
    fetch('/api/dashboard/search?mode=' + mode, {signal, cache: 'no-store'})
      .then(response => {
        if (!response.ok) throw new Error('Search unavailable')
        return response.json()
      })
      .then(data => { if (!signal.aborted) setDirectory(Array.isArray(data?.entries) ? data : 'error') })
      .catch(() => { if (!signal.aborted) setDirectory('error') })
    return () => controller.abort()
  }, [open, locale, mode, retry])

  function close() {
    setOpen(false)
    setDirectory(null)
    setQuery('')
    setActive(0)
  }

  function choose(href: string) {
    input.current?.blur()
    close()
    router.push(href)
  }

  function move(delta: number) {
    const next = (active + delta + results.length) % results.length
    setActive(next)
    document.getElementById(id + '-' + next)?.scrollIntoView?.({block: 'nearest'})
  }

  return (
    <div role="search" className={cn('relative', open && 'max-md:absolute max-md:inset-x-2 max-md:top-2 max-md:z-50')}
      onBlur={event => {if (!event.currentTarget.contains(event.relatedTarget)) close()}}>
      <div className={cn('relative flex h-9 items-center overflow-hidden rounded-lg border bg-card text-sm',
        open ? 'w-full border-primary ring-2 ring-primary/15 md:w-56' : 'w-9 border-input hover:border-foreground/25 md:w-56')}>
        <Search aria-hidden className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" />
        <input ref={input} role="combobox" autoComplete="off" spellCheck={false} maxLength={120}
          aria-label={t(key + 'placeholder')} aria-autocomplete="list" aria-expanded={open}
          aria-controls={open ? id : undefined} aria-activedescendant={results[active] ? id + '-' + active : undefined}
          placeholder={open ? (es ? 'Cursos y clases' : 'Courses and lessons') : t(key + 'placeholderShort')}
          value={query} onFocus={() => setOpen(true)}
          onChange={event => {setQuery(event.target.value); setActive(0); setOpen(true)}}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Escape') {event.preventDefault(); input.current?.blur(); close()}
            if (!results.length) return
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              move(event.key === 'ArrowDown' ? 1 : -1)
            }
            if (event.key === 'Enter' && results[active]) {event.preventDefault(); choose(results[active].href)}
          }}
          className={cn('h-full min-w-0 w-full bg-transparent pl-9 text-base text-foreground outline-none md:text-sm',
            open ? 'pr-10' : 'md:pr-14 max-md:placeholder:text-transparent')} />
        {open ? (
          <button type="button" aria-label={query ? t(key + 'clear') : es ? 'Cerrar búsqueda' : 'Close search'}
            onMouseDown={event => event.preventDefault()}
            onClick={() => {
              if (query) {setQuery(''); setActive(0); input.current?.focus()}
              else {input.current?.blur(); close()}
            }}
            className="absolute right-0 grid size-9 place-items-center text-muted-foreground hover:text-primary">
            <X className="size-4" aria-hidden />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2 hidden rounded border bg-background px-1.5 text-[10px] text-muted-foreground md:inline-flex">
            {isMac ? '⌘K' : 'Ctrl K'}
          </kbd>
        )}
      </div>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 max-h-[min(65dvh,30rem)] w-full overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1.5 text-sm text-popover-foreground shadow-xl md:w-[25rem]">
          <p className="px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            {es ? 'Busca en todo el catálogo y en los módulos y clases a los que tienes acceso.' : 'Search the entire catalog and the modules and lessons you can access.'}
          </p>
          <div role="status" className="text-sm">
            {directory === 'error' || directory?.incomplete ? (
              <div className="px-3 py-2">
                {es ? 'No se pudo cargar toda la búsqueda.' : 'Some results could not be loaded.'}{' '}
                <button type="button" className="font-medium text-primary underline"
                  onMouseDown={event => event.preventDefault()}
                  onClick={() => {setDirectory(null); setRetry(x => x+1); input.current?.focus()}}>
                  {es ? 'Reintentar' : 'Retry'}
                </button>
              </div>
            ) : query.trim() && !directory ? (
              <div className="flex items-center gap-2 px-3 py-3"><Loader2 className="size-4 animate-spin text-primary" />{t(key + 'searching')}</div>
            ) : query.trim() && !results.length ? (
              <p className="break-words px-3 py-3">{t(key + 'noResults', {query})}</p>
            ) : null}
          </div>
          <div role="listbox" id={id} aria-label={es ? 'Resultados' : 'Results'}>
            {results.map(({href, type, title, subtitle}, index) => {
              const Icon = icons[type]
              return (
                <div key={href} role="presentation">
                  {results[index - 1]?.type !== type && (
                    <div role="presentation" className="px-3 pb-1 pt-2 text-xs font-semibold text-primary">{labels[type]}</div>
                  )}
                  <div role="option" id={id + '-' + index} aria-selected={active === index}
                    onMouseDown={event => event.preventDefault()} onMouseMove={() => setActive(index)}
                    onClick={() => choose(href)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 aria-selected:bg-primary/10">
                    <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                    <div className="min-w-0">
                      <div className="font-medium">{title}</div>
                      {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
