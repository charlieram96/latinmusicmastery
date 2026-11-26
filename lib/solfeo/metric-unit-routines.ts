import type {PracticeActivity} from './activity-catalog'
export type UnitFigure={denominator:number;dot?:boolean;rest?:boolean}
export const unitValue=(n:UnitFigure)=>4/n.denominator*(n.dot?1.5:1)
/** Expand an isolated metric unit into a complete measure for notation and audio. */
export function completeUnitBar(notes:UnitFigure[],meter:number[]):UnitFigure[]{
 if(notes.length!==1)return notes
 const count=(meter[0]*4/meter[1])/unitValue(notes[0])
 return Number.isInteger(count)&&count>0?Array.from({length:count},()=>({...notes[0]})):notes
}
const n=(denominator:number,dot=false):UnitFigure=>({denominator,dot})
export const unitRoutines=[
 {meter:[4,4],es:'Un compás, cuatro tiempos',en:'One measure, four beats',rows:[[n(1)],[n(4),n(4),n(4),n(4)],[n(8),n(8),n(8),n(8),n(8),n(8),n(8),n(8)]],sum:'4 = 1 + 1 + 1 + 1 = 8 × ½'},
 {meter:[2,4],es:'Dos tiempos que se dividen',en:'Two beats and their divisions',rows:[[n(2)],[n(4),n(4)],[n(8),n(8),n(8),n(8)]],sum:'2 = 1 + 1 = 4 × ½'},
 {meter:[3,4],es:'Tres tiempos y un puntillo',en:'Three beats and a dot',rows:[[n(2,true)],[n(4),n(4),n(4)],[n(8),n(8),n(8),n(8),n(8),n(8)]],sum:'2 + 1 = 3 = 6 × ½'},
 {meter:[6,8],es:'Dos grupos de tres',en:'Two groups of three',rows:[[n(2,true)],[n(4,true),n(4,true)],[n(8),n(8),n(8),n(8),n(8),n(8)]],sum:'3 = 1½ + 1½ = (½ + ½ + ½) + (½ + ½ + ½)'},
 {meter:[4,4],es:'Traza las tres unidades en 4/4',en:'Trace the three units in 4/4',rows:[[n(1)],[n(4)],[n(8)]],sum:'1 redonda = 4 negras = 8 corcheas',sumEn:'1 whole = 4 quarters = 8 eighths',trace:true},
 {meter:[3,4],es:'Traza el puntillo del compás',en:'Trace the measure’s dot',rows:[[n(2,true)],[n(4)],[n(8)]],sum:'1 blanca con puntillo = 3 negras = 6 corcheas',sumEn:'1 dotted half = 3 quarters = 6 eighths',trace:true},
 {meter:[6,8],es:'Traza compás, tiempo y subdivisión',en:'Trace measure, beat and division',rows:[[n(2,true)],[n(4,true)],[n(8)]],sum:'1 blanca con puntillo = 2 negras con puntillo = 6 corcheas',sumEn:'1 dotted half = 2 dotted quarters = 6 eighths',trace:true},
 {meter:[4,4],es:'Traza y reúne valores con puntillo',en:'Trace and combine dotted values',rows:[[n(2,true),n(4)],[n(2),n(4,true),n(8)]],sum:'3 + 1 = 2 + 1½ + ½ = 4',trace:true},
]


