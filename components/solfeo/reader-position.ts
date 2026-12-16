'use client'

import { createContext } from 'react'

/** Printed page references and the navigation menu share the live reader's numbering. */
export const ReaderPosition = createContext<{page: number; pages: number} | null>(null)
