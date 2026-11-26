import { cn } from '@/lib/utils'

/** Keep every title readable; long names grow the row instead of shrinking. */
export function FittedNavigationTitle({ text, className }: { text: string; className?: string }) {
  return <span title={text} className={cn('lmm-fitted-title', className)}>
    <span className="lmm-fitted-title-text">{text}</span>
  </span>
}
