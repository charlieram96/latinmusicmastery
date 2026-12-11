import {expect,it} from 'vitest'
import {jumpScore} from '../jump-score'
it.each([
 ['dc','12341234'],['ds','1234234'],['dcfine','123412'],['dsfine','123423'],
 ['dccoda','123124'],['dscoda','1212342356'],
])('plays the engraved directions in %s', (kind,expected)=>{
 const {order,bars,audio}=jumpScore(kind)
 expect(order.map(n=>n+1).join('')).toBe(expected)
 expect(audio.duration).toBe(expected.length*3)
 for(const bar of bars)expect(bar.reduce((sum,n)=>sum+n.beats,0)).toBe(4)
 expect(audio.events.map(e=>e.visualIndex)).toEqual(order.flatMap(i=>bars[i].map(n=>n.index)))
})

it.each([
 ['longDCFine','123456781234'],['longDSFine','123456782345'],
 ['longDCCoda','12345612378'],['longDSCoda','12345623478'],
 ['longTacet','123412345678'],['longVolta','1231245678']
])('keeps eight written measures and follows the marked route in %s',(kind,route)=>{
 const {bars,order,audio}=jumpScore(kind)
 expect(bars).toHaveLength(8)
 expect(order.map(i=>i+1).join('')).toBe(route)
 for(const notes of bars)expect(notes.reduce((sum,n)=>sum+n.beats,0)).toBe(4)
 expect(audio.events.map(e=>e.visualIndex)).toEqual(order.slice(kind==='longTacet'?4:0).flatMap(i=>bars[i].map(n=>n.index)))
})
