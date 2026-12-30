'use client'

import {useState,type CSSProperties} from 'react'
import {AgogicSampleTable} from './agogic-sample-table'
import {TempoSampleTable} from './tempo-sample-table'
import {useBookTranslation} from './use-book-translation'

// Use the original term so a repeated sign keeps its shade across lessons and languages.
function signColor(term:string){
 let hue=0
 // Spread adjacent headings in this module apart, keeping the background dark for light text.
 for(const letter of term)hue=(1567*hue+letter.charCodeAt(0))%3600
 return `hsl(${hue/10} 44% 28%)`
}

export function ExpressionChart({html,term}:{html:string;term?:string}){
 const {t}=useBookTranslation()
 const [open,setOpen]=useState(false)
 const category=html.match(/data-expression-table="([^"]+)"/)?.[1]??(term?'placement':'tempo-character')
 const heading=html.match(/<header>\s*<strong>([^<]+)<\/strong>\s*<span>([^<]+)<\/span>\s*<\/header>/)
  ??html.match(/<strong>([^<]+)<\/strong>/)
 if(!heading)return <div dangerouslySetInnerHTML={{__html:html}}/>
 const title=[heading[1],term?t(term):heading[2]].filter(Boolean).join(' · ')
 const body=html.replace(heading[0],'')
 const sample=['agogics','mixed','articulation','ornaments'].includes(category)
 const style=term?{'--table-band':signColor(term)} as CSSProperties:undefined

 // Unmount each audio player on close so its cleanup cancels both count-in and playback.
 return <details data-visual-table data-expression-chart={category} style={style}
  onToggle={event=>setOpen(event.currentTarget.open)}>
  <summary><span>{title}</span></summary>
  {category==='tempo'?open&&<TempoSampleTable html={body}/>:sample?
   open&&<AgogicSampleTable html={body} mixed={category==='mixed'} articulation={category==='articulation'} ornaments={category==='ornaments'}/>
   :<div dangerouslySetInnerHTML={{__html:body}}/>}
 </details>
}
