// @vitest-environment jsdom
import React, {act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect, it, vi} from 'vitest'
import {Hearing} from '../hearing-journey'

Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
vi.mock('framer-motion',()=>({useReducedMotion:()=>false}))

it.each([true,false])('pairs four distinct anatomical views with the localized animation, es=%s',es=>{
  const host=document.createElement('div')
  document.body.append(host)
  const root=createRoot(host)
  const frame=vi.spyOn(window,'requestAnimationFrame').mockReturnValue(1)
  try{
    act(()=>root.render(<Hearing es={es}/>))
    const cards=host.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')
    expect(cards).toHaveLength(4)
    expect(Array.from(cards,b=>b.querySelector('image')?.getAttribute('href')?.split('/').pop()))
      .toEqual([es?'ear-es.jpg':'ear-en.jpg','ossicles.jpg','cochlea.png','temporal.png'])
    const play=host.querySelector<HTMLButtonElement>('section button')!
    const seek=host.querySelector<HTMLInputElement>('input[type=range]')!
    const tick=(seconds:number)=>act(()=>frame.mock.calls.at(-1)![0](performance.now()+seconds*1000))
    act(()=>play.click())
    tick(5)
    expect(cards[1].getAttribute('aria-pressed')).toBe('true')
    act(()=>play.click())
    expect(play.textContent).toBe(es?'Continuar':'Resume')
    act(()=>cards[2].click())
    expect(seek.value).toBe('10')
    expect(seek.getAttribute('aria-valuetext')).toBe(es?'Cóclea':'Cochlea')
    act(()=>play.click())
    tick(7)
    expect(play.textContent).toBe(es?'Repetir':'Replay')
    act(()=>play.click())
    expect(seek.value).toBe('0')
    expect(play.textContent).toBe(es?'Pausar':'Pause')
  }finally{
    act(()=>root.unmount())
    host.remove()
    frame.mockRestore()
  }
})
