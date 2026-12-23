import { moveIntervalProgress } from '../interval-progress'
import { describe, expect, it } from 'vitest'
import { SOLFEO_ID, SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import {
  activityHref, courseRecords, nextActivity, practiceSuggestion, projectSolfeo, recordKey, recordSchema, solfeoOverview,
  updateRecord, weeklyActivity, type ClassRecord, type Position, type Update,
} from '../learning-progress'

const where: Position = {
  course: SOLFEO_ID, lesson: 'class1', title: 'Notes', items: ['lesson', 'practice:0', 'practice:1', 'quiz'],
  current: 'lesson', page: 0, pages: 4,
}
function apply(old?: ClassRecord, position: Partial<Position> = {}, event: Update = {type:'visit'}, at = 1) {
  return updateRecord(old, { ...where, ...position }, event, at)!
}
const grade = (score: number): Update => ({ type: 'score', kind: 'questions', score })
const key = recordKey(SOLFEO_ID, where.lesson)

describe('learning journal', () => {
  it('deduplicates page visits, remembers holes and requires all pages in any order', () => {
    let r = apply()
    for (const page of [0, 2, 2, 3]) r = apply(r, { page })
    expect(r.seen).toEqual([0, 2, 3])
    expect(r.completed).toEqual([])
    expect(nextActivity(r)).toBe(SOLFEO_ROUTE + '?class=class1&activity=lesson&page=2')
    r = apply(r, { page: 1 })
    expect(r.completed).toEqual(['lesson'])
    expect(nextActivity(r)).toContain('practice%3A0')
    expect(apply(r).completed).toEqual(['lesson'])
    expect(apply(r, { pages: 5 }).completed).toEqual([])
  })

  it('keeps the last reading position independent of exercise and quiz tabs', () => {
    let r = apply(apply(), {page:1})
    r = apply(r, {current:'practice:0'})
    r = apply(r, {current:'quiz'})
    expect(activityHref(r, 'lesson')).toContain('page=2')
    expect(nextActivity(r)).toContain('activity=quiz')
  })

  it('suggests the lowest latest result and clears the suggestion after improvement', () => {
    const exam = {items:['exam'], current:'exam', pages:0}
    let r=apply(undefined, exam, grade(75))
    const perfect=apply(undefined, {current:'quiz'}, grade(100))
    expect(practiceSuggestion([r, perfect])?.result.last).toBe(75)
    r=apply(r, exam, grade(100))
    expect(practiceSuggestion([r, perfect])).toBeUndefined()
  })

  it('tab jumps never earn completion, including a visit to the quiz', () => {
    let r = apply()
    for (const current of where.items) r = apply(r, { current })
    expect(r.completed).toEqual([])
    expect(r.results).toEqual([])
    expect(nextActivity(r)).toContain('activity=quiz')
  })

  it('records each completed exercise once and keeps the submitted grade separate', () => {
    let r = apply()
    for (const i of [1, 1, 0]) r = apply(r, {current: 'practice:' + i}, {type:'practice'})
    expect(r.completed).toEqual(['practice:0', 'practice:1'])
    r = apply(r, {current: 'quiz'}, grade(92))
    r = apply(r, {current: 'quiz'}, grade(32))
    expect(r.completed).toEqual(['practice:0', 'practice:1', 'quiz'])
    expect(r.results[0]).toMatchObject({best:92, last:32, count:2})
    expect(r.results[0].history.map(entry => entry.score)).toEqual([92,32])
    expect(nextActivity(r)).toContain('page=1')
    expect(recordSchema.parse(r)).toEqual(r)
  })

  it('limits attempt history while retaining the best score and lifetime count', () => {
    const exam = {items:['exam'], current:'exam', pages:0}
    let r = apply(undefined, exam, grade(100))
    for (let i=0; i<20; i++) r = apply(r, exam, grade(i))
    expect(r.results[0]).toMatchObject({count:21, best:100, last:19})
    expect(r.results[0].history).toHaveLength(12)
    expect(nextActivity(r)).toBeNull()
    for (const n of [101, -1, NaN, Infinity]) expect(apply(r, exam, grade(n))).toBe(r)
  })

  it('trusts only confirmed instrument items and distinguishes performance from questions', () => {
    const part = { course:'Son-timbal', current:'score', items:['video','score'], confirmed:['video'], pages:0 }
    let r = apply(undefined, part, {type:'score',kind:'performance',score:93.5})
    r = apply(r, part, grade(82))
    expect(r.completed).toEqual(['video'])
    expect(r.results.map(item => item.kind)).toEqual(['questions','performance'])
    expect(activityHref(r)).toBe('/dashboard/course/Son-timbal/class/class1?itemId=score')
    expect(apply(r, {...part,confirmed:['video','score']}).completed).toEqual(['video','score'])
    expect(apply(r, {...part,confirmed:[]}).completed).toEqual([])
  })

  it('keeps course totals and menu in sync and resumes the next unfinished class after finishing', () => {
    const rows = ['class1','class2'].map(id => ({ id, href: '/'+id, completedItems:0, totalItems:3 }))
    const original = [{classes:rows, totalItems:6, completedItems:0}]
    const r = apply(undefined, {items:['exam'], current:'exam', pages:0}, grade(85))
    const journal = {[key]:r}
    const [section] = projectSolfeo(original, journal)
    expect(section).toMatchObject({totalItems:4, completedItems:1})
    expect(original[0].classes[0].completedItems).toBe(0)
    expect(solfeoOverview(section.classes, journal)).toMatchObject({percent:50, done:1, total:4, href:'/class2'})
    expect(solfeoOverview(section.classes.slice(0,1), journal)).toMatchObject({percent:100, href:undefined})
    expect(solfeoOverview(rows.slice(1), journal).started).toBe(false)
    expect(courseRecords(journal, 'Son-timbal')).toEqual([])
  })

  it('keeps items after refresh and ignores invalid and retired item IDs', () => {
    const r = apply(undefined, {current:'practice:1'}, {type:'practice'})
    expect(apply(r, {current:'unknown'})).toBe(r)
    expect(apply(r, {items:['lesson']}).completed).toEqual([])
    for (const patch of [{page:-1}, {lesson:'../../admin'}, {seen:[0,0]}, {completed:['unknown']}, {daily:{bad:3}}]) {
      expect(recordSchema.safeParse({...r, ...patch}).success).toBe(false)
    }
  })

  it('combines focused time across classes by local day and counts only days with a minute', () => {
    let r=apply()
    for (const day of ['2026-02-27','2026-02-28','2026-03-01']) {
      r=apply(r,{current:'quiz'}, {type:'time',day,ms:31000}, 10)
    }
    const other=apply(r,{},{type:'time',day:'2026-03-02',ms:9000})
    const stats=weeklyActivity([r,other], '2026-03-02')
    expect(r.current).toBe('lesson')
    expect(r.lastVisit).toBe(1)
    expect(stats.streak).toEqual({current:3,best:3})
    expect(stats.total).toBe(195000)
    expect(stats.week).toHaveLength(7)
    expect(weeklyActivity([r,other],'2026-03-03').streak.current).toBe(0)
  })
})

it('moves only interval exercises and quiz results, keeping the two dictations independent', () => {
  const lesson = 'local-solfeo-kids-m03-c03', next = 'local-solfeo-kids-m03-c16'
  const a = recordKey(SOLFEO_ID,lesson), b = recordKey(SOLFEO_ID,next)
  const items = ['lesson', ...Array.from({length:9},(_,i)=>'practice:'+i), 'quiz']
  const practice = apply(undefined,{lesson,items,current:'practice:0'},{type:'practice'})
  const source = apply(practice,{lesson,items,current:'quiz'},grade(85),3)
  const records = {[a]:source, [b]:apply(undefined,{lesson:next,items:['lesson'],pages:8,page:3})}
  const writes:string[]=[]
  moveIntervalProgress(records,k=>writes.push(k))
  moveIntervalProgress(records,k=>writes.push(k))
  expect(writes).toEqual([b,a])
  expect(recordSchema.parse(records[a]).completed).toEqual([])
  expect(recordSchema.parse(records[b]).completed).toEqual(['practice:0','quiz'])
  expect(records[b].results[0].best).toBe(85)
  expect(records[b].seen).toEqual([3])
  expect(records[b].current).toBe('quiz')
  const finished = {[a]:apply(source,{lesson,items,current:'practice:8'},{type:'practice'})}
  moveIntervalProgress(finished,()=>{})
  expect(finished[a].completed).toEqual(['practice:0'])
  expect(finished[b].completed).not.toContain('practice:8')
})
