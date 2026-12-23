'use client'
import {PracticeCompletionButton,PracticeSkipButton} from './practice-completion-button'
import {staffSize} from '@/lib/solfeo/staff-display'
import {useState} from 'react'
import {Button} from '@/components/ui/button'
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog'
import {useBookTranslation} from './use-book-translation'
import {ManualBookPage,type ManualPage} from './manual-book-page'
import {useNoteDemonstration} from './use-note-demonstration'
import {staffPrefixLayout} from '@/lib/solfeo/staff-prefix-layout'
import {pitchClass} from '@/lib/solfeo/scale-lessons'
import {lessonNote} from '@/lib/solfeo/notes'
import {keyRoutineGroups,majorScaleDirections,practiceNoteName,staffStep,sharpOrder,flatOrder,type KeyRoutine} from '@/lib/solfeo/key-signature-routines'

function BuildRoutine({routine,onDone,onSkip}:{onSkip?:()=>void;routine:KeyRoutine;onDone:()=>void}){
 const {es}=useBookTranslation();const [notes,setNotes]=useState<string[]>([]),[undo,setUndo]=useState<string[][]>([]),[redo,setRedo]=useState<string[][]>([]),[model,setModel]=useState(false),[error,setError]=useState(false)
 const demo=useNoteDemonstration({bpm:80,volume:.5,metronome:true,countInBars:1})
 const edit=(next:string[])=>{demo.stop();setUndo(h=>[...h,notes]);setRedo([]);setNotes(next)}
 const scale=routine.notes.length===8,directions=scale?majorScaleDirections(routine.notes):null,target=directions?directions.flatMap(d=>d.pitches):routine.notes,shown=model?target:notes
 const palette=[...new Set(routine.notes)]
 const play=async(pitches:string[],preview=false)=>{setError(false);try{await demo.play(pitches.map((p,i)=>({pitch:p,frequency:lessonNote(p).frequency,beats:preview?1:scale?1:routine.notes.length===3?(i===2?4:2):2,index:preview?notes.length:i})),{preview})}catch{setError(true)}}
 const signatureNames=(routine.signature>0?sharpOrder:flatOrder).slice(0,Math.abs(routine.signature)).map(p=>practiceNoteName(p+(routine.signature>0?'#':'b')+'4',es).replace('4',''))
 const heard=demo.active===null?[]:shown.slice(0,demo.active+1).map(pitchClass)
 const signs=(routine.signature>0?['F5','C5','G5','D5','A4','E5','B4']:['B4','E5','A4','D5','G4','C5','F4']).slice(0,Math.abs(routine.signature))
 const prefix=staffPrefixLayout({keyCount:routine.signature})
 const noteX=(i:number)=>prefix.notesX+i*((920-prefix.notesX)/Math.max(1,routine.notes.length-1))
 const y=(p:string)=>196-(staffStep(p)-staffStep('E4'))*6
 const canInsert=(pitch:string,rowIndex:number)=>!model&&notes.length<target.length&&pitch===target[notes.length]&&(!scale||Math.floor(notes.length/8)===rowIndex)
 const controls=(rowIndex:number)=><div data-score-preserve-selection className="space-y-3 py-2">
 <div className="flex flex-wrap justify-center gap-2" aria-label={es?'Notas disponibles':'Available notes'}>{palette.map(p=><Button key={p} variant={canInsert(p,rowIndex)?'default':'outline'} disabled={!canInsert(p,rowIndex)} onClick={()=>{if(!canInsert(p,rowIndex))return;edit([...notes,p]);void play([p],true)}}>{practiceNoteName(p,es)}</Button>)}</div>
 <div className="flex flex-wrap justify-center gap-3"><Button variant="outline" disabled={!undo.length} onClick={()=>{demo.stop();setRedo(h=>[notes,...h]);setNotes(undo[undo.length-1]);setUndo(h=>h.slice(0,-1));setModel(false)}}>{es?'Deshacer':'Undo'}</Button><Button variant="outline" disabled={!redo.length} onClick={()=>{demo.stop();setUndo(h=>[...h,notes]);setNotes(redo[0]);setRedo(h=>h.slice(1));setModel(false)}}>{es?'Rehacer':'Redo'}</Button><Button variant="outline" onClick={()=>{edit([]);setModel(false)}}>{es?'Borrar y repetir':'Clear and repeat'}</Button><Button aria-expanded={model} variant="outline" onClick={()=>{demo.stop();setModel(v=>!v)}}>{model?(es?'Ocultar modelo':'Hide model'):(es?'Ver modelo':'Show model')}</Button><Button onClick={()=>{if(demo.playing)demo.stop();else{setModel(true);void play(target)}}}>{demo.playing?(es?'Detener':'Stop'):(es?'Escuchar modelo':'Listen to model')}</Button><Button variant="outline" disabled={!notes.length} onClick={()=>void play(notes)}>{es?'Escuchar mi escritura':'Listen to my notation'}</Button></div>
 <p aria-live="polite">{demo.count?`${es?'Cuenta previa':'Count-in'}: ${demo.count}`:es?'Escucha, canta y compara a tu ritmo. No hay puntuación.':'Listen, sing and compare at your pace. There is no score.'}</p>
 </div>
 return <div className="space-y-5 text-center">
 <h3 className="text-xl font-semibold">{routine.title[es?0:1]}</h3>

 {scale&&<p className="rounded-lg bg-muted p-3"><strong>{es?'Armadura: ':'Key signature: '}</strong>{signatureNames.length?signatureNames.join(' · '):(es?'sin sostenidos ni bemoles':'no sharps or flats')}<br/>{es?'Ascendente: T · T · ST · T · T · T · ST. Descendente: ST · T · T · T · ST · T · T.':'Ascending: T · T · ST · T · T · T · ST. Descending: ST · T · T · T · ST · T · T.'}</p>}
 {routine.instruction&&<p className="rounded-lg bg-muted p-3">{routine.instruction[es?0:1]}</p>}
 <style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2');font-display:swap}`}</style>
 {(directions??[null]).map((direction,rowIndex)=><section key={rowIndex} className="space-y-2 rounded-xl border p-3" aria-label={direction?(rowIndex===0?(es?'Escala ascendente':'Ascending scale'):(es?'Escala descendente':'Descending scale')):(es?'Modelo de escritura':'Notation model')}>
 {direction&&<h4 className="text-lg font-semibold">{rowIndex===0?(es?'Escala ascendente':'Ascending scale'):(es?'Escala descendente':'Descending scale')}</h4>}
 {controls(rowIndex)}
 <div data-staff-viewport tabIndex={0} role="region" aria-label={es?'Pentagrama de práctica':'Practice staff'}><svg data-standard-staff viewBox={`0 100 1000 ${scale?280:190}`} style={staffSize(800,1200)}>
 {[148,160,172,184,196].map(v=><line key={v} x1="20" x2="980" y1={v} y2={v} stroke="currentColor" opacity=".7"/>)}
 <text x="25" y="184" fontFamily="Bravura" fontSize="48" fill="currentColor">{'\uE050'}</text>
 {signs.map((p,i)=><text key={p} x={prefix.keyX+i*prefix.keyStep} y={y(p)} fontFamily="Bravura" fontSize="48" fill={heard.slice(rowIndex*8,rowIndex*8+8).includes(p[0]+(routine.signature>0?'#':'b'))?'var(--notation-accent)':'currentColor'}>{routine.signature>0?'\uE262':'\uE260'}</text>)}
 <text x={prefix.meterX} y="170" fill="currentColor" fontSize="25">4</text><text x={prefix.meterX} y="194" fill="currentColor" fontSize="25">4</text>
 {Array.from({length:routine.notes.length},(_,i)=>{const globalIndex=rowIndex*8+i,p=shown[globalIndex],x=noteX(i),cy=p?y(p):184;const acc=p?.match(/^[A-G](##|bb|#|b|n)/)?.[1];const dur=scale?4:routine.notes.length===3?(i===2?1:2):2;return <g key={i} data-note={p??''}>
 {p&&Array.from({length:Math.max(0,Math.floor((148-cy)/12))},(_,j)=><line key={`hi${j}`} x1={x-12} x2={x+15} y1={136-j*12} y2={136-j*12} stroke="currentColor"/>)}
 {p&&Array.from({length:Math.max(0,Math.floor((cy-196)/12))},(_,j)=><line key={`lo${j}`} x1={x-12} x2={x+15} y1={208+j*12} y2={208+j*12} stroke="currentColor"/>)}
 {!scale&&acc&&<text x={x-25} y={cy} fontFamily="Bravura" fontSize="48" fill={heard.length>globalIndex?'var(--notation-accent)':'currentColor'}>{{'#':'\uE262',b:'\uE260',n:'\uE261','##':'\uE263',bb:'\uE264'}[acc]}</text>}
 {p?<text x={x-5} y={cy} fontFamily="Bravura" fontSize="48" fill={demo.active===globalIndex?'#ff9500':'currentColor'}>{dur===1?'\uE1D2':dur===2?(cy<=172?'\uE1D4':'\uE1D3'):(cy<=172?'\uE1D6':'\uE1D5')}</text>:<circle cx={x} cy={cy} r="7" fill="currentColor" opacity=".15"/>}
 <text x={x} y="250" textAnchor="middle" fill="currentColor" fontSize="16">{p?practiceNoteName(p,es):globalIndex+1}</text>
 </g>})}
 {(scale||routine.notes.length===3)&&<line x1={scale?(noteX(3)+noteX(4))/2:(noteX(1)+noteX(2))/2} x2={scale?(noteX(3)+noteX(4))/2:(noteX(1)+noteX(2))/2} y1="148" y2="196" stroke="currentColor"/>}
 <line x1="974" x2="974" y1="148" y2="196" stroke="currentColor"/><line x1="980" x2="980" y1="148" y2="196" stroke="currentColor" strokeWidth="4"/>
 {direction&&<g aria-label={es?'Tonos, semitonos y grados':'Tones, semitones and degrees'}>
 {direction.intervals.map((interval,i)=>{const x1=noteX(i)+9,x2=noteX(i+1)-9,center=(x1+x2)/2,color=interval==='ST'?'#7ed9b5':'#ff9500';return <g key={i} data-interval={interval}>
 {interval==='ST'?<path d={`M ${x1} 280 Q ${center} 306 ${x2} 280`} fill="none" stroke={color} strokeWidth="2"/>:<path d={`M ${x1} 280 V 293 H ${x2} V 280`} fill="none" stroke={color} strokeWidth="2"/>}
 <text x={center} y="321" textAnchor="middle" fill={color} fontSize="17" fontWeight="600">{interval}</text>
 </g>})}
 {direction.degrees.map((degree,i)=><text key={degree} x={noteX(i)} y="355" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="600">{degree}</text>)}
 </g>}
 </svg></div></section>)}
 {scale&&<p className="text-sm"><span style={{color:'#ff9500'}}>{es?'T = un tono':'T = one whole tone'}</span>{' · '}<span style={{color:'#7ed9b5'}}>{es?'ST = un semitono diatónico':'ST = one diatonic semitone'}</span></p>}
 {routine.vector&&<details className="rounded-xl border p-4 text-left"><summary className="cursor-pointer font-semibold">{es?'Repasar el ejemplo y su piano':'Review the example and its piano'}</summary><ManualBookPage page={{title:'',blocks:[{type:'diagram',kind:'score',vector:routine.vector}]}} practice settings={{bpm:80,volume:.5}}/></details>}
 {error&&<p role="alert">{es?'No se pudo iniciar el audio. Inténtalo de nuevo.':'Audio could not start. Please retry.'}</p>}
 <PracticeCompletionButton onSkip={onSkip} disabled={notes.length!==target.length} onClick={()=>{demo.stop();onDone()}}>{es?'Ya practiqué esta rutina':'I practiced this routine'}</PracticeCompletionButton>
 </div>
}
export function KeySignaturePractice({page,onComplete}:{page:ManualPage;onComplete:()=>void}){
 const {es}=useBookTranslation();const group=page.blocks.find(b=>b.type==='key-routines')?.kind??'';const routines=keyRoutineGroups[group];const [index,setIndex]=useState(0),[done,setDone]=useState<number[]>([]),[notice,setNotice]=useState(false)
 if(!routines)return null
 const skip=index<routines.length-1?()=>setIndex(index+1):undefined
 return <section className="space-y-6 rounded-xl border p-4 sm:p-6"> <p>{routines[index].notes.length===8?(es?'Arma la escala ascendente y después descendente. Empieza cada renglón en su tónica y completa sus ocho notas. La armadura ya aplica sus alteraciones. Sigue la guía: solo se habilita la nota que corresponde en cada paso. Cada negra dura un tiempo en 4/4.':'Build the ascending scale and then the descending scale. Start each staff on its tonic and complete all eight notes. The key signature applies its accidentals. Follow the guide: only the correct note for each step is enabled. Each quarter note lasts one beat in 4/4.'):(es?'Reconstruye la secuencia siguiendo la nota habilitada en cada paso. Escucha el cambio de altura y compara las escrituras con el modelo; practica sin calificación.':'Reconstruct the sequence following the enabled note at each step. Listen to the pitch changes and compare spellings with the model; practice without grading.')}</p><nav className="flex flex-wrap justify-center gap-2" aria-label={es?'Rutinas del ejercicio':'Exercise routines'}>{routines.map((r,i)=><Button key={i} variant={index===i?'default':'outline'} onClick={()=>setIndex(i)}>{i+1}. {r.title[es?0:1]}{done.includes(i)?' ✓':''}</Button>)}</nav><BuildRoutine key={index} onSkip={skip} routine={routines[index]} onDone={()=>{setDone(d=>[...new Set([...d,index])]);if(index<routines.length-1)setIndex(index+1)}}/><div className="flex justify-center gap-4"><p>{done.length} / {routines.length} {es?'rutinas practicadas':'routines practiced'}</p><Button onClick={()=>done.length===routines.length?onComplete():setNotice(true)}>{es?'Terminar ejercicio':'Finish exercise'}</Button></div><Dialog open={notice} onOpenChange={setNotice}><DialogContent><DialogTitle>{es?'Completa toda la rutina':'Complete the whole routine'}</DialogTitle><DialogDescription>{es?'Practica las cuatro rutinas antes de continuar. Puedes volver a cualquiera con sus botones.':'Practice all four routines before continuing. Use their buttons to revisit any routine.'}</DialogDescription>
 <div className="flex flex-wrap justify-center gap-2">
 <Button type="button" onClick={()=>setNotice(false)}>{es?'Seguir practicando':'Keep practising'}</Button>
 <PracticeSkipButton onSkip={skip} close={()=>setNotice(false)}/>
 </div></DialogContent></Dialog></section>
}
