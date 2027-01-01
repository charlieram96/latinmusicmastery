'use client'

import { useReaderPanel } from '@/components/course/illustrated-reader'

import { useState } from 'react'
import { Mic } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { BOOK_SOUND_STOP } from '@/lib/solfeo/book-playback'
import { VoiceSetup } from './voice-setup'
import type { VoiceProfile } from '@/lib/audio/voice-check'

export function VoiceSetupButton({ es, onOpen }: { es: boolean; onOpen?: () => void }) {
  const [open, setOpen] = useState(false)
  const title = es ? 'Preparación vocal' : 'Voice setup'
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) {
          onOpen?.()
          window.dispatchEvent(new Event(BOOK_SOUND_STOP))
        }
        setOpen(value)
      }}
    >
      <DialogTrigger asChild>
        <Button data-console-key="voice" variant="outline" size="icon" title={title} aria-label={title}>
          <Mic size={17} />
          <span className="cf-tool-name">{title}</span>
        </Button>
      </DialogTrigger>
      <VoiceDialogContent es={es} onClose={() => setOpen(false)} />
    </Dialog>
  )
}

export function VoiceDialogContent({
  es,
  onClose,
  onPractice,
}: {
  es: boolean
  onClose: () => void
  onPractice?: (profile: VoiceProfile) => void
}) {
  const title = es ? 'Preparación vocal' : 'Voice setup'
  const panel = useReaderPanel('voice')
  return (
    <DialogContent {...panel}
      showCloseButton={false}
      aria-describedby={undefined}
      className="max-h-[92dvh] w-[min(940px,96vw)] max-w-none gap-0 overflow-y-auto rounded-[22px] border-none p-0 sm:max-w-none"
    >
      <DialogTitle className="sr-only">{title}</DialogTitle>
      <VoiceSetup es={es} practice={!!onPractice} onClose={onClose} onComplete={onPractice ?? onClose} />
    </DialogContent>
  )
}
