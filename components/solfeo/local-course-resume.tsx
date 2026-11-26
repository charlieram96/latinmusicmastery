'use client'
import {useEffect} from 'react'
export const SOLFEO_RESUME_KEY='lmm:solfeo:last-visited-class'
/** A visit is a resume bookmark, never a completion or grade. */
export function RememberSolfeoClass({classId}:{classId:string}){
 useEffect(()=>{try{localStorage.setItem(SOLFEO_RESUME_KEY,classId)}catch{}},[classId])
 return null
}
