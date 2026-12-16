'use client'
import { Corcheita } from '@/components/course/illustrations/guides'
import type { CSSProperties } from 'react'
import { useCelebrationSound } from './use-celebration-sound'
import s from '@/components/class-viewer/lesson-viewer/quiz/kids-quiz.module.css'
export function KidsCorcheita({sad=false,lookingUp=false,celebrating=false}:{sad?:boolean;lookingUp?:boolean;celebrating?:boolean}){
 return <Corcheita role="img" className={s.corcheita} pose={sad?'triste':celebrating?'alegre':lookingUp?'senala':'hola'} aria-label={sad?'Corcheita, triste':'Corcheita'}/>
}

export function AnswerFireworks({sound=true}:{sound?:boolean}){
 useCelebrationSound(sound)
 return <div className={s.answerFireworks} aria-hidden="true">{[18,50,82].map((left,j)=><div key={left} style={{left:`${left}%`,top:`${20+j%2*15}%`}}>{Array.from({length:10},(_,i)=><i key={i} style={{'--angle':`${i*36}deg`,'--spark':['#ffb52e','#b69aef','#68c8bc','#ff8ba6'][i%4],animationDelay:`${j*.16}s`} as CSSProperties}>✦</i>)}</div>)}</div>
}
