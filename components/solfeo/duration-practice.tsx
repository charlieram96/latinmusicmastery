'use client'
import {useTranslation} from '@/components/language-provider'
import {RhythmWriting} from './rhythm-writing-practice'
const whole=[0,1,1],quarter=[2,3,3]
export const durationWritingGroups=[[0,1,2,3,4],[5,6,7,8]]
function DurationPractice({part,onComplete}:{part:number;onComplete:()=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 if(part<2)return <RhythmWriting routine={0} sequence={part===0?whole:quarter} instruction={part===0?(es?'Dibuja una redonda y sus dos mitades: dos blancas. 1 redonda = 2 blancas.':'Draw one whole note and its two halves: two half notes. 1 whole = 2 halves.'):(es?'Dibuja una negra y sus dos mitades: dos corcheas. 1 negra = 2 corcheas.':'Draw one quarter note and its two halves: two eighth notes. 1 quarter = 2 eighths.')} onComplete={onComplete}/>
 return <RhythmWriting routine={0} list sequence={durationWritingGroups[part-2]} instruction={es?'Observa cada modelo de la izquierda y dibuja la figura a su derecha con el mouse o el dedo. Sigue un solo trazo por cada parte.':'Look at each model on the left and draw the note on its right with your mouse or finger. Follow one stroke for each part.'} onComplete={onComplete}/>

}
export const durationPractices=[0,1,2,3].map(part=>function Practice(props:{onComplete:()=>void}){return <DurationPractice key={part} part={part} {...props}/>})
