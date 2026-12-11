// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { CourseSearch } from '../course-search'

it('suggests modules and lessons as each unaccented prefix is typed', async () => {
  vi.stubGlobal('React', React)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const section = {id:'m8', title:'Repeticiones', href:'/?module=m8', totalItems:1, completedItems:0,
    classes:[{id:'l1', title:'Signos de repetición', href:'/?class=l1', totalItems:1, completedItems:0, isFree:true}]}
  try {
    await act(async () => root.render(<CourseSearch sections={[section]} es />))
    const input = host.querySelector('input')!
    for (const query of ['r','rep','repeticio','repeticiones','peticio','']) {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,query)
        input.dispatchEvent(new Event('input',{bubbles:true}))
      })
      expect(host.querySelectorAll('a').length).toBe(query==='repeticiones'?1:query==='peticio'||!query?0:2)
    }
  } finally {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
