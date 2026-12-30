'use client'
import {RhythmGlyph} from './rhythm-value-symbol'
import {tupletArc} from '@/lib/solfeo/tuplet-arcs'
import {useBookTranslation} from './use-book-translation'
import surface from './notation-surface.module.css'
const groups=[{n:2,m:3,es:'Dosillo',en:'Duplet'},{n:3,m:2,es:'Tresillo',en:'Triplet'},{n:4,m:3,es:'Cuatrosillo',en:'Quadruplet'},{n:5,m:4,es:'Quintillo',en:'Quintuplet'},{n:6,m:4,es:'Seisillo',en:'Sextuplet'},{n:7,m:4,es:'Septillo',en:'Septuplet'},{n:8,m:6,es:'Octosillo',en:'Octuplet'},{n:9,m:8,es:'Novesillo',en:'Nonuplet'}]
const meters=['4/4','3/4','2/4','6/8']
function Notes({count,y,bars,number}:{count:number;y:number;bars:number;number?:number}){
 const width=Math.max(48,(count-1)*22),a=210-width/2,b=210+width/2,size=24,stem=.1545*size,top=y-36.75*size/42
 const arc=tupletArc(a+stem,b+stem,top-8,10,7)
 return <g>
 {Array.from({length:count},(_,i)=><RhythmGlyph key={i} index={2} x={a+i*width/(count-1)} y={y} size={size} centerHead/>)}
 {Array.from({length:bars},(_,i)=><line key={i} x1={a+stem} x2={b+stem} y1={top+i*4} y2={top+i*4} stroke="currentColor" strokeWidth="2.5"/>)}
 {number&&<g fill="var(--notation-accent)" stroke="var(--notation-accent)"><path d={arc.path} fill="none" strokeWidth="1.2"/><text x={arc.center} y={arc.top+4} textAnchor="middle" fontSize="14" fontWeight="700" stroke="none">{number}</text></g>}
 </g>
}
export function TupletEquivalence({kind='all'}:{kind?:string}){
 const {es}=useBookTranslation(),shown=groups.filter(g=>kind==='all'||(kind==='first'?g.n<=4:kind==='second'?g.n>=5:g.n===Number(kind)))
 return <section className="my-4 space-y-4" aria-label={es?'Equivalencias visuales':'Visual equivalences'}>
 {shown.map(g=><article key={g.n} className={`${surface.surface} rounded-xl border border-orange-500 p-3`}>
 <h3>{es?g.es:g.en}</h3>
 <p className="text-sm">{es?`${g.n} figuras irregulares duran lo mismo que ${g.m} figuras regulares del mismo tipo.`:`${g.n} tuplet notes last as long as ${g.m} regular notes of the same type.`}</p>
 <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
 {meters.map(meter=><section key={meter} className="rounded-lg border border-orange-500/60 p-2" aria-label={`${es?g.es:g.en} · ${meter}`}>
 <h4 className="text-center text-sm font-semibold text-orange-500">{meter}</h4>
 {[1,2].filter(bars=>g.m*4/(bars===1?8:16)<=Number(meter[0])*4/Number(meter[2])).map(bars=><div key={bars} className="mx-auto max-w-[340px]">
 <p className="text-center text-xs">{es?(bars===1?'Corcheas':'Semicorcheas'):(bars===1?'Eighth notes':'Sixteenth notes')}</p>
 <svg viewBox="0 0 320 160" role="img" aria-label={es?`${meter}: ${g.m} figuras regulares arriba equivalen a ${g.n} irregulares abajo`:`${meter}: ${g.m} regular notes above equal ${g.n} tuplets below`} style={{display:'block',width:'100%',height:'auto'}}>
 <g fill="currentColor" fontSize="11"><text x="6" y="45">{es?'Regular':'Regular'}</text><text x="6" y="136">{es?'Irregular':'Tuplet'}</text></g>
 <Notes count={g.m} y={46} bars={bars}/>
 <text x="210" y="70" textAnchor="middle" fill="var(--notation-accent)" fontSize="10">{es?'Misma duración':'Same duration'}</text>
 <path d="M210 75 v9 m-3 -3 l3 3 3 -3" fill="none" stroke="var(--notation-accent)" strokeWidth="1.2"/>
 <Notes count={g.n} y={139} bars={bars} number={g.n}/>
 </svg></div>)}
 </section>)}
 </div>
 </article>)}
 <p className="text-sm">{es?'Son grupos de duración equivalente, no compases completos. La cifra indica el contexto del ejemplo; las figuras restantes se muestran en los pentagramas de la lección. El número sobre el arco identifica el grupo irregular. Cada nota tiene su propio ataque.':'These are equal-duration groups, not complete measures. The time signature identifies the example’s context; the remaining notes appear in the lesson staves. The number over the arc identifies the tuplet. Every note has its own attack.'}</p>
 </section>
}
