'use client'

import { useReaderPanel } from '@/components/course/illustrated-reader'

import type { ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

/** Auxiliary reader controls share the header without taking a row from the lesson. */
export function CourseTool({ label, icon, children }: {
  label: string
  icon: ReactNode
  children: ReactNode
}) {
  const panel = useReaderPanel('tool')
  return <Popover>
    <PopoverTrigger asChild>
      <button type="button" data-course-tool-trigger className="cf-icon" title={label} aria-label={label}>{icon}</button>
    </PopoverTrigger>
    <PopoverContent {...panel} data-course-frame data-course-tool aria-label={label} align="end"
      collisionPadding={12} onEscapeKeyDown={event => event.stopPropagation()}>
      {children}
    </PopoverContent>
  </Popover>
}
