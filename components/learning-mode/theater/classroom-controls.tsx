'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export const ClassroomDock = createContext<HTMLElement | null>(null)

/** Only the controls move out of the board. In native fullscreen they
 * must remain inside the element the browser promotes to the top layer. */
export function ClassroomControls({children}: {children: ReactNode}) {
  const dock = useContext(ClassroomDock)
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    if (!dock) return
    const update = () => setFullscreen(!!document.fullscreenElement && !document.fullscreenElement.contains(dock))
    update()
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [dock])
  return dock && !fullscreen ? createPortal(children, dock) : children
}
