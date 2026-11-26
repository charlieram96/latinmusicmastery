import type {PracticeActivity} from './activity-catalog'
export function readingSingActivities():PracticeActivity[]{
 const titles=[['Paso a paso: sube y regresa','Step by step: up and back'],['Saltos de tercera','Leaps of a third'],['Pregunta y respuesta musical','Musical call and response'],['Combina pasos y saltos','Combine steps and leaps']]
 return titles.map(([es,en],routine)=>({id:`reading-sing-${routine}`,template:'reading-sing',routine,title:en,title_es:es,instruction_es:'Escribe el nombre de cada redonda en los ocho compases. Después escucha, canta y repite con el metrónomo. Termina en do.',instruction:'Write the name of each whole note in eight measures. Then listen, sing and repeat with the metronome. Finish on C.'}))
}
