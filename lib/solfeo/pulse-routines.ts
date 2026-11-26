export type RoutineEvent={time:number;kind:'click'|'rhythm';accent:boolean}
export type RoutineStage={time:number;duration:number;bpm:number;label:[string,string];silent:boolean}
export function pulseRoutine(routine:number){
 const events:RoutineEvent[]=[],stages:RoutineStage[]=[];let time=0
 const bar=(bpm:number,label:[string,string],click:boolean,pattern:number[]=[])=>{
  const beat=60/bpm;stages.push({time,duration:4*beat,bpm,label,silent:!click&&!pattern.length})
  if(click)for(let i=0;i<4;i++)events.push({time:time+i*beat,kind:'click',accent:i===0})
  for(const at of pattern)events.push({time:time+at*beat,kind:'rhythm',accent:false})
  time+=4*beat
 }
 if(routine===0){
  bar(80,['Preparación · cuatro tiempos antes de empezar','Count-in · four beats before starting'],true)
  for(let measure=1;measure<=8;measure++)bar(80,[`Compás ${measure} de 8 · ${measure<=2?'escucha la referencia':measure===8?'vuelve el clic · comprueba tu pulso':'tu turno · continúa sin audio'}`,`Measure ${measure} of 8 · ${measure<=2?'listen to the reference':measure===8?'the click returns · check your pulse':'your turn · continue without audio'}`],measure<=2||measure===8)
 }else{
  const patterns=[[0,1,1.5,3],[0,.5,1,2,3,3.5],[0,1.5,2,2.5,3]]
  const tempos=routine===1?[80,80,80]:[80,120,140]
  tempos.forEach((bpm,i)=>{
   bar(bpm,[`Preparación · negra = ${bpm}`,`Preparation · quarter note = ${bpm}`],true)
   for(let repeat=1;repeat<=2;repeat++){
    bar(bpm,[`Modelo ${routine===1?i+1:1} · escucha · vuelta ${repeat}`,`Model ${routine===1?i+1:1} · listen · round ${repeat}`],true,patterns[routine===1?i:0])
    bar(bpm,['Tu turno · repite con palmas','Your turn · repeat with claps'],true)
   }
  })
 }
 return {events,stages,duration:time,countInSeconds:stages[0].duration}
}
