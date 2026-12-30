'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from '@/components/language-provider'
import type { QuizQuestion } from '@/types/modules'
import type { CourseBookLesson } from './first-document-lesson'

export type PreviewManual = Pick<CourseBookLesson, 'title' | 'pages' | 'practice' | 'vectors'> & { quiz?: QuizQuestion[] }

// Standalone editor dialogs do not get a book from the server-rendered reader.
// Fetch just the requested lesson instead of importing the manual into public JS.
export function ModuleOnePreview({ number, children }: {
  number: number
  children: (manual: PreviewManual) => ReactNode
}) {
  const { locale } = useTranslation()
  const [manual, setManual] = useState<PreviewManual | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const id = 'local-solfeo-m01-c' + String(number).padStart(2, '0')
    fetch('/api/local-solfeo/book/' + id, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Manual unavailable')
        return response.json()
      })
      .then(setManual)
      .catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [number])
  if (error) return <p role="alert">{locale === 'es' ? 'No se pudo abrir la lección.' : 'Unable to open this lesson.'}</p>
  if (!manual) return <p role="status">{locale === 'es' ? 'Cargando…' : 'Loading…'}</p>
  return children(manual)
}
