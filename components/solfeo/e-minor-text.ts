// Lesson 4.3, pages 4–6. The same dominant explanation closes both variants.
const es = {
 relative: [
  'Toda <b>escala mayor</b> tiene una <b>relativa menor</b> con la que comparte la misma armadura de clave. La relativa menor de <b>Sol mayor</b> es <b>Mi menor</b>. Ambas tienen un solo sostenido en la armadura (Fa♯), pero cambia la tónica y, con ella, la distribución de los tonos y semitonos.',
  'Para encontrar la tónica de la relativa menor, puedes partir de la tónica de la escala mayor y seguir uno de estos dos caminos.',
  '<b>En sentido ascendente</b>, sube una <b>sexta mayor</b> hasta el VI grado. Desde Sol, recorre Sol–La–Si–Do–Re–Mi.',
  '<b>En sentido descendente</b>, baja una <b>tercera menor</b>. Desde Sol, recorre Sol–Fa♯–Mi.',
  'Por ambos caminos llegas a <b>Mi</b>, el primer grado o tónica de la relativa menor. Estudiaremos primero la forma <b>natural</b>, después la <b>armónica</b> y, por último, la <b>melódica</b>.',
 ],
 natural: [
  'Comenzaremos con <b>Mi menor natural</b>. Utiliza las mismas notas de Sol mayor y conserva el Fa♯ de la armadura, sin añadir alteraciones accidentales.',
  'Al ascender desde Mi, las notas son <b>Mi–Fa♯–Sol–La–Si–Do–Re–Mi</b>. La estructura de la escala menor natural es <b>T–ST–T–T–ST–T–T</b>, donde T significa tono y ST, semitono.',
  'Los semitonos se encuentran entre los grados <b>II y III (Fa♯–Sol)</b> y <b>V y VI (Si–Do)</b>. El VII grado, Re, recibe el nombre de <b>subtónica</b> porque está a un tono de la tónica superior, Mi. Al descender, recorremos las mismas notas en sentido inverso.',
 ],
 harmonic: [
  'Ahora estudiaremos la segunda de las tres formas de la relativa menor de Sol mayor, <b>Mi menor armónica</b>.',
  'Para obtenerla, elevamos un semitono el <b>VII grado</b> de Mi menor natural, tanto al subir como al bajar. El Re se convierte en <b>Re♯</b> y queda a un semitono de Mi. Por su tendencia a resolver en la tónica, recibe el nombre de <b>sensible</b>.',
  'La armadura conserva el Fa♯. El sostenido del Re se escribe como alteración accidental. Al ascender, las notas son <b>Mi–Fa♯–Sol–La–Si–Do–Re♯–Mi</b> y la estructura es <b>T–ST–T–T–ST–(T + ST)–ST</b>.',
  'Escucha la distancia entre los grados <b>VI y VII (Do–Re♯)</b>. Es una <b>segunda aumentada</b> que abarca un tono y un semitono. Al descender, se conserva el Re♯ y se recorren las mismas notas en orden inverso.',
 ],
 melodic: [
  'Por último, estudiaremos la tercera forma de la relativa menor de Sol mayor, <b>Mi menor melódica</b>. En el modelo clásico, las notas de los grados VI y VII cambian según la dirección del recorrido.',
  '<b>Al ascender</b>, elevamos un semitono los grados <b>VI y VII</b> de Mi menor natural. Do pasa a Do♯ y Re pasa a Re♯. La armadura conserva el Fa♯. Las notas son <b>Mi–Fa♯–Sol–La–Si–Do♯–Re♯–Mi</b> y la estructura es <b>T–ST–T–T–T–T–ST</b>.',
  'El <b>Re♯</b> conserva su función de sensible y conduce a Mi. Al elevar también el Do, la segunda aumentada de la menor armónica (Do–Re♯) se reduce a un tono (Do♯–Re♯). Canta <b>Si–Do♯–Re♯–Mi</b> y escucha cómo se llega a la tónica por dos tonos y un semitono.',
  '<b>Al descender</b>, la melodía se aleja de la tónica y ya no necesita la sensible para llegar a ella. En el modelo clásico recuperamos el <b>Re y el Do naturales</b>. Los becuadros de precaución del ejemplo recuerdan ese regreso a la menor natural.',
  'El recorrido descendente es <b>Mi–Re–Do–Si–La–Sol–Fa♯–Mi</b> y su estructura es <b>T–T–ST–T–T–ST–T</b>.',
 ],
 note: [
  'Las tres formas de Mi menor conservan la misma tríada perfecta menor (Mi–Sol–Si) porque sus grados I, III y V permanecen iguales.',
  'El acorde de séptima de dominante o quinto siete (V7) se construye sobre el quinto grado de la escala. Está formado por una tercera mayor, una quinta justa y una séptima menor, medidas desde la fundamental del acorde.',
  'En Mi menor, la fundamental del V7 es Si. De Si a Re hay una tercera menor. Por eso elevamos un semitono el VII grado de la escala natural, de Re a Re♯. Así obtenemos la sensible de Mi y la tercera mayor del acorde (Si–Re♯). La quinta justa (Si–Fa♯) y la séptima menor (Si–La) se mantienen. El resultado es Si7 (Si–Re♯–Fa♯–La).',
  'Mi menor armónica y Mi menor melódica ascendente ya incluyen el Re♯. Por eso, en ambas formas usamos los mismos acordes de Mi menor y Si7, con sus arpegios e inversiones, que estudiamos en la página 4.',
 ],
}

