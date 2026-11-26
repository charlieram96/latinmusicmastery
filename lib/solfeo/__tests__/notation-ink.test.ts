import {describe,it,expect} from 'vitest'
import {notationInk} from '../notation-ink'
import reading from '../reading-sing-data.json'
describe('shared notation theme',()=>{
 it('normalizes every authored reading staff without removing notation',()=>{
  for(const routine of reading)for(const row of routine.rows){
   const themed=notationInk(row.svg)
   expect(themed).not.toMatch(/#252723|#686d67/)
   expect(themed.match(/<path/g)?.length).toBe(row.svg.match(/<path/g)?.length)
   expect(themed).toContain('--notation-ink')
  }
 })
 it('preserves pedagogical color and transparent note interiors',()=>{
  const svg='<path fill="#f58215"/><path fill="none" stroke="#252723"/>'
  expect(notationInk(svg)).toBe('<path fill="#f58215"/><path fill="none" stroke="var(--notation-ink, currentColor)"/>')
 })
})
