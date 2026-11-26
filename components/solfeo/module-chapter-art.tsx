import {BookOpen,Headphones,Layers,Mic2,Music2,Repeat,Timer,TrendingUp,Waves,Waypoints,Piano} from 'lucide-react'
import s from './classic-module-welcome.module.css'
const chapters=[
 {icon:Music2,es:'Signos que dan forma al sonido',en:'Symbols that shape sound'},
 {icon:Timer,es:'Un pulso. Muchas formas de hacer música.',en:'One pulse. Many ways to make music.'},
 {icon:TrendingUp,es:'Escucha la distancia entre los sonidos.',en:'Hear the distance between sounds.'},
 {icon:Layers,es:'Divide el tiempo. Construye el ritmo.',en:'Divide time. Build rhythm.'},
 {icon:Piano,es:'Descubre cómo se organizan las notas.',en:'Discover how notes are organized.'},
 {icon:Music2,es:'De una nota a una frase musical.',en:'From a note to a musical phrase.'},
 {icon:Waypoints,es:'Nuevos colores para el recorrido melódico.',en:'New colors for the melodic journey.'},
 {icon:Waves,es:'Dale intención a cada sonido.',en:'Give every sound intention.'},
 {icon:Repeat,es:'Las señales también cuentan la música.',en:'Signs tell the musical story too.'},
 {icon:BookOpen,es:'Nuevas claves, nuevas perspectivas.',en:'New clefs, new perspectives.'},
 {icon:Mic2,es:'Todo lo aprendido se convierte en música.',en:'Everything you have learned becomes music.'},
 {icon:Headphones,es:'Escucha, reconoce y escribe.',en:'Listen, recognize and write.'},
]
export function moduleChapter(number:number){return chapters[number-1]??chapters[0]}
export function ModuleChapterArt({number}:{number:number}){
 const Icon=moduleChapter(number).icon
 return <div className={s.art} aria-hidden="true">
  <span className={s.orbit}/><span className={s.orbitSmall}/>
  <svg className={s.staff} viewBox="0 0 420 240" fill="none">
   {[0,1,2,3,4].map(i=><path key={i} d={`M0 ${100+i*14} Q210 ${50+i*14} 420 ${100+i*14}`} stroke="currentColor" strokeWidth="1"/>)}
   {[0,1,2,3].map(i=><g key={i} transform={`translate(${48+i*100} ${170-(number===2?0:(i%3)*18)})`}><circle r="5" fill="currentColor"/><path d="M0-12V-32" stroke="currentColor"/><text y="28" textAnchor="middle" fill="currentColor" stroke="none" fontSize="12">{i+1}</text></g>)}
  </svg>
  <div className={s.emblem}>{number===2?<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M24 9h16l12 46H12Z M18 46h28 M32 44 44 16"/><path d="m37 25 6 3 3-7-6-3Z" fill="currentColor"/><circle cx="32" cy="44" r="3" fill="currentColor"/></svg>:<Icon strokeWidth={1.2}/>}</div>
  <span className={s.artNumber}>{String(number).padStart(2,'0')}</span>
 </div>
}
