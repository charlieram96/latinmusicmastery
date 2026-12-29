import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { expect, it } from 'vitest'
import { engravedStaves, manualStaffLayout, staffDisplayWidth, staffSize, MANUAL_STAFF_WIDTH, STAFF_LINE_GAP_PX } from '../staff-display'
import type { Vector } from '@/components/solfeo/manual-book-page'
import readings from '../reading-sing-data.json'

const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const courses = [
  ['solfeo-course', 'book-audit', 'lib/solfeo/module-one-book.json'],
  ['solfeo-infantil-course', 'books', 'local-artifacts/solfeo-infantil-course/module-one-book.json'],
]

it.each(courses)('matches all 5.1 systems to the 2.6 reading scale in %s', (course, folder) => {
  const prefix = course === 'solfeo-course' ? 'local-solfeo' : 'local-solfeo-kids'
  const book = (id: string) => json('local-artifacts/'+course+'/'+folder+'/'+prefix+'-'+id+'.json')
  const reference = Object.values(book('m02-c05').vectors as Record<string, Vector>)[0]
  const {preferred} = manualStaffLayout(reference)
  expect(preferred).toBe(MANUAL_STAFF_WIDTH)
  const diagrams = Object.values(book('m04-c12').vectors as Record<string, Vector>)
  expect(diagrams).toHaveLength(10)
  for (const score of diagrams) {
    const layout = manualStaffLayout(score)
    expect(layout.preferred).toBe(preferred)
    const {staves} = engravedStaves(score.svg)
    expect(staves).toHaveLength(1)
    expect(staves[0].spacing * layout.preferred / layout.width).toBeCloseTo(STAFF_LINE_GAP_PX, 1)
  }
})

it('sizes the D major reading by its 8-unit spacing and retains room past the final stroke', () => {
  const book = json('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m11-c48.json')
  const score = Object.values(book.vectors as Record<string, Vector>)[0]
  const {margin, width, preferred} = manualStaffLayout(score)
  expect(preferred).toBe(staffDisplayWidth(width, 8))
  expect(preferred).toBeLessThanOrEqual(1209)
  expect(staffSize(preferred)).toMatchObject({width: '100%', maxWidth: preferred})
  const {staves} = engravedStaves(score.svg)
  expect(staves).toHaveLength(4)
  for (const {first} of staves) expect(margin + width - first.x2).toBeGreaterThanOrEqual(10)
})

it.each(courses)('checks every active book and practice score in %s', (course, folder, first) => {
  const root = 'local-artifacts/' + course
  const sections: {classes: {id: string}[]}[] = json(root + '/structure.json').sections
  const books = new Set<string>()
  for (const {classes} of sections) {
    for (const {id} of classes) {
      const file = root + '/' + folder + '/' + id + '.json'
      books.add(id.includes('-m01-') && !existsSync(file) ? first : file)
    }
  }
  let repertoire = 0, rows = 0
  const errors: string[] = []
  for (const file of books) {
    const vectors: Record<string, Vector> = json(file).vectors
    for (const [id, score] of Object.entries(vectors ?? {})) {
      if (score.kind !== 'score') continue
      const {margin, width, preferred} = manualStaffLayout(score)
      const right = margin + width
      const key = file + '#' + id
      if (score.notes.some(note => note.x - 6 < margin || note.x + 6 > right)) errors.push(key + ' note')
      if (score.repertoire) {
        repertoire++
        if (preferred > 1209) errors.push(key + ' wider than the full reading column')
      }
      for (const svg of [score.svg, ...(score.examples ?? []).map(e => e.svg).filter(Boolean)]) {
        if (!svg) continue
        const {staves, lines} = engravedStaves(svg)
        for (const {first, last, spacing} of staves) {
          if (first.x1 < margin + 3 || first.x2 > right - 3) errors.push(key + ' staff')
          // Rounding up the fitted SVG width may add at most one source pixel.
          const displayGap = preferred * spacing / width
          if (displayGap < STAFF_LINE_GAP_PX - .001 || displayGap > STAFF_LINE_GAP_PX + spacing / width + .001)
            errors.push(key + ' spacing ' + displayGap)
          if (!score.repertoire) continue
          rows++
          const end = lines.find(l => l.x1 === l.x2 && Math.abs(l.x1 - first.x2) < 1 &&
            Math.min(l.y1, l.y2) <= first.y1 && Math.max(l.y1, l.y2) >= last.y1)
          if (!end || end.x1 + Number(end.attrs['stroke-width'] ?? 1) / 2 >= right) errors.push(key + ' barline')
        }
      }
    }
  }
  expect(errors).toEqual([])
  expect(repertoire).toBeGreaterThanOrEqual(60)
  expect(rows).toBeGreaterThanOrEqual(331)
}, 20000)

it('keeps each practice staff inside its reading frame', () => {
  for (const drill of readings) {
    for (const row of drill.rows) {
      const {staves} = engravedStaves(row.svg)
      expect(staves).toHaveLength(1)
      expect(staves[0].first.x1).toBeGreaterThan(20)
      expect(staves[0].first.x2).toBeLessThan(row.width - 20)
    }
  }
})

// The media mirror is available on the authoring machine, outside the Git checkout.
const dir = 'public/local-course-assets'
it.skipIf(!existsSync(dir + '/solfeo'))('keeps local question engravings inside their viewBox', () => {
  const errors: string[] = []
  const check = (name: string, svg: string, x: number, width: number) => {
    const {staves} = engravedStaves(svg, width / 4)
    for (const {first} of staves) {
      if (first.x1 < x + 2 || first.x2 > x + width - 2) errors.push(name)
    }
    return staves.length
  }
  let count = 0
  for (const file of readdirSync(dir, {recursive: true, encoding: 'utf8'})) {
    if (!file.endsWith('.svg')) continue
    const svg = readFileSync(dir + '/' + file, 'utf8')
    const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number)
    if (viewBox && check(file, svg, viewBox[0], viewBox[2])) count++
  }
  expect(count).toBeGreaterThanOrEqual(150)
  expect(errors).toEqual([])
})
