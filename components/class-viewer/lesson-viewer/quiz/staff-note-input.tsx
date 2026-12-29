'use client'
import {MANUAL_STAFF_WIDTH as width,MANUAL_STAFF_MARGIN as left,staffSize} from '@/lib/solfeo/staff-display'
import {RhythmHeader} from '@/components/solfeo/rhythm-staff'
import {C_MAJOR_OCTAVE} from '@/lib/solfeo/notes'
import {DictationQuizInput} from '@/components/solfeo/pitch-dictation'
import {useState} from 'react'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import type {QuestionInputProps} from './input-props'
export type StaffNoteOptions={presentation:'staff-note-drawing';meter:string;answerLabel:string;withArticulation?:boolean}
const right=width-left
const pitches=[...C_MAJOR_OCTAVE.map(note=>note.name),'D5','E5','F5']
const values=[{dur:1,glyph:'\uE1D2',es:'Redonda',en:'Whole'},{dur:2,glyph:'\uE1D3',es:'Blanca',en:'Half'},{dur:4,glyph:'\uE1D5',es:'Negra',en:'Quarter'},{dur:8,glyph:'\uE1D7',es:'Corchea',en:'Eighth'}]
/** Shared mouse, touch and keyboard note entry: no answer-dependent hints. */
export function StaffNoteInput(props:QuestionInputProps){
 if((props.question.options as {presentation?:string})?.presentation==='pitch-dictation')return <DictationQuizInput {...props}/>
 return <SingleStaffNote {...props}/>
}
function SingleStaffNote({question,answer,isGraded,onChange}:QuestionInputProps){
 const {locale}=useTranslation(),es=locale==='es'
 let initial:{pitch?:string;dur?:number;mark?:string}={};try{initial=JSON.parse(typeof answer==='string'?answer:'{}')}catch{}
 const [pitch,setPitch]=useState<string|null>(initial.pitch??null),[dur,setDur]=useState<number|null>(initial.dur??null)
 const [mark,setMark]=useState<string|null>(initial.mark??null)
 const locked=isGraded||!!answer,opts=question.options as StaffNoteOptions
 return <div className="space-y-4 text-center"><style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2');font-display:swap}`}</style>
 <p>{es?'Elige una figura y toca una cabeza gris para colocarla en el pentagrama. Puedes cambiar ambas antes de terminar.':'Choose a note value and tap a gray head to place it on the staff. You can change both before finishing.'}</p>
 <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={es?'Figuras disponibles':'Available note values'}>{values.map(v=><Button key={v.dur} variant={dur===v.dur?'default':'outline'} disabled={locked} aria-pressed={dur===v.dur} onClick={()=>setDur(v.dur)}><span aria-hidden style={{fontFamily:'Bravura',fontSize:28}}>{v.glyph}</span><span className="ml-3">{es?v.es:v.en}</span></Button>)}</div>
 {opts.withArticulation&&<div className="flex flex-wrap justify-center gap-3" role="group" aria-label={es?'Articulación':'Articulation'}>{[{id:'staccato',label:'Staccato · •'},{id:'tenuto',label:'Tenuto · —'},{id:'accent',label:es?'Acento · >':'Accent · >'}].map(m=><Button key={m.id} variant={mark===m.id?'default':'outline'} disabled={locked} aria-pressed={mark===m.id} onClick={()=>setMark(m.id)}>{m.label}</Button>)}</div>}
 <div data-staff-viewport tabIndex={0}><svg data-standard-staff viewBox={`0 0 ${width} 190`} style={staffSize(width)} role="group" aria-label={es?'Pentagrama para escribir la nota':'Staff for entering a note'}>
 {[62,74,86,98,110].map(y=><line key={y} x1={left} x2={right} y1={y} y2={y} stroke="currentColor"/>)}
 <RhythmHeader left={left} top={62} meter={opts.meter}/>
 {pitches.map((p,i)=>{const x=165+i*(right-230)/(pitches.length-1),y=122-i*6,selected=pitch===p;return <g key={p} role="button" tabIndex={locked?-1:0} aria-label={`${es?'Posición':'Position'} ${i+1}`} aria-pressed={selected} aria-disabled={locked} onClick={()=>{if(!locked)setPitch(p)}} onKeyDown={e=>{if(!locked&&(e.key==='Enter'||e.key===' ')){e.preventDefault();setPitch(p)}}} style={{cursor:locked?'default':'pointer'}}>
 <rect x={x-14} y={y-27} width="33" height="49" fill="transparent"/>{i===0&&<line x1={x-8} x2={x+20} y1={y} y2={y} stroke="currentColor" opacity={selected?1:.25}/>}
 {selected&&dur&&mark&&<text x={x+5} y={y-40} textAnchor="middle" fontSize="20" fill="currentColor">{mark==='staccato'?'•':mark==='tenuto'?'—':'>'}</text>}
 {selected&&dur?<text x={x} y={y} fontSize="48" fontFamily="Bravura" fill="hsl(var(--primary))">{values.find(v=>v.dur===dur)!.glyph}</text>:<ellipse cx={x+6} cy={y} rx="7" ry="4.5" fill="currentColor" opacity={selected?.8:.22}/>}
 </g>})}<line x1={right-6} x2={right-6} y1="62" y2="110" stroke="currentColor"/><line x1={right} x2={right} y1="62" y2="110" stroke="currentColor" strokeWidth="3"/>
 </svg></div>
 <div className="flex justify-center gap-3"><Button variant="outline" disabled={isGraded} onClick={()=>{setPitch(null);setDur(null);setMark(null);onChange('')}}>{es?'Borrar y repetir':'Clear and retry'}</Button><Button disabled={locked||!pitch||!dur||(opts.withArticulation&&!mark)} onClick={()=>onChange(JSON.stringify({pitch,dur,...(opts.withArticulation?{mark}:{})}))}>{es?'Terminar':'Finish'}</Button></div></div>
}
