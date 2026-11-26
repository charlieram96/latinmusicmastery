import type {TracePoint} from './trace-guide'
export const LEDGER_PRACTICE_NOTES=[
 {pitch:'C4',label:'Do4',step:-2},{pitch:'A3',label:'La3',step:-4},
 {pitch:'A5',label:'La5',step:10},{pitch:'C6',label:'Do6',step:12},{pitch:'E6',label:'Mi6',step:14},
 {pitch:'G3',label:'Sol3',step:-5},{pitch:'D4',label:'Re4',step:-1},
 {pitch:'G5',label:'Sol5',step:9},{pitch:'B5',label:'Si5',step:11},
] as const
export const ledgerY=(step:number)=>220-step*10
export function ledgerSteps(step:number){
 const lines:number[]=[]
 if(step<0)for(let n=-2;n>=step;n-=2)lines.push(n)
 if(step>8)for(let n=10;n<=step;n+=2)lines.push(n)
 return lines
}
export function lineTrace(y:number,x=350):TracePoint[]{return Array.from({length:73},(_,i)=>({x:x-36+i,y}))}
export function noteTrace(y:number,x=350):TracePoint[]{return Array.from({length:121},(_,i)=>{const angle=Math.PI+i/120*Math.PI*2;return {x:x+16*Math.cos(angle),y:y+10*Math.sin(angle)}})}

/** E4 is staff step zero; each step alternates line and space. */
export function ledgerNoteAt(step:number){
 const absolute=4*7+2+step,index=((absolute%7)+7)%7,octave=Math.floor(absolute/7)
 return {step,pitch:['C','D','E','F','G','A','B'][index]+octave,label:['Do','Re','Mi','Fa','Sol','La','Si'][index]+octave}
}
