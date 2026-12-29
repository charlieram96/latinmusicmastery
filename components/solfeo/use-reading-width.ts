'use client'
import {useLayoutEffect,useState,type RefObject} from 'react'
import {MANUAL_STAFF_WIDTH} from '@/lib/solfeo/staff-display'

/** Re-space sparse scores to fit the column without scaling the notation. */
export function useReadingWidth(ref:RefObject<HTMLElement|null>,enabled=true){
 const [width,setWidth]=useState(MANUAL_STAFF_WIDTH)
 useLayoutEffect(()=>{
  const node=ref.current
  if(!enabled||!node||typeof ResizeObserver==='undefined')return
  const observer=new ResizeObserver(([entry])=>{
   const available=Math.floor(entry.contentRect.width)
   if(available>0)setWidth(Math.min(MANUAL_STAFF_WIDTH,available))
  })
  observer.observe(node)
  return ()=>observer.disconnect()
 },[ref,enabled])
 return width
}
