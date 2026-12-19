import { expect, it, vi } from 'vitest'
import { readKidsLesson, readKidsOutline, KIDS_ROUTE } from '../local-course'
import { readLocalSolfeo } from '@/lib/courses/local-solfeo-draft'
import { moduleOneSequence } from '@/lib/solfeo/module-one-assessment'
import { visibleSolfeoSections } from '@/lib/solfeo/hybrid'

vi.mock('next/headers', () => ({headers: async () => new Headers({host:'localhost:3000'})}))

it('keeps the numbered lessons in sequence without changing practice or quiz IDs', async () => {
  vi.stubEnv('NODE_ENV','development')
  try {
    const kids = await readKidsOutline()
    const classic = await readLocalSolfeo()
    for (const sections of [classic.sections, visibleSolfeoSections(kids.sections,false), kids.sections]) {
      for (const [i,section] of sections.entries()) {
        for (const [j,lesson] of section.classes.entries()) {
          expect(lesson.order_index).toBe(j)
          for (const text of [lesson.title,lesson.title_es ?? '']) {
            if (/^(Final exam|Examen final|Despedida|Course farewell|Farewell)/i.test(text)) {
              expect(j).toBe(section.classes.length-1)
            } else if (i<9) {
              expect(text).toMatch(new RegExp('^'+(i+1)+'\\.'+(j+1)+' · '))
            } else if (/^(Lección|Lesson) /.test(text)) {
              expect(Number(text.split(' ')[1])).toBe(j+1)
            }
          }
        }
      }
    }
    const classes = kids.sections.flatMap(s=>s.classes)
    expect(kids.sections[0].classes.map(c=>Number(c.id.slice(-2)))).toEqual(moduleOneSequence)
    for (const [i,num] of moduleOneSequence.entries()) {
      const item=await readKidsLesson(classes[i].id,'es')
      expect(item!.book.number).toBe(num)
      expect(item!.book.nextHref).toBe(KIDS_ROUTE+'?class='+classes[i+1].id)
      expect(item!.book.exam).toBe(num===8)
      expect(item!.quiz.length).toBeGreaterThan(0)
    }
  } finally { vi.unstubAllEnvs() }
})
