'use client'

import { useSyncExternalStore, type ReactNode } from 'react'
import { ArrowLeftRight, Check } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useTranslation } from '@/components/language-provider'
import type { WorkspaceController } from './use-workspace-layout'

const phone = '(max-width:640px)'
function subscribe(update: () => void) {
  const screen = window.matchMedia?.(phone)
  screen?.addEventListener?.('change', update)
  return () => screen?.removeEventListener?.('change', update)
}

export function usePhoneView() {
  return useSyncExternalStore(subscribe, () => !!window.matchMedia?.(phone).matches, () => false)
}

export function PhoneViewSheet({controller, open, onChange, onSelectLayout, staff, size, download, kids}: {
  controller: WorkspaceController; open: boolean; onChange: (value: boolean)=>void
  onSelectLayout: () => void
  staff: ReactNode; size: ReactNode; download: ReactNode; kids: boolean
}) {
  const {t} = useTranslation()
  return <Sheet open={open} onOpenChange={onChange}>
    <SheetContent side="bottom" data-course-frame="" className="cf-view-sheet" aria-describedby={undefined}>
      <SheetTitle>{t('dashboard.classViewer.phone.view')}</SheetTitle>
      <h3>{t('dashboard.classViewer.phone.layout')}</h3>
      <div className="cf-view-options">
        {controller.layouts.filter(layout => layout !== 'side' && (!kids || layout==='video' || layout==='music')).map(layout =>
          <button key={layout} type="button" aria-pressed={controller.layout===layout} onClick={() => { onSelectLayout(); controller.setLayout(layout) }}>
            {t('lessonWorkspace.'+layout)}{controller.layout===layout && <Check size={16}/>}
          </button>)}
        {!kids && <button type="button" onClick={controller.swap}><ArrowLeftRight size={16}/>{t('lessonWorkspace.swap')}</button>}
      </div>
      <h3>{t('dashboard.classViewer.phone.staff')}</h3>
      {staff}
      <h3>{t('dashboard.classViewer.phone.size')}</h3>
      {size}
      {download && <div className="cf-phone-download">{t('playsenseExport.title')}{download}</div>}
    </SheetContent>
  </Sheet>
}
