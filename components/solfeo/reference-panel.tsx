'use client'

import type {CSSProperties, ReactNode} from 'react'

type ReferencePanelProps = {
  title: string
  subtitle?: string
  category?: string
  band?: string
  className?: string
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

/** Independent disclosures let students keep several references open for comparison. */
export function ReferencePanel({title, subtitle, category, band, className, onOpenChange, children}: ReferencePanelProps) {
  return <details data-visual-table data-expression-chart={category} className={className}
    style={band ? {'--table-band': band} as CSSProperties : undefined}
    onToggle={onOpenChange && (event => onOpenChange(event.currentTarget.open))}>
    <summary><span>{title}{subtitle && <small>{subtitle}</small>}</span></summary>
    {children}
  </details>
}