const en: typeof es = {
 relative: [
  'Every <b>major scale</b> has a <b>relative minor</b> that shares its key signature. The relative minor of <b>G major</b> is <b>E minor</b>. Both have one sharp in the key signature (F♯). Changing the tonic changes the pattern of whole and half steps.',
  'To find the tonic of the relative minor, start on the tonic of the major scale and follow either of these paths.',
  '<b>Going up</b>, ascend a <b>major sixth</b> to degree VI. From G, follow G–A–B–C–D–E.',
  '<b>Going down</b>, descend a <b>minor third</b>. From G, follow G–F♯–E.',
  'Both paths lead to <b>E</b>, the first degree or tonic of the relative minor. We will study the <b>natural</b> form first, followed by <b>harmonic</b> and then <b>melodic</b> minor.',
 ],
 natural: [
  'We begin with <b>E natural minor</b>. It uses the same notes as G major, keeping the F♯ in the key signature without adding any accidentals.',
  'The ascending notes are <b>E–F♯–G–A–B–C–D–E</b>. The natural minor pattern is <b>T–ST–T–T–ST–T–T</b>. T stands for a tone (whole step) and ST for a semitone (half step).',
  'The half steps fall between degrees <b>II and III (F♯–G)</b> and <b>V and VI (B–C)</b>. Degree VII, D, is the <b>subtonic</b> because it is a whole step below the upper tonic, E. Descending, we play the same notes in reverse order.',
 ],
 harmonic: [
  'We now turn to <b>E harmonic minor</b>, the second of the three forms of the relative minor of G major.',
  'Raise <b>degree VII</b> of E natural minor by a half step both ascending and descending. D becomes <b>D♯</b>, a half step below E. Its tendency to resolve to the tonic gives it the name <b>leading tone</b>.',
  'The key signature keeps F♯. The sharp on D is written as an accidental. The ascending notes are <b>E–F♯–G–A–B–C–D♯–E</b> and the pattern is <b>T–ST–T–T–ST–(T + ST)–ST</b>.',
  'Listen to the distance between degrees <b>VI and VII (C–D♯)</b>. This <b>augmented second</b> spans a whole step and a half step. Descending, we keep D♯ and play the same notes in reverse order.',
 ],
 melodic: [
  'We finish with <b>E melodic minor</b>, the third form of the relative minor of G major. In the classical model, degrees VI and VII change with the direction of the scale.',
  '<b>Ascending</b>, raise degrees <b>VI and VII</b> of E natural minor by a half step. C becomes C♯ and D becomes D♯. The key signature keeps F♯. The notes are <b>E–F♯–G–A–B–C♯–D♯–E</b> and the pattern is <b>T–ST–T–T–T–T–ST</b>.',
  '<b>D♯</b> still leads to E. Raising C as well reduces the augmented second in harmonic minor (C–D♯) to a whole step (C♯–D♯). Sing <b>B–C♯–D♯–E</b> and listen for two whole steps followed by a half step up to the tonic.',
  '<b>Descending</b>, the melody moves away from the tonic and no longer needs the leading tone to approach it. The classical model returns to <b>D and C natural</b>. The courtesy naturals in the example remind us of this return to natural minor.',
  'The descending notes are <b>E–D–C–B–A–G–F♯–E</b> and the pattern is <b>T–T–ST–T–T–ST–T</b>.',
 ],
 note: [
  'All three forms of E minor share the same tonic triad (E–G–B) because degrees I, III and V stay the same.',
  'The dominant seventh chord (V7) is built on the fifth degree of the scale. Measured from the root of the chord, its three intervals are a major third, a perfect fifth and a minor seventh.',
  'In E minor, the root of V7 is B. B to D is a minor third. Raising degree VII of the natural minor scale by a half step, from D to D♯, gives us both the leading tone of E and the major third of the chord (B–D♯). The perfect fifth (B–F♯) and minor seventh (B–A) stay the same. The result is B7 (B–D♯–F♯–A).',
  'E harmonic minor and ascending E melodic minor both include D♯. In both forms, we use the same E minor and B7 chords, arpeggios and inversions we studied on page 4.',
 ],
}

export function eMinorText(spanish:boolean){
 return spanish ? es : en
}
