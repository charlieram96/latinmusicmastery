'use client'

import type { FocusEvent } from 'react'
import { BookOpen, Check, ChevronDown } from 'lucide-react'
import { useReaderPanel } from '@/components/course/illustrated-reader'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

function focusCurrentPage(event: FocusEvent<HTMLDivElement>) {
  const menu = event.currentTarget
  if (event.target !== menu) return
  const current = menu.querySelector<HTMLElement>('[aria-current="page"]')
  if (!current) return
  event.preventDefault()
  current.focus({ preventScroll: true })
  // Wait for the space above/below the trigger to be measured by Radix.
  requestAnimationFrame(() => {
    if (menu.isConnected && menu.scrollHeight > menu.clientHeight) {
      menu.scrollTop = current.offsetTop - Math.max(0, (menu.clientHeight - current.offsetHeight) / 2)
    }
  })
}

export function LessonPageMenu({page, titles, onSelect, es}: {
  page: number
  titles: string[]
  onSelect: (page: number) => void
  es: boolean
}) {
  const panel = useReaderPanel('pages')
  const prefix = es ? 'Página' : 'Page'
  const count = (page + 1) + ' / ' + titles.length
  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" className="gap-1 px-2 text-sm tabular-nums"
        aria-label={prefix + ' ' + count + ' · ' + (es ? 'Elegir página' : 'Choose page')}>
        <span role="status"><span className="cf-page-prefix">{prefix} </span>{count}</span>
        <ChevronDown size={14} aria-hidden="true"/>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" align="center" collisionPadding={12}
      sideOffset={panel ? 9 : 4} {...panel}
      onFocus={panel ? focusCurrentPage : undefined}
      className="w-80 max-w-[calc(100vw-24px)] max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))]"
      aria-label={es ? 'Ir a una página' : 'Go to a page'}>
      {panel && <div className="cf-page-heading" aria-hidden="true">
        <BookOpen size={21}/>{es ? 'Elige una página' : 'Choose a page'}
      </div>}
      {titles.map((title,index) => <DropdownMenuItem key={index}
        onSelect={() => onSelect(index)} aria-current={page === index ? 'page' : undefined}
        className={page === index ? 'bg-primary/10 text-primary font-semibold' : undefined}>
        <span className="cf-page-number w-6 shrink-0 tabular-nums text-center">{index+1}</span>
        <span className="min-w-0 flex-1 whitespace-normal">{title}</span>
        {page === index && <Check size={16} aria-hidden="true"/>}
      </DropdownMenuItem>)}
    </DropdownMenuContent>
  </DropdownMenu>
}
