'use client'

import Link from 'next/link'
import { Search } from 'lucide-react'
import { CourseTool } from '@/components/course/course-tool'
import { useEffect, useState } from 'react'
import type { LessonSidebarSection } from '@/lib/courses/structure'
import { repertoireTitle } from '@/lib/solfeo/hybrid'
import { useLearningMode } from '@/components/learning-mode/store'

type SearchIndex = Record<string, {es:string[];en:string[]}[]>

export function CourseSearch({sections,es,asTool}:{sections:LessonSidebarSection[];es:boolean;asTool?:boolean}) {
  const kids=useLearningMode()==='kids'
  const [query,setQuery] = useState('')
  const [open,setOpen] = useState(false)
  const [pagesByLesson, setPages] = useState<SearchIndex | null>(null)
  useEffect(() => {
    if (!open || pagesByLesson) return
    const controller = new AbortController()
    fetch('/api/local-solfeo/search', { signal: controller.signal })
      .then(response => response.ok ? response.json() : {})
      .then(setPages)
      .catch(() => { if (!controller.signal.aborted) setPages({}) })
    return () => controller.abort()
  }, [open, pagesByLesson])
  const phrase = query.trim().normalize('NFC')
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // Accept unaccented Spanish vowels while keeping ñ distinct from n.
  const vowels: Record<string,string> = {a:'[aá]',e:'[eé]',i:'[ií]',o:'[oó]',u:'[uúü]'}
  const prefix = escaped.replace(/[aeiou]/gi, vowel => vowels[vowel.toLowerCase()])
  const match = new RegExp('(?<![\\p{L}\\p{N}])' + prefix, 'iu')
  const results = open && phrase ? sections.flatMap(section=>{
    const entries = []
    if (section.href && match.test(section.title)) entries.push({href:section.href,title:section.title,context:'',rank:0})
    for (const lesson of section.classes) {
      if (!lesson.href) continue
      const context = section.title
      if (match.test(lesson.title)) entries.push({href:lesson.href,title:lesson.title,context,rank:1})
      const id = lesson.id.replace(/^local-solfeo-(?!kids-)/,'local-solfeo-kids-')
      for (const page of pagesByLesson?.[id] ?? []) {
        const text=page[es?'es':'en']
        const [heading,...lines] = !kids&&id.startsWith('local-solfeo-kids-m11-')
          ? text.map(line=>repertoireTitle(line,false)) : text
        const line = [heading,...lines].find(text=>text && match.test(text))
        if (!line) continue
        const at = line.search(match)
        const excerpt = line.slice(Math.max(0,at-45),at+phrase.length+60)
        entries.push({href:lesson.href,title:lesson.title,context:[context,heading,excerpt].filter(Boolean).join(' · '),rank:2})
      }
    }
    return entries
  }).sort((a,b)=>a.rank-b.rank) : []
  const label = es?'Buscar un tema en Solfeo':'Search for a topic in Solfege'
  const field = <div role="search" className="relative z-40 shrink-0 border-b bg-background px-3 py-2"
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false)}}
    onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);event.currentTarget.querySelector('input')?.focus()}}}>
    <input type="search" aria-label={label} placeholder={label} value={query} className="w-full rounded-md border border-orange-500 bg-background px-3 py-2 text-sm"
      onFocus={()=>setOpen(true)} onChange={event=>{setQuery(event.target.value);setOpen(true)}}
      onKeyDown={event=>{if(event.key==='ArrowDown'&&results.length){event.preventDefault();event.currentTarget.parentElement?.querySelector('a')?.focus()}}}/>
    {open && phrase.length>0 && <div className="absolute inset-x-3 top-full max-h-[45dvh] overflow-auto rounded-md border bg-background p-1 shadow-lg">
      {results.length===0 && <p role="status" className="p-2">{es?'No se encontraron lecciones.':'No lessons found.'}</p>}
      {results.map(({href,title,context},i)=><Link key={href+i} href={href} prefetch={false} className="block rounded p-2 hover:bg-muted focus:bg-muted" onClick={()=>{setQuery('');setOpen(false)}}>
        <strong>{title}</strong><small className="block text-muted-foreground">{context}</small>
      </Link>)}
    </div>}
  </div>
  // Keep the query in the reader when the tool closes and its field unmounts.
  return asTool ? <CourseTool label={label} icon={<Search size={17}/>}>{field}</CourseTool> : field
}
