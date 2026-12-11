'use client'
import {CourseSequenceHeader} from '@/components/solfeo/course-sequence-navigation'

import Link from 'next/link'
import { partLabels } from '@/lib/courses/lesson-parts'
import { TimbalTheater } from '@/components/learning-mode/theater/timbal-theater'
import { timbalScene } from '@/components/learning-mode/theater/timbal-scenes'
import { useLearningMode } from '@/components/learning-mode/store'
import { LessonVideoPlayer } from '@/components/class-viewer/lesson-viewer/lesson-video-player'
import { useTranslation } from '@/components/language-provider'
import { pick } from '@/lib/i18n/localize'
import { AdminText } from '@/components/admin/admin-text'


import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Layers, ListMusic, Unlock } from 'lucide-react'
import styles from './course-studio.module.css'
import { AddItemBar } from './add-item-bar'
import { ClassItemRow } from './class-item-row'
import type { ClassItem, ClassItemType } from '@/types/modules'
import type { ClassWithItems, SectionWithClasses } from './types'

interface ClassCanvasProps {
  section: SectionWithClasses | null
  cls: ClassWithItems | null
  moduleIndex: number
  classIndex: number
  localPreview?: boolean
  hasModules: boolean
  activeItemId: string | null
  onAddItem: (classId: string, type: ClassItemType) => Promise<void> | void
  onSelectItem: (itemId: string) => void
  onDeleteItem: (itemId: string) => void
  onReorderItems: (classId: string, items: ClassItem[]) => void
}

export function ClassCanvas({
  section,
  cls,
  moduleIndex,
  classIndex,
  hasModules,
  localPreview,
  activeItemId,
  onAddItem,
  onSelectItem,
  onDeleteItem,
  onReorderItems,
}: ClassCanvasProps) {
  const learningMode = useLearningMode()
  const { locale, t } = useTranslation()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  if (!cls || !section) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="max-w-sm text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-surface">
            {hasModules ? (
              <ListMusic className="h-5 w-5 text-muted-foreground/60" />
            ) : (
              <Layers className="h-5 w-5 text-muted-foreground/60" />
            )}
          </span>
          <h2 className="mb-1.5 font-heading text-base font-semibold text-foreground">
            {hasModules ? <AdminText text={"No class selected"} /> : 'Start with a module'}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {hasModules
              ? <AdminText text={"Pick a class from the outline, or add one inside a module to begin building."} />
              : 'Create your first module in the outline, add a class inside it, and the builder opens right here.'}
          </p>
        </div>
      </div>
    )
  }

  const handleItemDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = cls.items.findIndex((i) => i.id === active.id)
    const newIndex = cls.items.findIndex((i) => i.id === over.id)
    onReorderItems(cls.id, arrayMove(cls.items, oldIndex, newIndex))
  }

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 py-7 md:px-8">
      {learningMode === 'kids' && timbalScene(cls.id) && <div className="mb-6"><TimbalTheater classId={cls.id} empty={!cls.items.some(item => item.item_type === 'VIDEO' && item.video_url)}>
        {cls.items.find(item => item.item_type === 'VIDEO' && item.video_url)?.video_url ? <LessonVideoPlayer src={cls.items.find(item => item.item_type === 'VIDEO' && item.video_url)!.video_url!}/> : <div className="flex min-h-48 items-center justify-center p-8 text-center"><p>{locale === 'es' ? 'Escenario listo para el video de esta clase.' : 'The stage is ready for this class video.'}</p></div>}
      </TimbalTheater></div>}
      <ClassHeader cls={cls} moduleIndex={moduleIndex} classIndex={classIndex} />
      {cls.items.length>0&&<nav aria-label={locale==='es'?'Elementos de la clase':'Class elements'} className="lmm-activity-tabs mt-5 grid w-full auto-cols-[minmax(100px,1fr)] grid-flow-col gap-1 overflow-x-auto border-b pb-2">
        {cls.items.map((item,index)=><button key={item.id} type="button" onClick={()=>onSelectItem(item.id)} aria-current={activeItemId===item.id?'step':undefined} className={`min-w-0 rounded-lg px-3 py-3 text-center text-sm font-semibold focus-visible:outline-primary ${activeItemId===item.id?'bg-primary text-primary-foreground':'hover:bg-primary/10'}`}>{partLabels(cls.items,t)[index]}</button>)}
      </nav>}

      <CourseSequenceHeader/>
      <div className="mt-6 space-y-2">
        {cls.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-warm-surface/50 px-6 py-8 text-center">
            <p className="text-sm font-medium text-foreground/80"><AdminText text={"This class is empty"} /></p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground"> <AdminText text={"Add a video lesson, a quiz, an exercise, or a jam session below."} /> </p>
          </div>
        ) : (
          <DndContext
            id={`items-dnd-${cls.id}`}
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleItemDragEnd}
          >
            <SortableContext
              items={cls.items.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              {cls.items.map((item, i) => (
                <div
                  key={item.id}
                  className={styles.rise}
                  style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
                >
                  <ClassItemRow
                    item={item}
                    active={item.id === activeItemId}
                    onSelect={() => onSelectItem(item.id)}
                    onDelete={() => onDeleteItem(item.id)}
                  />
                </div>
              ))}
            </SortableContext>
          </DndContext>
        )}

        <div className="pt-2">
          <AddItemBar onAdd={(type) => onAddItem(cls.id, type)} />
        </div>
      </div>
      {localPreview && cls.id.startsWith('local-solfeo-') && <div className="mt-6 space-y-3">
        <Link href={`/solfeo-preview?class=${cls.id}`} target="_blank" className="text-sm font-medium text-primary"><AdminText text="Preview" /> ↗</Link>
      </div>}
    </div>
  )
}

interface ClassHeaderProps {
  cls: ClassWithItems
  moduleIndex: number
  classIndex: number
}

/** Read-only header — title/description/free/delete are edited in the drawer. */
function ClassHeader({ cls, moduleIndex, classIndex }: ClassHeaderProps) {
  const { locale, t } = useTranslation()
  return (
    <header className={styles.rise}>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold"> <AdminText text={"Module"} /> {moduleIndex + 1} <AdminText text={"· Class"} /> {classIndex + 1}
        </span>
        {cls.is_free && (
          <span className="flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] font-medium text-gold">
            <Unlock className="h-2.5 w-2.5" /> <AdminText text={"Free preview"} /> </span>
        )}
      </div>

      <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground">
        {pick(locale, cls.title, cls.title_es ?? '') || 'Untitled class'}
      </h2>

      {cls.description && (
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{pick(locale, cls.description, cls.description_es ?? '')}</p>
      )}
    </header>
  )
}
