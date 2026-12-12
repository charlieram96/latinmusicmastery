'use client'
import {useState} from 'react'
import {lessonNote} from '@/lib/solfeo/notes'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {Button} from '@/components/ui/button'
import s from './accidental-piano-reference.module.css'
export type AccidentalPianoKind='sharp-steps'|'sharp-signature'|'flat-steps'|'flat-signature'|'sharp-enharmonic'|'flat-enharmonic'
const whites=['C4','D4','E4','F4','G4','A4','B4','C5']
const solfege=['Do','Re','Mi','Fa','Sol','La','Si','Do']
const blackKeys=[{pitch:'C#4',x:100},{pitch:'D#4',x:200},{pitch:'F#4',x:400},{pitch:'G#4',x:500},{pitch:'Bb4',x:600}]
export function AccidentalPianoReference({kind,settings}:{kind:AccidentalPianoKind;settings:DemonstrationSettings}){
 const {es}=useBookTranslation(),flat=kind.startsWith('flat'),signature=kind.endsWith('signature'),enharmonic=kind.endsWith('enharmonic')
 const [error,setError]=useState(false)
 const [auditionPitch,setAuditionPitch]=useState<string|null>(null)
 const demo=useNoteDemonstration({...settings,beatsPerBar:4})
 const natural=flat?'B4':'F4',single=flat?'Bb4':'F#4',double=flat?'Bbb4':'F##4'
 const pitches=enharmonic?[double,flat?'A4':'G4']:signature?[single,double,single]:[natural,single,double]
 const names=flat?(es?['Si natural','Si bemol','Si doble bemol']:['B natural','B flat','B double flat']):(es?['Fa natural','Fa sostenido','Fa doble sostenido']:['F natural','F sharp','F double sharp'])
 const labels=enharmonic?[names[2],flat?(es?'La natural':'A natural'):(es?'Sol natural':'G natural')]:signature?[names[1],names[2],names[1]]:names
 const selected=demo.active===null?null:lessonNote(auditionPitch??pitches[demo.active]??natural).midi
 async function play(index?:number,pitch?:string){setError(false);setAuditionPitch(index===undefined?null:pitch??pitches[index]);try{await demo.play(index===undefined?pitches.map((p,i)=>({pitch:p,frequency:lessonNote(p).frequency,beats:enharmonic?2:signature?(i===2?4:2):(i===2?2:1),index:i})):[{pitch:pitch??pitches[index],frequency:lessonNote(pitch??pitches[index]).frequency,beats:1,index}],{preview:index!==undefined})}catch{setError(true)}}
 const base=flat?650:350,end=flat?550:450,mid=(base+end)/2
 const keyLabel=(p:string)=>es?`${({C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'} as Record<string,string>)[p[0]]}${p.slice(1).replace('#','♯').replace('b','♭')}`:p.replace('#','♯').replace('b','♭')
 return <details className={s.root} onToggle={e=>{if(!e.currentTarget.open)demo.stop()}}>
 <summary>{es?'Ver este ejemplo en el piano':'View this example on the piano'} · {labels.join(' → ')}</summary>
 <div className={s.body}>
 <p>{enharmonic?(es?'Dos nombres y dos escrituras para una misma altura. Escucha ambas notas: se ilumina la misma tecla en los dos casos.':'Two names and spellings for the same pitch. Listen to both notes: the same key lights up each time.'):signature?(flat?(es?'Doble bemol: baja otro semitono al Si bemol de la armadura de clave. En el siguiente compás vuelve a regir Si bemol.':'Double flat lowers the key signature’s B flat by another half step. B flat applies again in the next measure.'):(es?'Doble sostenido: sube otro semitono al Fa sostenido de la armadura de clave. En el siguiente compás vuelve a regir Fa sostenido.':'Double sharp raises the key signature’s F sharp by another half step. F sharp applies again in the next measure.')):(es?`Cada paso ${flat?'baja':'sube'} un semitono cromático. Los dos pasos juntos forman un tono respecto a ${flat?'Si':'Fa'} natural.`:`Each step ${flat?'lowers':'raises'} the pitch by a chromatic half step. Together, the two steps form a whole step from ${flat?'B':'F'} natural.`)}</p>
 <div className={s.scroll} tabIndex={0} role="region" aria-label={es?'Piano de Do4 a Do5':'Piano from C4 to C5'}>
 <svg viewBox="0 0 880 380" className={s.keyboard}>
 <g transform="translate(40 0)">
 {!enharmonic&&[base,mid].map((a,i)=>{const b=i===0?mid:end;return <g key={i} fill="none" stroke="#78cdb0" strokeWidth="3"><path d={`M${a+(b>a?4:-4)} 75 Q${(a+b)/2} 50 ${b+(b>a?-4:4)} 75`}/><text x={(a+b)/2} y="48" textAnchor="middle" stroke="none" fill="#78cdb0" fontSize="17">ST</text></g>})}
 {whites.map((p,i)=>{const relevant=(enharmonic?[double]:[natural,single,double]).some(n=>lessonNote(n).midi===lessonNote(p).midi);return <g key={p} role="button" tabIndex={0} aria-label={`${es?'Escuchar':'Play'} ${keyLabel(p)}`} onClick={()=>void play(Math.max(0,pitches.indexOf(p)),p)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void play(Math.max(0,pitches.indexOf(p)),p)}}}>
 <rect x={i*100} y="110" width="100" height="205" rx="5" fill={selected===lessonNote(p).midi?'#f6a83d':relevant?'#f6d49b':'#fffaf1'} stroke="#555963" strokeWidth="2"/>
 <text x={i*100+50} y="285" textAnchor="middle" fill="#252730" fontSize="23" fontWeight="700">{es?solfege[i]:p[0]}</text>
 {lessonNote(p).midi===lessonNote(double).midi&&<text x={i*100+50} y="307" textAnchor="middle" fill="#593405" fontSize="20" fontWeight="700">{flat?(es?'Si𝄫':'B𝄫'):(es?'Fa𝄪':'F𝄪')}</text>}
 </g>})}
 {blackKeys.map(({pitch,x})=><g key={pitch} role="button" tabIndex={0} aria-label={`${es?'Escuchar':'Play'} ${keyLabel(pitch)}`} onClick={()=>void play(Math.max(0,pitches.indexOf(pitch)),pitch)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void play(Math.max(0,pitches.indexOf(pitch)),pitch)}}}><rect x={x-29} y="110" width="58" height="130" rx="5" fill={selected===lessonNote(pitch).midi?'#f6a83d':'#191c22'} stroke="#555963" strokeWidth="2"/><rect x={x-22} y="116" width="44" height="9" rx="3" fill="#393e49"/><text x={x} y="220" textAnchor="middle" fill={selected===lessonNote(pitch).midi?'#252730':!enharmonic&&pitch===single?'#f6b45b':'white'} fontSize="17">{pitch===single?(flat?(es?'Si♭':'B♭'):(es?'Fa♯':'F♯')):keyLabel(pitch).replace(/4/g,'').replace(' sostenido ','♯')}</text></g>)}
 {!enharmonic&&<><path d={`M${base} 334 v12 H${end} v-12`} stroke="#f28c18" strokeWidth="3" fill="none"/><text x={mid} y="374" textAnchor="middle" fill="#f28c18" fontSize="19">{es?'T = un tono':'T = whole step'}</text></>}
 </g></svg></div>
 <p className={s.equivalence}>{flat?(es?'Si doble bemol = La natural: misma tecla y mismo sonido.':'B double flat = A natural: same key and same sound.'):(es?'Fa doble sostenido = Sol natural: misma tecla y mismo sonido.':'F double sharp = G natural: same key and same sound.')}</p>
 <div className={s.sequence}>{pitches.map((p,i)=><Button key={i} variant="outline" aria-pressed={demo.active===i} onClick={()=>void play(i)}>{i+1}. {labels[i]}{signature&&i===2?(es?' · vuelve la armadura':' · key signature returns'):''}</Button>)}</div>
 <div className={s.actions}><Button onClick={()=>demo.playing?demo.stop():void play()}>{demo.playing?(es?'Detener':'Stop'):(es?'Escuchar ejemplo':'Listen to example')}</Button><span>{demo.count?`${es?'Cuenta previa':'Count-in'}: ${demo.count}`:enharmonic?(es?'Toca las dos notas y compara su sonido.':'Tap both notes and compare their sound.'):(es?'ST = semitono cromático · T = tono. Toca las teclas para escucharlas.':'ST = chromatic half step · T = whole step. Tap keys to hear them.')}</span></div>
 {error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Could not start audio. Please try again.'}</p>}
 </div></details>
}
