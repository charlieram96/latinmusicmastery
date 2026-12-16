// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it } from 'vitest'

const stylesheet = readFileSync('app/course-frame.css', 'utf8')
const html = document.documentElement
const style = document.createElement('style')
const frame = document.createElement('main')
const scroller = document.createElement('div')
const outside = document.createElement('aside')

beforeEach(() => {
  style.textContent = stylesheet
  document.head.append(style)
  frame.setAttribute('data-course-frame', '')
  frame.append(scroller)
  document.body.append(outside, frame)
})

afterEach(() => {
  style.remove()
  frame.remove()
  outside.remove()
  html.classList.remove('dark')
  delete html.dataset.learningMode
})

it.each([
  ['classic', false, '#F4EFE8', '#1F1A16', '22px'],
  ['classic', true,  '#0D0B0A', '#FFFFFF', '22px'],
  ['kids',    false, '#E9F5EE', '#24314E', '30px'],
  ['kids',    true,  '#131732', '#FFFFFF', '30px'],
] as const)('scopes %s colors and notation to the lesson (dark = %s)', (world, dark, canvas, ink, radius) => {
  html.classList.toggle('dark', dark)
  html.dataset.learningMode = world
  const theme = getComputedStyle(frame)
  expect(theme.getPropertyValue('--course-bg')).toBe(canvas)
  expect(theme.getPropertyValue('--notation-ink')).toBe(ink)
  expect(theme.getPropertyValue('--course-r4')).toBe(radius)
  expect(theme.getPropertyValue('--primary')).toBe('')
  expect(theme.getPropertyValue('--background')).toBe('')
  const adjacent = getComputedStyle(outside)
  expect(adjacent.getPropertyValue('--course-bg')).toBe('')
  expect(adjacent.getPropertyValue('--notation-ink')).toBe('')
})

it('retains scrolling without reserving a gutter or changing adjacent UI', () => {
  const inner = getComputedStyle(scroller)
  expect(inner.scrollbarGutter).toBe('auto')
  expect(inner.scrollbarWidth).toBe('none')
  expect(inner.overflow).not.toBe('hidden')
  expect(getComputedStyle(outside).scrollbarWidth).not.toBe('none')
})
