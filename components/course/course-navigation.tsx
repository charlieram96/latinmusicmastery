'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { LessonSidebar, type LessonSidebarProps } from '@/components/class-viewer/lesson-viewer/lesson-sidebar'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { lessonNumberInOrder } from '@/lib/solfeo/hybrid'
import { moduleOverviewHref } from '@/lib/courses/structure'

export interface Trail {
  index: number
  label: string
  done: boolean[]
}

interface Navigation {
  number?: string
  moduleNumber: number
  moduleHref?: string
  title: string
  trail?: Trail
  publish: (path?: Trail) => void
  open: () => void
  tools?: ReactNode
  header?: HTMLElement | null
}
const NavigationContext = createContext<Navigation | null>(null)
export const useCourseNavigation = () => useContext(NavigationContext)

// Book activities are selected inside the reader. Publish only changes to the trail,
// so audio clock updates cannot reset a menu or shift its scroll position.
export function useBookTrail(index: number, label: string, done: boolean[]) {
  const publish = useCourseNavigation()?.publish
  const marks = done.map(value => value ? '1' : '0').join('')
  useEffect(() => {
    if (!publish) return
    publish({ index, label, done: [...marks].map(value => value === '1') })
    return () => publish(undefined)
  }, [index, label, marks, publish])
}

function selectedKey(menu: LessonSidebarProps) {
  return menu.currentClassId ?? menu.currentSectionId ?? menu.courseId
}

export function CourseNavigation({ menu, trail, header, tools, children }: {
  menu?: LessonSidebarProps
  trail?: Trail
  tools?: ReactNode
  header?: HTMLElement | null
  children: ReactNode
}) {
  const [book, publish] = useState<Trail>()
  const [open, setOpen] = useState(false)
  if (!menu) return <>{children}</>
  const moduleIndex = menu.sections.findIndex(section => section.id === menu.currentSectionId ||
    section.classes.some(c => c.id === menu.currentClassId))
  const section = menu.sections[moduleIndex]
  const index = section?.classes.findIndex(c => c.id === menu.currentClassId) ?? -1
  const number = index < 0 ? undefined : (moduleIndex + 1) + '.' + lessonNumberInOrder(section.classes[index], index)
  const active = trail ?? book
  const value: Navigation = {
    number, title: menu.courseTitle, moduleNumber: moduleIndex + 1, trail: active, publish, header, tools,
    moduleHref: section && (section.href ?? moduleOverviewHref(menu.courseId, section.id)),
    open: () => setOpen(true),
  }
  return <NavigationContext.Provider value={value}>
    <LessonSidebar key={selectedKey(menu)} {...menu} frame="desktop" trail={active}/>
    {children}
    {open && <Sheet open onOpenChange={setOpen}>
      <SheetContent side="left" data-course-frame data-path-sheet className="p-0">
        <SheetTitle className="sr-only">{menu.courseTitle}</SheetTitle>
        <LessonSidebar {...menu} frame="sheet" collapsed={false} trail={active} onToggle={() => setOpen(false)}/>
      </SheetContent>
    </Sheet>}
  </NavigationContext.Provider>
}
