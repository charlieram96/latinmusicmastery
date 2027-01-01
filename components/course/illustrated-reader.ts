'use client'

import { createContext, useContext } from 'react'

// React portals keep the reader context even when a menu opens outside the frame.
export const IllustratedReader = createContext<string | undefined>(undefined)

export function useReaderPanel(name: 'pages' | 'narration' | 'sound' | 'voice' | 'tool' | 'editor' | 'more') {
  const world = useContext(IllustratedReader)
  return world ? { 'data-reader-panel': name, 'data-reader-world': world } : undefined
}
