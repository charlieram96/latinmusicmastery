'use client'
import {useEffect,useState} from 'react'
import {Button} from '@/components/ui/button'
import {lessonNote} from '@/lib/solfeo/notes'
import {useBookTranslation} from './use-book-translation'
import s from './accidental-piano-reference.module.css'

/** Uses the staff's playback clock and note indices, including when opened mid-playback. */
export function ScalePianoReference({notes,active,onNote,onStop,onListen,kind='scale',directionLength=8}:{directionLength?:number;kind?:'scale'|'arpeggio'|'chord';notes:{pitch:string}[];active:number[];onNote:(index:number)=>void;onStop:()=>void;onListen?:(direction:0|1)=>void}){
 const {es}=useBookTranslation()
 const pitches=notes.map(n=>lessonNote(n.pitch).midi)
 const [direction,setDirection]=useState<0|1>(0)
 const activeDirection=active.length?(active[0]>=directionLength?1:0):null
 useEffect(()=>{if(kind==='scale'&&activeDirection!==null)setDirection(activeDirection)},[activeDirection,kind])
 const row=direction
 const from=kind==='scale'&&notes.length>directionLength?row*directionLength:0, shown=pitches.slice(from,from+(kind==='scale'?directionLength:notes.length))
 const lo=Math.floor(Math.min(...pitches)/12)*12,hi=Math.max(lo+24,Math.ceil(Math.max(...pitches)/12)*12)
 const whiteClasses=[0,2,4,5,7,9,11],letters=['C','D','E','F','G','A','B'],names=['Do','Re','Mi','Fa','Sol','La','Si']
 const whites=Array.from({length:hi-lo+1},(_,i)=>lo+i).filter(m=>whiteClasses.includes(m%12))
 const center=(m:number)=>{const i=whites.indexOf(m);return i>=0?i*100+50:(whites.filter(w=>w<m).length)*100}
 const keys=Array.from({length:hi-lo+1},(_,i)=>lo+i).sort((a,b)=>Number(!whiteClasses.includes(a%12))-Number(!whiteClasses.includes(b%12)))
 const label=(m:number)=>{const at=shown.indexOf(m),index=at<0?-1:from+at;if(index>=0){const p=notes[index].pitch;return (es?names[letters.indexOf(p[0])]:p[0])+p.slice(1).replace(/-?\d+$/,'').replaceAll('##','𝄪').replaceAll('bb','𝄫').replaceAll('#','♯').replaceAll('b','♭').replaceAll('n','♮')}const i=whiteClasses.indexOf(m%12);return i>=0?(es?names[i]:letters[i]):''}
 return <details className={s.root} onToggle={e=>{if(!e.currentTarget.open)onStop()}}>
 <summary>{kind==='chord'?(es?'Ver este acorde en el piano':'View this chord on the piano'):kind==='arpeggio'?(es?'Ver este arpegio en el piano':'View this arpeggio on the piano'):(es?'Ver esta escala en el piano':'View this scale on the piano')}</summary>
 <div className={s.body}>
 {kind==='scale'&&notes.length>=directionLength*2&&<div className={s.sequence} role="group" aria-label={es?'Dirección de la escala':'Scale direction'}>
 {([0,1] as const).map(d=><Button key={d} variant="outline" className="border-[#f28c18]" aria-pressed={direction===d} onClick={()=>{onStop();setDirection(d)}}>{d===0?(es?'Ascendente':'Ascending'):(es?'Descendente':'Descending')}</Button>)}
 {onListen&&<Button variant="outline" className="border-[#f28c18]" onClick={()=>onListen(direction)}>{es?(direction===0?'Escuchar ascendente':'Escuchar descendente'):(direction===0?'Listen ascending':'Listen descending')}</Button>}
 <Button variant="outline" className="border-[#f28c18]" onClick={onStop}>{es?'Detener':'Stop'}</Button>
 </div>}
 <div className={s.scroll} tabIndex={0} role="region" aria-label={kind==='chord'?(es?'Piano del acorde':'Chord keyboard'):es?'Piano de la escala':'Scale keyboard'}>
 <svg className={s.keyboard} style={{minWidth:960}} viewBox={`0 0 ${whites.length*100+80} 320`} role="group" aria-label={kind==='chord'?(es?'Toca las notas del acorde':'Play the chord tones'):es?'Toca las notas de la escala':'Play the scale notes'}><g transform="translate(40 0)">
 {kind==='scale'&&shown.slice(0,-1).map((m,i)=>{const n=shown[i+1],a=Math.min(center(m),center(n))+5,b=Math.max(center(m),center(n))-5,st=Math.abs(m-n),color=st===1?'#78cdb0':'#f28c18';return <g key={i}><path d={st===1?`M${a} 250 Q${(a+b)/2} 269 ${b} 250`:`M${a} 244 V253 H${b} V244`} stroke={color} strokeWidth="2" fill="none"/><text x={(a+b)/2} y="291" textAnchor="middle" fill={color} fontSize="17">{st===1?'ST':st===2?'T':'T + ST'}</text></g>})}
 {keys.map(m=>{const black=!whiteClasses.includes(m%12),x=center(m),at=shown.indexOf(m),index=at<0?-1:from+at,lit=active.some(i=>pitches[i]===m);return <g key={m} role={index>=0?'button':undefined} tabIndex={index>=0?0:undefined} aria-label={index>=0?`${es?'Escuchar':'Play'} ${notes[index].pitch}`:undefined} data-sounding={lit||undefined} onClick={()=>{if(index>=0)onNote(index)}} onKeyDown={e=>{if(index>=0&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onNote(index)}}}>
 <rect x={x-(black?29:50)} y="25" width={black?58:100} height={black?130:205} rx="5" fill={lit?'#f6a83d':black?'#191c22':index>=0?'#f6d49b':'#fffaf1'} stroke="#555963" strokeWidth="2"/>
 <text x={x} y={black?138:208} textAnchor="middle" fontSize={black?24:23} fontWeight="700" fill={black&&!lit?'#ffba60':'#252730'}>{label(m)}</text>
 </g>})}</g></svg></div>
 <div className={s.actions}><span>{kind==='chord'?(es?'Las notas del acorde suenan juntas durante cuatro tiempos.':'All chord tones sound together for four beats.'):es?'T = tono · ST = semitono. Cada nota dura cuatro tiempos.':'T = whole step · ST = half step. Each note lasts four beats.'}</span></div>
 </div></details>
}
