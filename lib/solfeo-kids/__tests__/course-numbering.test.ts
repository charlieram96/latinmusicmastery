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
    for (const outline of [kids, classic]) {
      expect(outline.sections[2].classes.slice(3,12).map(c=>c.title_es)).toEqual([
        '3.4 · Intervalos musicales:\nIntervalos unísonos',
        '3.5 · Intervalo de primera',
        '3.6 · Intervalos de segundas',
        '3.7 · Intervalos de terceras',
        '3.8 · Intervalos de cuartas',
        '3.9 · Intervalos de quintas',
        '3.10 · Intervalos de sextas',
        '3.11 · Intervalos de séptimas',
        '3.12 · Intervalos de octavas',
      ])
      const last = outline.sections[2].classes.slice(-3)
      expect(last.map(c=>c.title_es)).toEqual(['3.11 · Intervalos de séptimas','3.12 · Intervalos de octavas','Examen final · Módulo 3'])
      expect(last.map(c=>c.id.slice(-3))).toEqual(['c09','c16','c10'])
      const first = outline.sections[2].classes.slice(0, 4)
      expect(first.map(c => c.id.slice(-3))).toEqual(['c14','c01','c02','c03'])
      expect(first.slice(0, 3).map(c => c.title_es)).toEqual([
        '3.1 · Escala cromática',
        '3.2 · Tono y semitono',
        '3.3 · Armadura de clave y alteraciones accidentales',
      ])
    }
    const end = kids.sections[2].classes.slice(-3)
    for(const [i,lesson] of end.slice(0,2).entries()){
      const {book}= (await readKidsLesson(lesson.id,'es'))!
      expect(book.displayNumber).toBe(11+i)
      expect(book.title).toBe(lesson.title_es)
      expect(book.nextHref).toBe(KIDS_ROUTE+'?class='+end[i+1].id)
    }
    const start = kids.sections[2].classes.slice(0, 4)
    const route = [kids.sections[1].classes.at(-1)!, ...start]
    for (const [i, lesson] of route.slice(0, -1).entries()) {
      const {book} = (await readKidsLesson(lesson.id, 'es'))!
      expect(book.nextHref).toBe(KIDS_ROUTE+'?class='+route[i+1].id)
      if (i) {
        expect(book.displayNumber).toBe(i)
        expect(book.title).toBe(lesson.title_es)
        expect(book.number).toBe(Number(lesson.id.slice(-2)))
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
