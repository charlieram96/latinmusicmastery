// @vitest-environment jsdom
import React, {act} from 'react'
import {createRoot} from 'react-dom/client'
import {readFileSync} from 'node:fs'
import {afterEach, expect, it, vi} from 'vitest'
import {ListeningScore} from '../listening-score'
import {ManualBookPage, ManualVectorContext, type ManualPage} from '../manual-book-page'

vi.mock('@/components/language-provider', () => ({useTranslation: () => ({locale:'es', t:(s:string) => s})}))
vi.mock('@/components/learning-mode/store', () => ({useLearningMode: () => 'classic'}))
vi.mock('../use-book-translation', () => ({useBookTranslation: () => ({es:true, t:(s:string) => s, svg:(s:string) => s})}))
vi.mock('../use-note-demonstration', () => ({useNoteDemonstration: () => ({active:null, playing:false, stop:vi.fn()})}))
const play = vi.fn()
vi.mock('../use-book-audio', () => ({useBookAudio: () => ({
  active:[], continuations:[], playing:false, stop:vi.fn(), tempoFor:(bpm:number) => bpm, play,
})}))

Object.assign(globalThis, {React, IS_REACT_ACT_ENVIRONMENT:true})
const host = document.createElement('div')
const original = Object.getOwnPropertyDescriptor(SVGElement.prototype, 'getBBox')
afterEach(() => {
  vi.restoreAllMocks()
  if (original) Object.defineProperty(SVGElement.prototype, 'getBBox', original)
  else Reflect.deleteProperty(SVGElement.prototype, 'getBBox')
})

function mockScore(height: number) {
  Object.defineProperty(SVGElement.prototype, 'getBBox', {configurable:true, value:() => ({y:0, height})})
  return vi.spyOn(SVGElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 700, 200))
}

it('keeps the staff scale, room for live labels, and any lower arrows or slurs', async () => {
  const root = createRoot(host)
  const frame = '0 -10 595.28 204'
  const render = (label:string, fit=true) => act(async () => root.render(
    <ListeningScore aria-label={label} fit={fit} viewBox={frame} reserveBottom={111}/>
  ))
  const box = () => host.querySelector('svg')?.getAttribute('viewBox')
  mockScore(90)
  await render('Notas')
  expect(box()).toBe('0 -10 595.28 121')
  mockScore(144)
  await render('Flechas')
  expect(box()).toBe('0 -10 595.28 158')
  await render('Ilustración', false)
  expect(box()).toBe(frame)
  await act(async () => root.unmount())
})

it('ignores hidden systems while retaining annotations within a scaled excerpt', async () => {
  const root = createRoot(host)
  mockScore(500).mockImplementation(function (this: SVGElement) {
    const [top, height] = this.id.split('-').map(Number)
    return new DOMRect(0, top, 800, height)
  })
  await act(async () => root.render(
    <ListeningScore id="100-240" viewBox="0 150 400 120">
      <svg id="0-900" y="150" height="100">
        <g data-score-engraving>
          <path id="120-100"/><path id="340-100"/>
        </g>
      </svg>
      <g id="220-20"/>
    </ListeningScore>
  ))
  expect(host.querySelector('svg')?.getAttribute('viewBox')).toBe('0 150 400 74')
  await act(async () => root.unmount())
})

it('pairs each of the four 5.3 practice scores with its own player immediately below', async () => {
  const root = createRoot(host)
  const book = JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-c03.json','utf8'))
  const page: ManualPage = book.practice[0]
  await act(async () => root.render(
    <ManualVectorContext.Provider value={book.vectors}>
      <ManualBookPage page={page} settings={{bpm:100}} practice/>
    </ManualVectorContext.Provider>
  ))
  const scores = host.querySelectorAll('[data-staff-viewport]')
  expect(scores).toHaveLength(4)
  for (const score of scores) {
    const controls = score.nextElementSibling
    expect(controls?.hasAttribute('data-listening-controls')).toBe(true)
    const button = controls?.querySelector<HTMLButtonElement>('[data-listen-example]')
    expect(button).toBeTruthy()
    await act(async () => button!.click())
  }
  expect(play.mock.calls.map(call => call[1])).toEqual(page.blocks.filter(b => b.vector).map(b => b.vector))
  await act(async () => root.unmount())
})
