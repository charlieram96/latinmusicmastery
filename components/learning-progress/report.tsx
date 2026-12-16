'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, ChartNoAxesColumn, CheckCircle2, ChevronDown, Flame, Monitor } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useTranslation } from '@/components/language-provider'
import { partLabels } from '@/lib/courses/lesson-parts'
import { activityHref, courseRecords, localDay, nextActivity, practiceSuggestion, weeklyActivity, type ClassRecord } from '@/lib/courses/learning-progress'
import { useJournal } from './session'

type Section = { classes: { id: string; title: string | null }[] }

export function LearningReport({ courseId, sections, compact }: { courseId: string; sections?: Section[]; compact?: boolean }) {
  const { enabled, temporary, records } = useJournal()
  const { t, locale } = useTranslation()
  const [today, setToday] = useState('')
  const [expanded, setExpanded] = useState(false)
  if (!enabled) return null
  const text = (key: string, params?: Record<string, number | string>) => t('learningJournal.' + key, params)
  const titles = new Map(sections?.flatMap(s => s.classes.map(c => [c.id, c.title] as const)))
  const recent = courseRecords(records, courseId).filter(r => !titles.size || titles.has(r.lesson))
  const suggestion = today && practiceSuggestion(recent)
  const stats = today ? weeklyActivity(recent, today) : null
  const peak = Math.max(60000, ...(stats?.week ?? []).map(d => d.ms))
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
  const date = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
  const time = (ms: number) => ms < 60000 ? text('seconds', { n: Math.floor(ms / 1000) }) : text('minutes', { n: Math.floor(ms / 60000) })
  function activity(record: ClassRecord, id: string) {
    if (id === 'lesson') return text('pages', { n: record.seen.length, total: record.pages })
    if (id.startsWith('practice:')) return text('exercise', { n: Number(id.split(':')[1]) + 1 })
    if (id === 'quiz' || id === 'exam') return text(id)
    if (record.types) return partLabels(record.types.map(item_type => ({item_type})), t)[record.items.indexOf(id)]
    return text('part', { n: record.items.indexOf(id) + 1 })
  }
  const close = () => { setToday(''); setExpanded(false) }
  return <Dialog open={!!today} onOpenChange={open => open ? setToday(localDay(Date.now())) : close()}>
    <DialogTrigger aria-label={text('title')} title={text('title')} className={compact ? "cf-icon" : "inline-flex min-h-10 w-full flex-1 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"}>
      <ChartNoAxesColumn size={17} aria-hidden/>{!compact && text('title')}
    </DialogTrigger>
    {temporary && <p role="status" className="mt-1 text-xs text-foreground">{text('temporary')}</p>}
    {stats && <DialogContent data-course-frame className="cf-journal max-h-[88dvh] gap-4 overflow-y-auto p-5 sm:max-w-xl sm:p-6">
      <div className="pr-6">
        <DialogTitle className="font-heading text-xl">{text('title')}</DialogTitle>
        <DialogDescription className="mt-1 flex items-center gap-1.5 text-xs">
          <Monitor size={14} aria-hidden/>{text(temporary ? 'temporary' : 'local')}
        </DialogDescription>
      </div>
      <div className="rounded-2xl border bg-muted/30 p-4">
        <div className="flex flex-wrap justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{text('week')}</p>
            <p className="font-heading text-2xl font-bold tabular-nums">{time(stats.total)}</p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <p className="mb-1 flex items-center justify-end gap-1 text-sm font-semibold text-foreground">
              <Flame size={16} className="text-primary" aria-hidden/>{text('streak', { n: stats.streak.current })}
            </p>
            {text('bestStreak', { n: stats.streak.best })}
          </div>
        </div>
        <ol aria-label={text('week')} className="mt-4 grid grid-cols-7 gap-1.5">
          {stats.week.map(({ day, ms }) => <li key={day} className="flex min-w-0 flex-col items-center gap-1 text-[11px] tabular-nums">
            <span className="text-muted-foreground">{ms ? time(ms) : '–'}</span>
            <div aria-hidden className="flex h-16 w-3/5 items-end overflow-hidden rounded-md bg-foreground/5">
              <div className={'w-full rounded-md ' + (day === today ? 'bg-primary' : 'bg-primary/55')}
                style={{ height: ms ? Math.max(5, 100 * ms / peak) + '%' : '0%' }}/>
            </div>
            <time dateTime={day} className={day === today ? 'font-bold text-primary' : undefined}>{weekday.format(new Date(day))}</time>
          </li>)}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{text('rule')}</p>
      </div>
      {suggestion && <Link prefetch={false} href={activityHref(suggestion.record, suggestion.result.item)} onClick={close}
        className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 hover:border-primary">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-primary">{text('suggestion')}</p>
          <p className="mt-1 text-sm font-semibold">{titles.get(suggestion.record.lesson) ?? suggestion.record.title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {activity(suggestion.record, suggestion.result.item)} · {text(suggestion.result.kind === 'performance' ? 'lastAccuracy' : 'latest', { n: Math.round(suggestion.result.last) })}
          </p>
        </div>
        <ArrowUpRight size={18} aria-hidden className="text-primary"/>
      </Link>}
      <div>
        <h3 className="mb-2 font-heading font-semibold">{text('recent')}</h3>
        {!recent.length && <p className="text-sm text-muted-foreground">{text('empty')}</p>}
        <ul className="divide-y">
          {recent.slice(0, expanded ? undefined : 5).map(record => {
            const next = nextActivity(record)
            return <li key={record.lesson} className="py-3 first:pt-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{date.format(record.lastVisit)} · {text('activities', { done: record.completed.length, total: record.items.length })}</p>
                  <h4 className="mt-0.5 text-sm font-semibold">{titles.get(record.lesson) ?? record.title}</h4>
                </div>
                <Link onClick={close} prefetch={false} href={next ?? activityHref(record)} className="flex min-h-10 shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline">
                  {text(next ? 'resume' : 'review')}<ArrowUpRight size={15} aria-hidden/>
                </Link>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {record.items.map(item => {
                  const done = record.completed.includes(item)
                  return <Link key={item} prefetch={false} onClick={close} href={activityHref(record, item)}
                    className={'inline-flex min-h-8 items-center gap-1 rounded-lg px-2 py-1 text-xs hover:underline ' + (done ? 'bg-success/10 text-success' : 'bg-muted text-foreground')}>
                    {done && <><CheckCircle2 size={13} aria-hidden/><span className="sr-only">{text('complete')}</span></>}
                    {activity(record, item)}
                  </Link>
                })}
              </div>
              {record.results.map(result => <details key={result.item + result.kind} className="group mt-2 rounded-lg border p-2.5 text-xs">
                <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold">{activity(record, result.item)}{result.kind === 'performance' && ' · ' + text('accuracy')}</span>
                  <span>{text('latest', { n: Math.round(result.last) })}</span>
                  <span className="font-semibold text-success">{text('best', { n: Math.round(result.best) })}</span>
                  <span className="ml-auto inline-flex items-center gap-1">{text('attempts', { n: result.count })}<ChevronDown size={13} className="group-open:rotate-180" aria-hidden/></span>
                </summary>
                <ol className="mt-2 grid gap-1.5 border-t pt-2">
                  {result.history.slice().reverse().map(({ score, at }, i) => <li key={i} className="flex items-center gap-3 tabular-nums">
                    <span>#{result.count - i} · {date.format(at)}</span>
                    <div aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: score + '%' }}/></div>
                    <span>{Math.round(score)}%</span>
                  </li>)}
                </ol>
              </details>)}
            </li>
          })}
        </ul>
        {recent.length > 5 && <button type="button" onClick={() => setExpanded(value => !value)} className="min-h-10 text-sm font-semibold text-primary">{text(expanded ? 'less' : 'all', { n: recent.length })}</button>}
      </div>
    </DialogContent>}
  </Dialog>
}
