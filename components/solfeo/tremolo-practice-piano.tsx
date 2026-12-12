'use client'
import {useState} from 'react'
import {lessonNote} from '@/lib/solfeo/notes'
import {useNoteDemonstration, type DemonstrationSettings} from './use-note-demonstration'

const naturals = ['C4','D4','E4','F4','G4','A4','B4']
const names = ['do','re','mi','fa','sol','la','si']
const sharps = ['C#4','D#4','F#4','G#4','A#4']
import {tremoloPair} from '@/lib/solfeo/tremolo-performance'
export {tremoloPair}
const shortcuts = ['F','J']

export function TremoloPracticePiano({es,settings,demoIndex}:{es:boolean;settings:DemonstrationSettings;demoIndex:number|null}){
 const [open,setOpen]=useState(true)
 const player=useNoteDemonstration(settings)
 const pitches=[...naturals,...sharps]
 function play(pitch:string){
  void player.play([{pitch,frequency:lessonNote(pitch).frequency,beats:.4,index:pitches.indexOf(pitch)}],{preview:true})
 }
 const active=player.active!==null?pitches[player.active]:demoIndex!==null?tremoloPair[demoIndex%2]:undefined
 return <details open={open} onToggle={e=>{setOpen(e.currentTarget.open);if(!e.currentTarget.open)player.stop()}}
  className="mx-auto my-4 max-w-xl rounded-xl border border-orange-500 p-3"
  onKeyDown={e=>{
   if(!e.currentTarget.open||e.altKey||e.ctrlKey||e.metaKey)return
   const i=shortcuts.indexOf(e.key.toUpperCase())
   if(i<0)return
   e.preventDefault()
   if(!e.repeat)play(tremoloPair[i])
  }}>
  <summary className="cursor-pointer font-bold">{es?'Piano de práctica · mi y sol':'Practice piano · E and G'}</summary>
  <p className="my-2">{es?'Toca las teclas marcadas. Con el teclado de la computadora, selecciona el piano y alterna F (mi4) y J (sol4).':'Tap the marked keys. On a computer, select the piano and alternate F (E4) and J (G4).'}</p>
  <div role="group" tabIndex={0} aria-label={es?'Teclado de práctica':'Practice keyboard'} className="relative mx-auto flex h-28 w-full max-w-sm">
   {pitches.map(pitch=>{
    const sharp=pitch.includes('#'), column=naturals.indexOf(pitch.replace('#',''))
    const shortcut=shortcuts[tremoloPair.findIndex(note=>note===pitch)]
    const label=es?names[column]+(sharp?'♯':'')+'4':pitch
    return <button type="button" key={pitch} aria-label={shortcut?label+' · '+shortcut:label}
     aria-keyshortcuts={shortcut} onPointerDown={e=>{if(e.button===0){e.currentTarget.focus();play(pitch)}}}
     onClick={e=>{if(e.detail===0)play(pitch)}}
     style={{background:active===pitch?'#f69428':sharp?'#232323':shortcut?'#ffdfad':'#fffaf2',color:'#222',
      ...(sharp?{position:'absolute',left:((column+1)*100/7-4.2)+'%',top:0,height:'58%',width:'8.4%'}:{flex:1})}}
     className="flex items-end justify-center rounded-b border border-neutral-600 pb-1 text-sm font-semibold">
     {shortcut&&<span>{label}<br/>{shortcut}</span>}
    </button>
   })}
  </div>
 </details>
}
