'use client'

import {useExampleClick} from '@/lib/solfeo/example-click'
import {useBookTranslation} from './use-book-translation'

/** All example controls share the same live click gate, separate from the count-in. */
export function ExampleMetronome(){
 const {es}=useBookTranslation()
 const [enabled,setEnabled]=useExampleClick()
 return <label className="flex w-fit cursor-pointer items-center gap-2 text-sm"
   title={es?'La cuenta previa siempre suena.':'The count-in always plays.'}>
  <input type="checkbox" checked={enabled} onChange={event=>setEnabled(event.target.checked)}/>
  {es?'Activar metrónomo':'Enable metronome'}
 </label>
}