export const unitDirections = [
 ['Sostén y divide el pulso','Hold and divide the beat','Escucha una redonda mientras marcas cuatro pulsos en el botón. Cambia a negras y después a corcheas: conserva el pulso aunque cambie la cantidad de sonidos.','Listen to a whole note while tapping four beats on the button. Switch to quarters, then eighths: keep the beat even when the number of sounds changes.'],
 ['Transforma sin cambiar la duración','Transform without changing duration','En 2/4, transforma una blanca en dos negras y después en cuatro corcheas. Escucha cada transformación y acompáñala con dos pulsos.','In 2/4, transform one half into two quarters, then four eighths. Listen to every transformation while keeping two beats.'],
 ['El taller del puntillo','The dot workshop','En 3/4, comienza con la blanca con puntillo, la unidad de compás. Desglósala en blanca más negra, después en tres negras y finalmente en seis corcheas. Escucha cada versión manteniendo tres pulsos.','In 3/4, start with the dotted half, the measure unit. Split it into a half plus a quarter, then three quarters and finally six eighths. Listen to each version while keeping three beats.'],
 ['La misma duración, otro pulso','Same duration, different beat','Alterna 3/4 y 6/8. Las seis corcheas duran lo mismo, pero se agrupan de dos en dos o de tres en tres. Marca el pulso siguiendo los clics.','Switch between 3/4 and 6/8. Six eighths last the same duration but group in twos or threes. Tap the beat with the clicks.'],
 ['Las tres unidades en 4/4 y 2/4','The three units in 4/4 and 2/4','Practica 4/4 y 2/4. En cada modelo, traza la figura de compás, una figura de tiempo y una de subdivisión. Escucha sus duraciones y compara.','Practise 4/4 and 2/4. In each model, trace the measure note, one beat note and one division note. Listen and compare their durations.'],
 ['Tres maneras de llenar 3/4','Three ways to fill 3/4','Traza y escucha tres compases equivalentes: blanca con puntillo; blanca y negra; tres negras. Cuenta tres pulsos en cada versión.','Trace and hear three equivalent measures: dotted half; half plus quarter; three quarters. Count three beats in each version.'],
 ['Reúne y separa los tiempos de 6/8','Join and divide the beats of 6/8','Traza las tres unidades del 6/8. Después escribe un tiempo de negra con puntillo y divide el otro en tres corcheas, conservando los dos pulsos.','Trace the three units of 6/8. Then write one dotted-quarter beat and divide the other into three eighths, keeping both beats.'],
 ['Tu taller de compases','Your measure workshop','Elige figuras, trázalas y construye tu propia combinación en 4/4, 3/4, 2/4 y 6/8. Escucha cada compás completo. Puedes deshacer y probar otra combinación.','Choose notes, trace them and build your own combination in 4/4, 3/4, 2/4 and 6/8. Listen to each complete measure. Undo and try another combination.'],
] as const

export function metricUnitActivities():PracticeActivity[]{
 const make=(id:string,template:string,routine:number,title_es:string,title:string,instruction_es:string,instruction:string):PracticeActivity=>({id,template,routine,title_es,title,instruction_es,instruction})
 const pair=(i:number)=>make(`m02-c03-pair-${i+1}`,'metric-unit-pair',i,i===2?'Traza las unidades y completa compases':`${unitDirections[i*2][0]} · ${unitDirections[i*2+1][0]}`,i===2?'Trace the units and complete measures':`${unitDirections[i*2][1]} · ${unitDirections[i*2+1][1]}`,'Practica las dos secciones y completa cada parte.','Practise both sections and complete each part.')
 return [pair(0),make('m02-c03-simple-three','metric-units',2,unitDirections[2][0],unitDirections[2][1],unitDirections[2][2],unitDirections[2][3]),make('m02-c03-dots','dotted-workshop',0,'El puntillo: desglosa y completa','Dotted notes: split and complete','Explora tres equivalencias, elige una combinación guiada, traza la figura que falta y escucha el resultado. Sin calificación.','Explore three equivalences, choose a guided combination, trace the missing note and listen. Ungraded practice.'),make('m02-c03-compound','compound-workshop',0,'El compás de 6/8 y su comparación con 3/4','6/8 and its comparison with 3/4','Practica primero el 6/8 completo. Después pasa a la comparación con 3/4.','Practise a complete 6/8 measure first, then compare it with 3/4.'),pair(2),pair(3)]
}
