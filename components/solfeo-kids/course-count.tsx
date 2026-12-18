'use client'
import {useLearningMode} from '@/components/learning-mode/store'
import {visibleSolfeoSections} from '@/lib/solfeo/hybrid'

export function CourseCount({sections,es}:{sections:{id:string;count:number}[];es:boolean}){
 const visible=visibleSolfeoSections(sections,useLearningMode()==='kids')
 return <span>{visible.length} {es?'módulos':'modules'} · {visible.reduce((sum,s)=>sum+s.count,0)} {es?'clases':'lessons'}</span>
}
