// @vitest-environment jsdom
import React, {act} from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { CourseSearch } from '@/components/solfeo/course-search'

// Model the mount/unmount boundary without running the floating layout engine in jsdom.
vi.mock('../course-tool', () => ({
  CourseTool({children, label}: {children: React.ReactNode, label:string}) {
    const [open, setOpen] = React.useState(false)
    return <><button onClick={() => setOpen(!open)}>{label}</button>{open && children}</>
  },
}))

it('retains the query and suggestions when the header tool is reopened', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.createElement('div')
  const root = createRoot(host)
  document.body.append(host)
  const section = {id:'m', title:'Lectura', href:'/?module=m', totalItems:1, completedItems:0, classes:[]}
  try {
    await act(async () => root.render(<CourseSearch es asTool sections={[section]}/>))
    const toggle = host.querySelector('button')!
    expect(toggle.textContent).toBe('Buscar un tema en Solfeo')
    act(() => toggle.click())
    const input = host.querySelector('input')!
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'lect')
      input.dispatchEvent(new Event('input', { bubbles:true }))
    })
    act(() => toggle.click())
    expect(host.querySelector('input')).toBeNull()
    act(() => toggle.click())
    expect(host.querySelector('input')?.value).toBe('lect')
    act(() => host.querySelector('input')?.focus())
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/?module=m')
  } finally {
    act(() => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
