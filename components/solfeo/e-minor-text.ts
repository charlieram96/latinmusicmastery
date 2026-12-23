import {noteLabel,signatureLabel,type ScaleLesson} from '@/lib/solfeo/scale-lessons'

// One explanation per concept. All examples, including the two paths to
// the relative minor and the V7 intervals, use the written scale degrees.
export function minorText(k:ScaleLesson,es:boolean){
 const label=(p:string)=>noteLabel(p,es)
 const major=k.majorNotes.map(label),natural=k.minorNotes.map(label)
 const [m,ii,iii,iv,v,vi,vii]=natural
 const M=major[0],six=label(k.raisedSix),lead=label(k.leading)
 const up=major.slice(0,6).join('–'),down=[M,major[6],m].join('–')
 const asc=natural.join('–'),desc=[...natural].reverse().join('–')
 const harmonic=[...natural.slice(0,6),lead,m].join('–')
 const melodic=[...natural.slice(0,5),six,lead,m].join('–')
 const key=signatureLabel(k,es)
 const signName=k.leading.endsWith('##')?(es?'doble sostenido':'double sharp')
  :k.leading.endsWith('#')?(es?'sostenido':'sharp'):(es?'becuadro':'natural sign')
 const triad=[m,iii,v].join('–'),dominant=[v,lead,ii,iv].join('–')
 if(es)return {
  relative:[
   `Toda <b>escala mayor</b> tiene una <b>relativa menor</b> con la que comparte la misma armadura de clave. La relativa menor de <b>${M} mayor</b> es <b>${m} menor</b>. Ambas comparten la armadura (${key}), pero cambia la tónica y, con ella, la distribución de los tonos y semitonos.`,
   'Para encontrar la tónica de la relativa menor, puedes partir de la tónica de la escala mayor y seguir uno de estos dos caminos.',
   `<b>En sentido ascendente</b>, sube una <b>sexta mayor</b> hasta el VI grado. Desde ${M}, recorre ${up}.`,
   `<b>En sentido descendente</b>, baja una <b>tercera menor</b>. Desde ${M}, recorre ${down}.`,
   `Por ambos caminos llegas a <b>${m}</b>, el primer grado o tónica de la relativa menor. Estudiaremos primero la forma <b>natural</b>, después la <b>armónica</b> y, por último, la <b>melódica</b>.`,
  ],
  natural:[
   `Comenzaremos con <b>${m} menor natural</b>. Utiliza las mismas notas de ${M} mayor y conserva su armadura, sin añadir alteraciones accidentales.`,
   `Al ascender desde ${m}, las notas son <b>${asc}</b>. La estructura de la escala menor natural es <b>T–ST–T–T–ST–T–T</b>, donde T significa tono y ST, semitono.`,
   `Los semitonos se encuentran entre los grados <b>II y III (${ii}–${iii})</b> y <b>V y VI (${v}–${vi})</b>. El VII grado, ${vii}, recibe el nombre de <b>subtónica</b> porque está a un tono de la tónica superior, ${m}. Al descender, recorremos las mismas notas en sentido inverso.`,
  ],
  harmonic:[
   `Ahora estudiaremos la segunda de las tres formas de la relativa menor de ${M} mayor, <b>${m} menor armónica</b>.`,
   `Para obtenerla, elevamos un semitono el <b>VII grado</b> de ${m} menor natural, tanto al subir como al bajar. El ${vii} se convierte en <b>${lead}</b> y queda a un semitono de ${m}. Por su tendencia a resolver en la tónica, recibe el nombre de <b>sensible</b>.`,
   `La armadura se mantiene (${key}). Escribimos un ${signName} junto al VII grado. Al ascender, las notas son <b>${harmonic}</b> y la estructura es <b>T–ST–T–T–ST–(T + ST)–ST</b>.`,
   `Escucha la distancia entre los grados <b>VI y VII (${vi}–${lead})</b>. Es una <b>segunda aumentada</b> que abarca un tono y un semitono. Al descender, se conserva el ${lead} y se recorren las mismas notas en orden inverso.`,
  ],
  melodic:[
   `Por último, estudiaremos la tercera forma de la relativa menor de ${M} mayor, <b>${m} menor melódica</b>. En el modelo clásico, las notas de los grados VI y VII cambian según la dirección del recorrido.`,
   `<b>Al ascender</b>, elevamos un semitono los grados <b>VI y VII</b> de ${m} menor natural. ${vi} pasa a ${six} y ${vii} pasa a ${lead}. La armadura se mantiene (${key}). Las notas son <b>${melodic}</b> y la estructura es <b>T–ST–T–T–T–T–ST</b>.`,
   `El <b>${lead}</b> conserva su función de sensible y conduce a ${m}. Al elevar también el ${vi}, la segunda aumentada de la menor armónica (${vi}–${lead}) se reduce a un tono (${six}–${lead}). Canta <b>${v}–${six}–${lead}–${m}</b> y escucha cómo se llega a la tónica por dos tonos y un semitono.`,
   `<b>Al descender</b>, la melodía se aleja de la tónica y ya no necesita la sensible para llegar a ella. En el modelo clásico, los grados VII y VI recuperan las notas de la menor natural, <b>${vii} y ${vi}</b>, respectivamente.`,
   `El recorrido descendente es <b>${desc}</b> y su estructura es <b>T–T–ST–T–T–ST–T</b>.`,
  ],
  note:[
   `Las tres formas de ${m} menor conservan la misma tríada perfecta menor (${triad}) porque sus grados I, III y V permanecen iguales.`,
   'El acorde de séptima de dominante o quinto siete (V7) se construye sobre el quinto grado de la escala. Está formado por una tercera mayor, una quinta justa y una séptima menor, medidas desde la fundamental del acorde.',
   `En ${m} menor, la fundamental del V7 es ${v}. De ${v} a ${vii} hay una tercera menor. Por eso elevamos un semitono el VII grado de la escala natural, de ${vii} a ${lead}. Así obtenemos la sensible de ${m} y la tercera mayor del acorde (${v}–${lead}). La quinta justa (${v}–${ii}) y la séptima menor (${v}–${iv}) se mantienen. El resultado es ${v}7 (${dominant}).`,
   `${m} menor armónica y ${m} menor melódica ascendente ya incluyen el ${lead}. Por eso, en ambas formas usamos los mismos acordes de ${m} menor y ${v}7, con sus arpegios e inversiones, que estudiamos en la página 4.`,
  ],
 }
 return {
  relative:[
   `Every <b>major scale</b> has a <b>relative minor</b> that shares its key signature. The relative minor of <b>${M} major</b> is <b>${m} minor</b>. Both use the same key signature (${key}). Changing the tonic changes the pattern of whole and half steps.`,
   'To find the tonic of the relative minor, start on the tonic of the major scale and follow either of these paths.',
   `<b>Going up</b>, ascend a <b>major sixth</b> to degree VI. From ${M}, follow ${up}.`,
   `<b>Going down</b>, descend a <b>minor third</b>. From ${M}, follow ${down}.`,
   `Both paths lead to <b>${m}</b>, the first degree or tonic of the relative minor. We will study the <b>natural</b> form first, followed by <b>harmonic</b> and then <b>melodic</b> minor.`,
  ],
  natural:[
   `We begin with <b>${m} natural minor</b>. It uses the same notes and key signature as ${M} major without adding any accidentals.`,
   `The ascending notes are <b>${asc}</b>. The natural minor pattern is <b>T–ST–T–T–ST–T–T</b>. T stands for a tone (whole step) and ST for a semitone (half step).`,
   `The half steps fall between degrees <b>II and III (${ii}–${iii})</b> and <b>V and VI (${v}–${vi})</b>. Degree VII, ${vii}, is the <b>subtonic</b> because it is a whole step below the upper tonic, ${m}. Descending, we play the same notes in reverse order.`,
  ],
  harmonic:[
   `We now turn to <b>${m} harmonic minor</b>, the second of the three forms of the relative minor of ${M} major.`,
   `Raise <b>degree VII</b> of ${m} natural minor by a half step both ascending and descending. ${vii} becomes <b>${lead}</b>, a half step below ${m}. Its tendency to resolve to the tonic gives it the name <b>leading tone</b>.`,
   `The key signature stays the same (${key}). Write a ${signName} beside degree VII. The ascending notes are <b>${harmonic}</b> and the pattern is <b>T–ST–T–T–ST–(T + ST)–ST</b>.`,
   `Listen to the distance between degrees <b>VI and VII (${vi}–${lead})</b>. This <b>augmented second</b> spans a whole step and a half step. Descending, we keep ${lead} and play the same notes in reverse order.`,
  ],
  melodic:[
   `We finish with <b>${m} melodic minor</b>, the third form of the relative minor of ${M} major. In the classical model, degrees VI and VII change with the direction of the scale.`,
   `<b>Ascending</b>, raise degrees <b>VI and VII</b> of ${m} natural minor by a half step. ${vi} becomes ${six} and ${vii} becomes ${lead}. The key signature stays the same (${key}). The notes are <b>${melodic}</b> and the pattern is <b>T–ST–T–T–T–T–ST</b>.`,
   `<b>${lead}</b> still leads to ${m}. Raising ${vi} as well reduces the augmented second in harmonic minor (${vi}–${lead}) to a whole step (${six}–${lead}). Sing <b>${v}–${six}–${lead}–${m}</b> and listen for two whole steps followed by a half step up to the tonic.`,
   `<b>Descending</b>, the melody moves away from the tonic and no longer needs the leading tone to approach it. In the classical model degrees VII and VI return to <b>${vii} and ${vi}</b> as in natural minor.`,
   `The descending notes are <b>${desc}</b> and the pattern is <b>T–T–ST–T–T–ST–T</b>.`,
  ],
  note:[
   `All three forms of ${m} minor share the same tonic triad (${triad}) because degrees I, III and V stay the same.`,
   'The dominant seventh chord (V7) is built on the fifth degree of the scale. Measured from the root of the chord, its three intervals are a major third, a perfect fifth and a minor seventh.',
   `In ${m} minor, the root of V7 is ${v}. ${v} to ${vii} is a minor third. Raising degree VII of the natural minor scale by a half step, from ${vii} to ${lead}, gives us both the leading tone of ${m} and the major third of the chord (${v}–${lead}). The perfect fifth (${v}–${ii}) and minor seventh (${v}–${iv}) stay the same. The result is ${v}7 (${dominant}).`,
   `${m} harmonic minor and ascending ${m} melodic minor both include ${lead}. In both forms, we use the same ${m} minor and ${v}7 chords, arpeggios and inversions we studied on page 4.`,
  ],
 }
}
