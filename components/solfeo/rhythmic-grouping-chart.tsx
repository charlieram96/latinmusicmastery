'use client'
import {useBookTranslation} from './use-book-translation'
import surface from './notation-surface.module.css'
import styles from './rhythmic-grouping-chart.module.css'
import beamingExplanation from '@/lib/solfeo/beaming-explanation.json'

const figures=[
 {es:'Corcheas',en:'Eighth notes',levels:1,pair:'1',four:'2'},
 {es:'Semicorcheas',en:'Sixteenth notes',levels:2,pair:'½',four:'1'},
 {es:'Fusas',en:'Thirty-second notes',levels:3,pair:'¼',four:'½'},
 {es:'Semifusas',en:'Sixty-fourth notes',levels:4,pair:'⅛',four:'¼'},
]
// Bravura's up-stem notes at 1000 units/em. The shorter values need taller
// stems for extra flags. Crop at the stem's right edge to replace only the flags.
const noteMetrics=[
 {top:873,right:332}, {top:873,right:332}, {top:1023,right:331}, {top:1222,right:331},
]
const size=44, unit=size/1000, baseline=85, stemLeft=302*unit

function Notes({levels,group,label}:{levels:number;group:1|2|4;label:string}){
 const xs=group===2?[20,57,119,156]:[20,65,110,155]
 const glyph=String.fromCodePoint(0xe1d7+(levels-1)*2)
 const {top,right}=noteMetrics[levels-1]
 const stemRight=right*unit
 const beamTop=baseline-top*unit
 return <svg viewBox="0 0 200 110" role="img" aria-label={label} className={styles.notes}>
  {xs.map(x=><svg key={x} x={x} width={group===1?size:stemRight} height="110" overflow="hidden">
   <text y={baseline} fontFamily="Bravura" fontSize={size}>{glyph}</text>
  </svg>)}
  {group!==1&&Array.from({length:4/group},(_,g)=>{
   const left=xs[g*group]+stemLeft
   const end=xs[g*group+group-1]+stemRight
   return Array.from({length:levels},(_,l)=><rect key={l} x={left} y={beamTop+l*7}
    width={end-left} height="4" fill="currentColor"/>)
  })}
 </svg>
}
export function RhythmicGroupingChart(){
 const {es}=useBookTranslation()
 return <details data-table-family="grouping" className={`${styles.panel} ${surface.surface}`}>
  <summary>{es?'Cuadro visual · Corchetes y barras de unión':'Visual chart · Flags and beams'}</summary>
  <div className={styles.body}>
   <p>{es?'Cada fila muestra las mismas cuatro figuras: sueltas, en dos parejas y en un grupo de cuatro. La duración total no cambia. Los valores de abajo toman la negra como un tiempo (2/4, 3/4 y 4/4).':'Each row shows the same four notes: separate, in two pairs and in one group of four. Total duration stays the same. Values below use the quarter note as one beat (2/4, 3/4 and 4/4).'}</p>
   <div className={styles.scroll} role="region" aria-label={es?'Tabla de agrupación; desplázate horizontalmente en pantallas pequeñas':'Grouping table; scroll horizontally on small screens'} tabIndex={0}>
    <table><thead><tr>{(es?['Figura','Cuatro figuras sueltas','Dos grupos de dos','Un grupo de cuatro']:['Note value','Four separate notes','Two pairs','One group of four']).map(s=><th key={s} scope="col">{s}</th>)}</tr></thead>
     <tbody>{figures.map(f=><tr key={f.levels}>
      <th scope="row">{es?f.es:f.en}<small>{f.levels} {es?(f.levels===1?'corchete / barra':'corchetes / barras'):(f.levels===1?'flag / beam':'flags / beams')}</small></th>
      <td><Notes levels={f.levels} group={1} label={`${es?f.es:f.en}: ${es?'cuatro figuras con corchetes individuales':'four individually flagged notes'}`}/><small>{es?'Cuatro ataques separados':'Four separate attacks'}</small></td>
      <td><Notes levels={f.levels} group={2} label={`${es?f.es:f.en}: 2 + 2`}/><small>{es?'Cada pareja':'Each pair'} = {f.pair} {es?(f.pair==='1'?'tiempo':'de tiempo'):'beat'}</small></td>
      <td><Notes levels={f.levels} group={4} label={`${es?f.es:f.en}: ${es?'cuatro figuras unidas':'four beamed notes'}`}/><small>{es?'El grupo':'The group'} = {f.four} {es?(f.four==='2'?'tiempos':f.four==='1'?'tiempo':'de tiempo'):(f.four==='2'?'beats':'beat')}</small></td>
     </tr>)}</tbody>
    </table>
   </div>
   <h3>{es?'Cuándo se usa cada escritura':'When to use each notation'}</h3>
   <p><b>{es?'Sueltas. ':'Separate. '}</b>{es?'Una figura corta aislada conserva su corchete. También aparecen separadas en explicaciones y en algunas escrituras vocales por sílabas. Aquí las cuatro sueltas sirven para comparar; no son la opción habitual para una sucesión que puede agruparse con claridad.':'An isolated short note keeps its flag. Separate flags also appear in explanations and some syllabic vocal notation. Here four separate notes provide a comparison; they are not the usual choice for a sequence that can be clearly beamed.'}</p>
   <p><b>{es?'De dos en dos. ':'In pairs. '}</b>{es?'Dos corcheas muestran un tiempo completo. Dos semicorcheas muestran medio tiempo; dos fusas, un cuarto; dos semifusas, un octavo. Las parejas de figuras menores pueden destacar subdivisiones; dentro de un grupo mayor también se pueden conservar las barras principales y separar solo las secundarias.':'Two eighths show a full beat. Two sixteenths show half a beat; two thirty-seconds, a quarter; two sixty-fourths, an eighth. Pairs of shorter values can clarify subdivisions; a larger group may also retain its primary beams while breaking only secondary beams.'}</p>
   <p><b>{es?'De cuatro en cuatro. ':'In fours. '}</b>{es?'Cuatro corcheas ocupan dos tiempos: en 4/4 pueden agrupar los tiempos 1–2 o 3–4, sin ocultar la mitad del compás. Cuatro semicorcheas llenan un tiempo; cuatro fusas, medio; cuatro semifusas, un cuarto. La cifra de compás y la posición del grupo determinan si esa agrupación resulta clara.':'Four eighths fill two beats: in 4/4 they may group beats 1–2 or 3–4 without hiding the middle of the measure. Four sixteenths fill one beat; four thirty-seconds, half; four sixty-fourths, a quarter. The meter and group position determine whether the grouping is clear.'}</p>
   {beamingExplanation.map((paragraph,i)=><p key={i} dangerouslySetInnerHTML={{__html:es?paragraph.es:paragraph.en}}/>)}
   <p className={styles.note}>{es?'Una sola agrupación no significa una sola barra: las semicorcheas conservan dos barras, las fusas tres y las semifusas cuatro. Las barras no ligan los sonidos: cada nota mantiene su ataque.':'One group does not mean one beam: sixteenths retain two beams, thirty-seconds three and sixty-fourths four. Beams do not tie sounds: every note retains its attack.'}</p>
  </div>
 </details>
}
