'use client'

import type {KeyboardEvent,PointerEvent} from 'react'
import layout from './trace-layout.module.css'

// A page can contain many drawings. Keep Space local to the selected
// surface, leaving inputs, nested controls and the rest of the page alone.
export function traceKeyboard(advance?:()=>void){
  if(!advance)return {}
  return {
    'aria-keyshortcuts':'Space',
    tabIndex:0,
    onPointerDownCapture(event:PointerEvent<SVGSVGElement|HTMLDivElement>){
      if(!(event.target as Element).closest('[role="button"],button,input,select,textarea'))
        event.currentTarget.focus({preventScroll:true})
    },
    onKeyDown:traceSpace(advance),
  }
}

export function traceSpace(advance:()=>void){
  return (event:KeyboardEvent)=>{
    if(event.defaultPrevented||event.target!==event.currentTarget||event.nativeEvent.isComposing||
      event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
      (event.key!==' '&&event.code!=='Space'))return
    event.preventDefault()
    event.stopPropagation()
    if(!event.repeat)advance()
  }
}

export function TraceKeyboardHint({es}:{es:boolean}){
  return <span data-trace-hint className={layout.keyboardHint}>{es?
    <>Selecciona el dibujo con un clic o con <kbd>Tab</kbd> y pulsa la <kbd>barra espaciadora</kbd> una vez por trazo.</>:
    <>Select the drawing with a click or <kbd>Tab</kbd> and press the <kbd>spacebar</kbd> once per stroke.</>}
  </span>
}
