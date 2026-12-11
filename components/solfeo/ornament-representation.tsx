import glyphs from '@/lib/solfeo/ornament-glyphs.json'

/** Small notation fragments, not additional complete measures or playback controls. */
export function OrnamentRepresentation({index,es}:{index:number;es:boolean}){
 const glyph=(name:keyof typeof glyphs,x:number,y:number,scale=.048)=><path d={glyphs[name]} transform={`translate(${x} ${y}) scale(${scale} ${-scale})`} fill="currentColor"/>
 // Appoggiatura reference: upper grace note; downward main stem; two beamed
 // eighths with downward stems and one slur above, clear of both staff and label.
 if(index===0)return <svg className="ornamentRepresentation" data-ornament-model="appoggiatura" viewBox="0 0 224 152" style={{width:224,height:152}} role="img" aria-label={es?'Apoyatura: nota pequeña sin raya delante de una negra; realización en dos corcheas ligadas':'Appoggiatura: unslashed grace note before a quarter; realization as two slurred eighths'}>
  <g fill="currentColor" fontSize="11"><text x="35" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="169" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
  <g stroke="currentColor" strokeWidth=".8">{[0,1,2,3,4].map(i=><g key={i}><path d={`M4 ${54+i*12}H70`}/><path d={`M120 ${54+i*12}H219`}/></g>)}</g>
  {glyph('head',20,66,.032)}
  <path d="M27 66V42" stroke="currentColor" fill="none"/>
  {glyph('flag',27,42,.032)}
  {glyph('head',43,72)}
  <path d="M43.5 72V108" stroke="currentColor" fill="none"/>
  <path d="M78 78h32m-6 -4 6 4-6 4" fill="none" stroke="var(--notation-accent)" strokeWidth="1.5"/>
  {glyph('head',126,66)}{glyph('head',195,72)}
  <path d="M126.5 66V110M195.5 72V110" stroke="currentColor" fill="none"/>
  <path d="M126 110H196" stroke="currentColor" strokeWidth="3.5"/>
  <path d="M130 49 Q166 25 202 55 Q166 29 130 49Z" fill="currentColor"/>
 </svg>
 // Acciaccatura: two 32nds, then a dotted eighth tied to the principal.
 // The tie sustains the principal; it does not introduce another attack.
 if(index===1)return <svg className="ornamentRepresentation" data-ornament-model="acciaccatura" viewBox="0 0 224 152" style={{width:224,height:152}} role="img" aria-label={es?'Acciaccatura: nota pequeña con raya; realización con dos fusas y corchea con puntillo, ligadura de articulación y ligadura de prolongación':'Acciaccatura: slashed grace note; two thirty-second notes and a dotted eighth, with a slur and a tie'}>
  <g fill="currentColor" fontSize="11"><text x="35" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="169" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
  <g stroke="currentColor" strokeWidth=".8">{[0,1,2,3,4].map(i=><g key={i}><path d={`M4 ${54+i*12}H70`}/><path d={`M120 ${54+i*12}H219`}/></g>)}</g>
  {glyph('head',20,66,.032)}
  <path d="M27 66V42" stroke="currentColor" fill="none"/>
  {glyph('flag',27,42,.032)}
  <path d="M21 57L34 47" stroke="currentColor" strokeWidth="1.2"/>
  {glyph('head',43,72)}<path d="M43.5 72V108" stroke="currentColor" fill="none"/>
  <path d="M78 78h32m-6 -4 6 4-6 4" fill="none" stroke="var(--notation-accent)" strokeWidth="1.5"/>
  {glyph('head',126,66)}{glyph('head',160,72)}{glyph('head',195,72)}
  <path d="M126.5 66V110M160.5 72V110M195.5 72V110" stroke="currentColor" fill="none"/>
  <path d="M126 110H196M126 104H161M126 98H161" stroke="currentColor" strokeWidth="3.5"/>
  <circle cx="213" cy="72" r="1.8" fill="currentColor"/>
  <path data-ornament-slur="true" d="M130 47 Q166 22 202 49 Q166 26 130 47Z" fill="currentColor"/>
  <path data-ornament-tie="true" d="M164 60 Q183 43 202 60 Q183 47 164 60Z" fill="currentColor"/>
 </svg>
 // Trill reference: tr with a wavy continuation; eight alternating 32nds.
 if(index===2)return <svg className="ornamentRepresentation" data-ornament-model="trill" viewBox="0 0 298 152" style={{width:298,height:152}} role="img" aria-label={es?'Trino: tr con línea ondulada; ocho fusas alternadas bajo una ligadura':'Trill: tr with wavy continuation; eight alternating thirty-second notes under a slur'}>
  <g fill="currentColor" fontSize="11"><text x="35" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="205" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
  <g stroke="currentColor" strokeWidth=".8">{[0,1,2,3,4].map(i=><g key={i}><path d={`M4 ${54+i*12}H70`}/><path d={`M120 ${54+i*12}H294`}/></g>)}</g>
  {glyph('head',14,72)}<path d="M14.5 72V108" stroke="currentColor" fill="none"/>
  {glyph('trill',13,45,.036)}
  <path d="M33 39q3 -5 6 0t6 0t6 0t6 0t6 0" stroke="currentColor" strokeWidth="2" fill="none"/>
  <path d="M78 78h32m-6 -4 6 4-6 4" fill="none" stroke="var(--notation-accent)" strokeWidth="1.5"/>
  {Array.from({length:8},(_,i)=>{const x=126+i*22,y=i%2===0?66:72;return <g key={i}>{glyph('head',x,y)}<path d={`M${x+.5} ${y}V110`} stroke="currentColor" fill="none"/></g>})}
  <path d="M126 110H281M126 104H281M126 98H281" stroke="currentColor" strokeWidth="3.5"/>
  <path d="M130 49 Q207 17 287 55 Q207 21 130 49Z" fill="currentColor"/>
 </svg>
 // Lower mordent reference: main–lower neighbour–main; two 32nds and a dotted eighth.
 if(index===3)return <svg className="ornamentRepresentation" data-ornament-model="lower-mordent" viewBox="0 0 224 152" style={{width:224,height:152}} role="img" aria-label={es?'Mordente inferior: signo ondulado con raya vertical; principal, vecina inferior y principal, con ligadura superior':'Lower mordent: wavy sign with vertical stroke; main, lower neighbour and main, with a slur above'}>
  <g fill="currentColor" fontSize="11"><text x="35" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="169" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
  <g stroke="currentColor" strokeWidth=".8">{[0,1,2,3,4].map(i=><g key={i}><path d={`M4 ${54+i*12}H70`}/><path d={`M120 ${54+i*12}H219`}/></g>)}</g>
  {glyph('head',24,66)}<path d="M24.5 66V108" stroke="currentColor" fill="none"/>
  {glyph('lower',22,42,.04)}
  <path d="M78 78h32m-6 -4 6 4-6 4" fill="none" stroke="var(--notation-accent)" strokeWidth="1.5"/>
  {glyph('head',126,66)}{glyph('head',160,72)}{glyph('head',195,66)}
  <path d="M126.5 66V110M160.5 72V110M195.5 66V110" stroke="currentColor" fill="none"/>
  <path d="M126 110H196M126 104H161M126 98H161" stroke="currentColor" strokeWidth="3.5"/>
  <circle cx="213" cy="60" r="1.8" fill="currentColor"/>
  <path d="M130 49 Q166 22 202 49 Q166 26 130 49Z" fill="currentColor"/>
 </svg>
 // Upper mordent uses the same geometry, with the auxiliary a step above.
 if(index===4)return <svg className="ornamentRepresentation" data-ornament-model="upper-mordent" viewBox="0 0 224 152" style={{width:224,height:152}} role="img" aria-label={es?'Mordente superior: signo ondulado sin raya vertical; principal, vecina superior y principal, con ligadura superior':'Upper mordent: wavy sign without vertical stroke; main, upper neighbour and main, with a slur above'}>
  <g fill="currentColor" fontSize="11"><text x="35" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="169" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
  <g stroke="currentColor" strokeWidth=".8">{[0,1,2,3,4].map(i=><g key={i}><path d={`M4 ${54+i*12}H70`}/><path d={`M120 ${54+i*12}H219`}/></g>)}</g>
  {glyph('head',24,72)}<path d="M24.5 72V108" stroke="currentColor" fill="none"/>
  {glyph('upper',22,42,.04)}
  <path d="M78 78h32m-6 -4 6 4-6 4" fill="none" stroke="var(--notation-accent)" strokeWidth="1.5"/>
  {glyph('head',126,72)}{glyph('head',160,66)}{glyph('head',195,72)}
  <path d="M126.5 72V110M160.5 66V110M195.5 72V110" stroke="currentColor" fill="none"/>
  <path d="M126 110H196M126 104H161M126 98H161" stroke="currentColor" strokeWidth="3.5"/>
  <circle cx="213" cy="72" r="1.8" fill="currentColor"/>
  <path d="M130 49 Q166 22 202 49 Q166 26 130 49Z" fill="currentColor"/>
 </svg>
 // Turn on C5: D5–C5–B4–C5, four beamed sixteenths.
 if(index===5)return <svg className="ornamentRepresentation" data-ornament-model="turn" viewBox="0 0 244 152" style={{width:244,height:152}} role="img" aria-label={es?'Grupeto sobre do: re, do, si, do; cuatro semicorcheas con ligadura superior':'Turn on C: D, C, B, C; four sixteenth notes with a slur above'}>
  <g fill="currentColor" fontSize="11"><text x="35" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="179" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
  <g stroke="currentColor" strokeWidth=".8">{[0,1,2,3,4].map(i=><g key={i}><path d={`M4 ${54+i*12}H70`}/><path d={`M120 ${54+i*12}H239`}/></g>)}</g>
  {glyph('head',24,72)}<path d="M24.5 72V108" stroke="currentColor" fill="none"/>
  {glyph('turn',22,42,.04)}
  <path d="M78 78h32m-6 -4 6 4-6 4" fill="none" stroke="var(--notation-accent)" strokeWidth="1.5"/>
  {[66,72,78,72].map((y,i)=>{const x=126+i*33;return <g key={i}>{glyph('head',x,y)}<path d={`M${x+.5} ${y}V110`} stroke="currentColor" fill="none"/></g>})}
  <path d="M126 110H226M126 104H226" stroke="currentColor" strokeWidth="3.5"/>
  <path d="M130 49 Q180 22 232 55 Q180 26 130 49Z" fill="currentColor"/>
 </svg>
 // Octave displacement and glissandi keep the same compact written/realized layout.
 if(index>=7){
  const octave=index<9,down=index===8||index===10
  const left=octave?(down?[72,60]:[114,102]):(down?[72,114]:[114,72])
  const right=octave?left.map(y=>y+(down?42:-42)):left
  const heads=(ys:number[],xs:number[])=>ys.map((y,i)=><g key={i}>{glyph('head',xs[i],y)}<path d={`M${xs[i]+.5} ${y}v32`} stroke="currentColor"/>{y>102&&<path d={`M${xs[i]-4} 114h20`} stroke="currentColor"/>}</g>)
  return <svg className="ornamentRepresentation" data-ornament-model={octave?(down?'ottava-down':'ottava-up'):(down?'gliss-down':'gliss-up')} viewBox="0 0 264 152" style={{width:264,height:152}} role="img" aria-label={es?(octave?'Octava escrita y altura real':'Glissando escrito y dirección del sonido'):(octave?'Written octave and sounding pitch':'Written glissando and sound direction')}>
   <g fill="currentColor" fontSize="11"><text x="42" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="204" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
   <g stroke="currentColor" strokeWidth=".8">{[54,66,78,90,102].map(y=><path key={y} d={`M4 ${y}H86M160 ${y}H259`}/>)}</g>
   {heads(left,[18,65])}{heads(right,[174,236])}
   <path d="M104 78h38m-6 -4 6 4-6 4" stroke="var(--notation-accent)" fill="none"/>
   {octave?<><text x="8" y={down?143:38} fontSize="11" fill="currentColor">{down?'8va bassa':'8va'}</text><path d={down?'M64 139H84V131':'M34 35H84V43'} stroke="currentColor" strokeDasharray="3 3" fill="none"/></>:<><path d={`M33 ${left[0]-2}L62 ${left[1]+2}M189 ${right[0]-2}L233 ${right[1]+2}`} stroke="currentColor" fill="none"/><text x="25" y="42" fontSize="10" fill="currentColor">gliss.</text><text x="193" y="42" fontSize="10" fill="currentColor">gliss.</text></>}
  </svg>
 }
 // Arpeggio reference: four-note chord, unfolded as four 32nds and an eighth.
 return <svg className="ornamentRepresentation" data-ornament-model="arpeggio" viewBox="0 0 264 152" style={{width:264,height:152}} role="img" aria-label={es?'Arpegio: acorde con línea ondulada; do, mi, sol y do ascendentes, seguido de do, bajo una ligadura':'Arpeggio: chord with a wavy line; ascending C, E, G and C, followed by C, under a slur'}>
  <g fill="currentColor" fontSize="11"><text x="35" y="15" textAnchor="middle">{es?'Escrito':'Written'}</text><text x="189" y="15" textAnchor="middle">{es?'Realización':'Realization'}</text></g>
  <g stroke="currentColor" strokeWidth=".8">{[0,1,2,3,4].map(i=><g key={i}><path d={`M4 ${54+i*12}H70`}/><path d={`M120 ${54+i*12}H259`}/></g>)}</g>
  {[114,102,90,72].map(y=><g key={y}>{glyph('head',34,y)}</g>)}
  <path d="M45 114V40M30 114H50" stroke="currentColor" fill="none"/>
  <path d="M20 65q-7 3 0 6t0 6t0 6t0 6t0 6t0 6t0 6t0 6" stroke="currentColor" strokeWidth="2" fill="none"/>
  <path d="M78 78h32m-6 -4 6 4-6 4" fill="none" stroke="var(--notation-accent)" strokeWidth="1.5"/>
  {[114,102,90,72,72].map((y,i)=>{const x=126+i*29;const bottom=146-i*3;return <g key={i}>{glyph('head',x,y)}<path d={`M${x+.5} ${y}V${bottom}`} stroke="currentColor" fill="none"/>{i===0&&<path d="M122 114H142" stroke="currentColor"/>}</g>})}
  <path d="M126 146L243 134M126 140L214 131M126 134L214 125" stroke="currentColor" strokeWidth="3.5"/>
  <path d="M130 97 Q189 42 249 60 Q189 46 130 97Z" fill="currentColor"/>
 </svg>
}
