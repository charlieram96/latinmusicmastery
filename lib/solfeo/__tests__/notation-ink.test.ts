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
 it('distinguishes explanatory text from notation and note names in either language',()=>{
  const label=(text:string,size:number,fill='#e77b13')=>notationInk('<text font-size="'+size+'" fill="'+fill+'">'+text+'</text>')
  expect(label('Apoyo',8)).toContain('data-model-text="label"')
  expect(label('Weak beat',8,'#65bca5')).toContain('data-model-text="label"')
  expect(label('Blanca con puntillo',13)).toContain('data-model-text="title"')
  expect(label('2 + 1 = 3 beats',12)).toContain('data-model-text="summary"')
  expect(label('Primer punto: +½',10,'#252723')).toContain('data-model-text="caption"')
  for(const symbol of ['4','Sol4','Fa𝄪5','V','III','mf','♮'])expect(label(symbol,9)).not.toContain('data-model-text')
 })
 it('preserves pedagogical color and transparent note interiors',()=>{
  const svg='<path fill="#f58215"/><path fill="none" stroke="#252723"/>'
  expect(notationInk(svg)).toBe('<path fill="#f58215"/><path fill="none" stroke="var(--notation-ink, currentColor)"/>')
 })
})
