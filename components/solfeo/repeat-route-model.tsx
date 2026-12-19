'use client'
import {staffSize} from '@/lib/solfeo/staff-display'
import {useState} from 'react'
import {repeatRoutes,repeatRouteAudio,routeBars,routeNoteIndex,tacetBars,type RepeatRoute} from '@/lib/solfeo/repeat-routes'
import {useBookAudio} from './use-book-audio'
import {useExampleClick} from '@/lib/solfeo/example-click'
import {useBookTranslation} from './use-book-translation'
import {PracticeCompletionButton} from './practice-completion-button'
import surface from './notation-surface.module.css'
export function RepeatRouteModel({kind='dcfine',onComplete}:{kind?:RepeatRoute;onComplete?:()=>void}){
 const {es}=useBookTranslation(),audio=useBookAudio(.5,undefined,undefined,false),[click,setClick]=useExampleClick(),[step,setStep]=useState(0)
 const endings=kind.startsWith('volta')
 const silentBars=tacetBars(kind)
 const repeated=endings||kind==='repeat'||silentBars>0
 const closeBar=endings?2:3
 const route=repeatRoutes[kind],pulse=audio.playing&&audio.count===0?Math.floor((audio.pulseIndex??0)/4):null,active=pulse===null?step:Math.min(pulse,route.order.length-1)
 return <section className="my-5 space-y-4 rounded-xl border border-orange-500/60 p-4" data-repeat-route={kind}>
 <h3 className="text-center text-lg font-semibold">{route.title[es?0:1]}</h3>{route.tip[es?0:1].split('\n\n').map(paragraph=><p key={paragraph}>{paragraph}</p>)}
 <style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2');font-display:swap}[data-repeat-route] svg{height:auto!important;max-height:none!important}`}</style>
 <div data-staff-viewport className={surface.surface} role="region" tabIndex={0} aria-label={es?'Partitura del recorrido':'Route score'}>
 {(repeated?[0,4]:[0]).map(firstBar=><svg key={firstBar} viewBox="0 0 1000 250" style={staffSize(1000,1100)} role="img" aria-label={route.title[es?0:1]}>
 {silentBars>0&&firstBar===0&&<g className={surface.annotation}>
   <text x="115" y="58" fontSize="18">{es?'Tacet la primera vez':'Tacet on the first pass'}</text>
   <path d={`M115 78v-8H${110+215*silentBars}v8`} fill="none" stroke="currentColor"/>
 </g>}
 {kind==='repeat'&&firstBar===4&&<g className={surface.annotation}>
   <text x="145" y="42" fontSize="18">{es?'Segunda pasada: al terminar el 4, sigue aquí con los compases 5, 6, 7 y 8.':'Second pass: after bar 4, continue here with bars 5, 6, 7 and 8.'}</text>
   <path d="M145 52v42m-5-7 5 7 5-7" fill="none" stroke="currentColor" strokeWidth="2"/>
 </g>}
 {firstBar===0&&<text x="45" y="87" fill="currentColor" fontSize="14">♩ = {audio.tempoFor(75,'route-'+kind)}</text>}
 {[112,124,136,148,160].map(y=><path key={y} d={`M25 ${y}H${repeated&&firstBar===0?970:975}`} stroke="currentColor" strokeWidth=".8"/>)}
 <g fill="currentColor" fontFamily="Bravura" fontSize="48"><text x="35" y="148">{'\uE050'}</text></g>{firstBar===0&&<><text x="78" y="134" fill="currentColor" fontSize="25">4</text><text x="78" y="158" fill="currentColor" fontSize="25">4</text></>}
 {[0,1,2,3].map(column=>{const bar=firstBar+column,x=115+column*215,center=x+100,label=route.labels[bar]??'',on=route.order[active]===bar;return <g key={bar}>
 {on&&<rect x={x} y="106" width="210" height="80" rx="6" fill="var(--notation-accent)" opacity=".12"/>}
 <text x={center} y="220" textAnchor="middle" fill="currentColor" fontSize="14">{bar+1}</text>
 {routeBars[bar].map((pitch,j)=>{
   const whole=routeBars[bar].length===1
   const nx=whole?center:x+30+j*48
   const y=({C4:172,D4:166,E4:160,F4:154,G4:148,C5:130} as Record<string,number>)[pitch]
   // Bravura glyph bounds in staff spaces, at 12 pixels per space.
   const ledgerHalfWidth=(whole?1.688:1.328)*12/2+4
   return <g key={j}>
     {pitch==='C4'&&<line x1={nx-ledgerHalfWidth} x2={nx+ledgerHalfWidth} y1={y} y2={y} stroke="currentColor"/>}
     <text x={nx} y={y} textAnchor="middle" fontFamily="Bravura" fontSize="48" style={{color:audio.active.includes(routeNoteIndex(bar,j))?'var(--notation-accent)':undefined}} fill="currentColor">{whole?'\uE0A2':'\uE1D5'}</text>
   </g>
 })}
 {!(repeated&&bar===closeBar)&&<path d={`M${x+210} 112V160`} stroke="currentColor"/>}
 {repeated&&bar===0&&<g fill="currentColor" stroke="currentColor"><path d="M109 112V160" strokeWidth="4"/><path d="M115 112V160"/><circle cx="122" cy="130" r="2"/><circle cx="122" cy="142" r="2"/></g>}
 {repeated&&(bar===0||bar===closeBar)&&<g className={surface.annotation} transform={`translate(${bar===0?122:x+195} 0)`}><path d="M0 193V155m-4 7 4-7 4 7" fill="none" stroke="currentColor"/><text x="0" y="210" textAnchor="middle" fontSize="14">{bar===0?(es?'Inicio':'Start'):(es?'Volver':'Return')}</text></g>}
 {endings&&bar>=2&&bar<4&&<g className={surface.annotation}><text x={x+54} y="18" fontSize="14">{bar===2?(kind==='volta3'?(es?'Pasadas 1 y 2':'Passes 1 and 2'):(es?'Primera pasada':'First pass')):(kind==='volta3'?(es?'Tercera pasada':'Third pass'):(es?'Segunda pasada':'Second pass'))}</text><path d={`M${x+58} 21L${x+16} 48l4-8m-4 8 10-1`} stroke="currentColor" fill="none"/></g>}
 {label.includes('segno')&&<text x={x+5} y="70" fontFamily="Bravura" fontSize="36" fill="currentColor">{'\uE047'}</text>}
 {label==='coda'&&<text x={x+5} y="70" fontFamily="Bravura" fontSize="36" fill="currentColor">{'\uE048'}</text>}
 {kind.startsWith('volta')&&bar>=2&&bar<4?<><path d={`M${x} 82V52H${x+210}V82`} fill="none" stroke="currentColor"/><text x={x+8} y="73" fill="currentColor" fontSize="18">{label}</text></>:label&&!['segno','coda',':|'].includes(label)&&<text x={x+200} y={label.includes('To Coda')?95:65} textAnchor="end" fill="currentColor" fontSize="17">{label.replace('segno + ','')}</text>}
 {repeated&&bar===closeBar&&<g stroke="currentColor" fill="currentColor"><path d={`M${x+210} 112V160`} strokeWidth="3"/><path d={`M${x+204} 112V160`} strokeWidth="1"/><circle cx={x+195} cy="130" r="2"/><circle cx={x+195} cy="142" r="2"/></g>}
 </g>})}{(!repeated||firstBar===4)&&<path d="M975 112V160" stroke="currentColor" strokeWidth="4"/>}
 </svg>)}</div>
 <div className="flex flex-wrap justify-center gap-2" aria-label={es?'Orden de los compases':'Measure order'}>{route.order.map((bar,i)=><button key={i} type="button" className="rounded border border-orange-500 px-3 py-2" aria-current={active===i?'step':undefined} style={{background:active===i?'var(--notation-accent)':undefined,color:active===i?'#14100c':undefined}} onClick={()=>{audio.stop();setStep(i)}}>{bar+1}{i<silentBars?' · tacet':''}</button>)}</div>
 <div className="flex flex-wrap items-center justify-end gap-3"><button className="rounded-lg border border-orange-500 px-4 py-2" aria-label={es?'Escuchar recorrido':'Listen to route'} onClick={()=>audio.playing?audio.stop():void audio.play(repeatRouteAudio(kind),`route-${kind}`)}>{audio.playing?'■':'▶'}</button><span>{audio.tempoFor(75,'route-'+kind)} BPM</span>{!audio.centralized&&<label className="flex items-center gap-2"><input type="checkbox" checked={click} onChange={e=>setClick(e.target.checked)} style={{accentColor:'#60a5fa'}}/>{es?'Clic':'Click'}</label>}<span role="status">{audio.count?`${es?'Preparación':'Count-in'}: ${audio.count}`:''}</span></div>
 {onComplete&&<PracticeCompletionButton onClick={onComplete}>{es?'Ya practiqué el recorrido':'I practised the route'}</PracticeCompletionButton>}
 </section>
}
