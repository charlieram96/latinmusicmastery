import { describe, expect, it } from 'vitest'
import { buildFaq } from '../faq'

// A fake translator that echoes the key plus its params, so we can see what was interpolated.
const t = (key: string, params?: Record<string, string | number>) =>
  params ? `${key}|${Object.entries(params).map(([k, v]) => `${k}=${v}`).join('|')}` : key

describe('buildFaq', () => {
  it('has the three categories in order', () => {
    const faq = buildFaq(t)
    expect(faq.map(c => c.id)).toEqual(['getting-started', 'billing', 'playsense'])
    expect(faq.every(c => c.items.length > 0)).toBe(true)
  })
  it('interpolates formatted prices into the cost answer', () => {
    const cost = buildFaq(t)[1].items[0]
    expect(cost.a).toBe('solfeoPlan.priceFaq|base=$19.99')
  })
  it('only advertises the available course', () => {
    expect(buildFaq(t)[0].items[1].a).toBe('solfeoPlan.only')
  })
  it('never mentions a free trial, Cuatro, Tango or Bossa nova keys', () => {
    const all = JSON.stringify(buildFaq(t))
    expect(all).not.toMatch(/trial|cuatro|tango|bossa/i)
  })
})
