// @vitest-environment jsdom
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe,it,expect} from 'vitest'
import {RhythmValueSymbol,RhythmGlyph} from '../rhythm-value-symbol'
import catalog from '@/lib/solfeo/rhythm-symbols.json'

describe('shared Solfeo notation',()=>{
 it('fits all nine complete notes and rests, including three dots, in the unchanged viewport',()=>{
  for(const rest of [false,true])for(let index=0;index<9;index++)for(let dots=0;dots<=3;dots++){
   const doc=new DOMParser().parseFromString(renderToStaticMarkup(<RhythmValueSymbol index={index} rest={rest} dots={dots}/>),'image/svg+xml')
   expect(doc.documentElement.getAttribute('viewBox')).toBe('0 0 80 52')
   const group=doc.querySelector('[data-rhythm-glyph]')!
   const [x,y,sx,sy]=group.getAttribute('transform')!.match(/-?\d+(?:\.\d+)?/g)!.map(Number)
   expect(sx).toBe(-sy)
   const glyph=(rest?catalog.rests:catalog.notes)[index]
   expect(group.querySelector('path')!.getAttribute('d')).toBe(glyph.path)
   expect(group.querySelectorAll('[data-augmentation-dot]')).toHaveLength(dots)
   const [left,bottom,right,top]=glyph.bounds
   const end=right+(dots?100+(dots-1)*180+catalog.dot.bounds[2]:0)
   expect(x+left*sx).toBeGreaterThanOrEqual(0)
   expect(x+end*sx).toBeLessThanOrEqual(80)
   expect(y-top*sx).toBeGreaterThanOrEqual(0)
   expect(y-bottom*sx).toBeLessThanOrEqual(52)
  }
 })
 it('keeps the approved tree head anchors and size without a webfont dependency',()=>{
  const markup=renderToStaticMarkup(<svg><RhythmGlyph index={3} x={620} y={42} size={52} centerHead/></svg>)
  expect(markup).toContain('translate(611.55 42) scale(0.052 -0.052)')
  expect(markup).not.toContain('<text')
 })
})
