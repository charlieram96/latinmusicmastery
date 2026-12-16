'use client'

import { getTranslation } from '@/lib/i18n'
import { PanelBottomClose, PanelBottomOpen } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'

export function ControlToggle({ hidden, controls, onClick }: { hidden: boolean; controls: string; onClick: () => void }) {
  const { locale } = useTranslation()
  const label = getTranslation(locale, hidden ? 'courseFrame.showBar' : 'courseFrame.hideBar')
  const Icon = hidden ? PanelBottomOpen : PanelBottomClose
  return <button type="button" className="cf-icon lx-bottom-toggle" onClick={onClick}
    aria-expanded={!hidden} aria-controls={controls} title={label} aria-label={label}><Icon size={17}/></button>
}
