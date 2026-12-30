// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {MetricUnitExample} from '../metric-unit-example'
import {MetricUnitsChart} from '../metric-units-chart'
import {sizeModelText} from '../model-typography'

vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({tempo:100})}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))
vi.mock('../listen-example-card',()=>({ListenExampleCard:()=>null}))

it('gives each figure and dot its own label above the total in both 5.2 models',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<MetricUnitExample kind="dots" settings={{}}/>))
 const scores=host.querySelectorAll('svg[data-standard-staff]')
 expect(scores).toHaveLength(2)
 scores.forEach((score,i)=>{
  const labels=Array.from(score.querySelectorAll('text[y="135"]'))
  expect(labels).toHaveLength(3+i)
  expect(labels.filter(x=>x.textContent?.startsWith('Puntillo'))).toHaveLength(1)
  const xs=labels.map(x=>Number(x.getAttribute('x')))
  expect(xs.slice(1).every((x,j)=>x-xs[j]>=120)).toBe(true)
  expect(score.querySelectorAll('[marker-end]')).toHaveLength(labels.length)
  expect(score.querySelector('[data-model-text="summary"]')?.textContent).toContain('4 tiempos')
 })
 await act(async()=>root.unmount())
})

it('folds both the five-meter comparison and the individual meter charts',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<MetricUnitsChart/>))
 expect(host.querySelectorAll('details')).toHaveLength(1)
 const chart=host.querySelector('details')!
 const toggle=chart.querySelector('summary')!
 expect(toggle.textContent).toContain('Gráfica visual')
 expect(chart.open).toBe(false)
 toggle.click()
 expect(chart.open).toBe(true)
 expect(Array.from(chart.querySelectorAll('figure figcaption'),caption=>caption.textContent?.split(' · ')[0]))
  .toEqual(['4/4','3/4','2/4','6/8','2/2'])
 toggle.click()
 expect(chart.open).toBe(false)
 await act(async()=>root.render(<MetricUnitsChart meter="6/8"/>))
 expect(host.querySelector('details')?.open).toBe(false)
 expect(host.querySelector('summary')?.textContent).toBe('Gráfica visual · 6/8')
 expect(host.querySelectorAll('figure')).toHaveLength(1)
 await act(async()=>root.unmount())
})

it('compensates for the actual SVG scale and releases the observer',()=>{
 let resize!:(entries:{contentRect:{width:number;height:number}}[])=>void
 const disconnect=vi.fn()
 vi.stubGlobal('ResizeObserver',class {
  constructor(cb:typeof resize){resize=cb}
  observe(){}
  disconnect=disconnect
 })
 try{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 540 180')
  const cleanup=sizeModelText(svg)
  for(const scale of [1.2,1.5,2]){
   resize([{contentRect:{width:540*scale,height:180*scale}}])
   expect(parseFloat(svg.style.getPropertyValue('--model-px'))*scale).toBeCloseTo(1)
  }
  cleanup?.()
  expect(disconnect).toHaveBeenCalledOnce()
 }finally{vi.unstubAllGlobals()}
})
