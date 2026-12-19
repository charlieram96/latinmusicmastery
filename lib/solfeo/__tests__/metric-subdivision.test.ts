import {expect, it} from 'vitest'
import {groupSubdivisionLabels} from '../metric-subdivision'

it.each([4,6,8])('centers one label below %i eighths without changing the score',count=>{
  const notes=Array.from({length:count},(_,i)=>({x:318+i*29,y:58,dur:8}))
  const svg='<path id="beam"/>'+'<text x="12">subdivisión</text>'.repeat(count)
  const result=groupSubdivisionLabels({svg,notes},true)
  expect(result.match(/<text /g)).toHaveLength(1)
  expect(result).toContain('>Unidad de subdivisión</text>')
  expect(result).toContain('x="'+(318+(count-1)*29/2)+'"')
  expect(result).toContain('M313 92v3')
  expect(result).toContain('H'+(323+(count-1)*29)+'v-3')
  expect(result).toContain('<path id="beam"/>')
  expect(groupSubdivisionLabels({svg,notes},false)).toContain('>Beat subdivision</text>')
  expect(groupSubdivisionLabels({svg:result,notes},true)).toBe(result)
})
