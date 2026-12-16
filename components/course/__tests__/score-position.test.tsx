// @vitest-environment jsdom
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {expect,it} from 'vitest'
import type {ScoreDocument} from '@/components/playsense-studio/shared/score-model/types'
import {ScorePosition} from '@/components/playsense-studio/player/transport/score-position'

const score={
  initialTempo:120,initialTimeSignature:[4,4],tracks:[{measures:[
    {number:1,events:[]},{number:2,events:[],timeSignature:[3,4],tempoChange:60}
  ]}]
} as unknown as ScoreDocument
function display(cursorMs:number,visible=true){
  const el=document.createElement('div')
  el.innerHTML=renderToStaticMarkup(<ScorePosition score={score} track={0} cursorMs={cursorMs} visible={visible} es/>)
  return Array.from(el.querySelectorAll('span'),row=>row.textContent)
}
it('reports the existing score cursor with the local meter and tempo',()=>{
  expect(display(1500)).toEqual(['Compás1 / 2','Tiempo4'])
  expect(display(2000)).toEqual(['Compás2 / 2','Tiempo1'])
  expect(display(3000)).toEqual(['Compás2 / 2','Tiempo2'])
})
it('leaves the cursor blank before and between scored sections',()=>{
  expect(display(-500)).toEqual(['Compás– / 2','Tiempo–'])
  expect(display(2000,false)).toEqual(['Compás– / 2','Tiempo–'])
})
