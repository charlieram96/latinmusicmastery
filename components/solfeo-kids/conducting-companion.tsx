'use client'
import {Spider} from './spider'
import s from './conducting-companion.module.css'

/** Anchored to the accepted trace position, never to an independent animation clock. */
export function ConductingCompanion({x,y}:{x:number;y:number}){
 return <g transform={`translate(${x} ${y})`} className={s.spider} data-conducting-companion aria-hidden="true" pointerEvents="none">
  <g transform="scale(.65)"><Spider/></g>
 </g>
}
export function ConductingInvitation({es}:{es:boolean}){
 return <div className={s.invitation}><span className={s.portrait} aria-hidden="true"><svg viewBox="-30 -25 60 55"><Spider/></svg></span><p><strong>{es?'¡Deslízame por las líneas!':'Slide me along the lines!'}</strong> {es?'Soy la arañita. Toca el inicio de un trazo y llévame por el recorrido con el mouse o el dedo. También puedes usar los controles de teclado.':'I’m the little spider. Touch the start of a stroke and guide me along the path with your mouse or finger. You can also use the keyboard controls.'}</p></div>
}

export function SpiderWebBackdrop({width=400,height=230}:{width?:number;height?:number}){
 return <g className={s.web} aria-hidden="true" pointerEvents="none"><rect width={width} height={height} rx="12" fill="var(--web-bg)"/><path d={`M0 0L70 0L0 65M0 0L95 30M0 0L35 85M0 20Q18 20 20 0M0 40Q35 40 40 0M0 65Q58 65 65 0M${width} ${height}l-70 0 70-65m0 65-95-30m95 30-35-85`} fill="none" stroke="var(--web-thread)" strokeWidth="1" opacity=".4"/><path d={`M0 ${height}q35-50 70-14M${width} 0q-40 45-65 18`} fill="none" stroke="var(--web-leaf)" strokeWidth="9" opacity=".3"/></g>
}
