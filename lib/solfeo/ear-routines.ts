import type {EarCue} from './ear-training'
import {chords, chromatic, earPool, phrases} from './ear-training'

type Pair = [es:string, en:string]
type Routine = {
  title:Pair
  detail:Pair
  cues:EarCue[]
  singFirst?:boolean
  write?:boolean
  mic?:boolean
}
type Sound = Omit<EarCue,'pitches'>

function series(source:string, sound:Sound={}):EarCue[] {
  return source.split('|').map(part=>({pitches:part.split(' '),...sound}))
}
function notes(source:string, sound:Sound={}){
  return source.split(' ').map(pitch=>({pitches:[pitch],...sound}))
}
function practice(title:Pair, detail:Pair, cues:EarCue[], options:Partial<Pick<Routine,'singFirst'|'mic'|'write'>>={}):Routine{
  return {title,detail,cues,...options}
}
function write(title:Pair, es:string, en:string, source:string){
  return practice(title,[
    'Escucha primero un compás de Do4 como referencia. '+es+' Escribe las alturas en orden y compara con el modelo.',
    'First listen to one bar of reference C4. '+en+' Enter the pitches in order and compare with the model.',
  ],series(source,{timbre:'grand'}),{write:true})
}
function recall(title:Pair, es:string, en:string, source:string) {
  return practice(title,[es+' Escucha el modelo después de cantar.',en+' Listen to the model after singing.'],
    notes(source,{timbre:'grand'}),{singFirst:true,mic:true})
}
function repeat(title:Pair, es:string, en:string, source:string, sound:Sound={}) {
  return practice(title,[es,en],notes(source,sound),{mic:true})
}
function hear(title:Pair, es:string, en:string, source:string, sound:Sound={}) {
  return practice(title,[es,en],series(source,sound))
}

const up='C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5'
const down='C5 B4 Bb4 A4 Ab4 G4 Gb4 F4 E4 Eb4 D4 Db4 C4'
const dozen=chromatic.map(p=>p+'4').join(' ')
const seven='C4 D4 E4 F4 G4 A4 B4'
const tenInstruments=['grand','violin','guitar','flute','clarinet','alto-sax','trumpet','horn','harp','marimba']
const shapes=(n:number, sound:Sound={})=>chords[n].map(pitches=>({pitches,chord:true,...sound}))

function naturalGroup(names:Pair, isolated:string, direction:string, memory:string, tune:string):Routine[]{
  const [es,en]=names
  return [
    repeat(['Voces aisladas · '+es,'Single pitches · '+en],
      'Nombra cada altura, canta su eco y descubre su posición en el piano.',
      'Name each sound, sing its echo and reveal its position on the piano.',isolated),
    hear(['Movimiento entre notas','Moving between notes'],
      'Traza la dirección con la mano y canta el par en orden inverso. Comprueba los extremos.',
      'Trace the direction with your hand. Sing the pair in reverse order and check both pitches.',direction),
    hear(['El primer sonido','The first sound'],
      'Conserva mentalmente la primera nota durante la pausa y los sonidos siguientes. Cántala al final.',
      'Keep the opening pitch in mind through the pause and the following notes. Sing it at the end.',memory,{gap:2,timbre:'random'}),
    write(['Dictado · '+es,'Dictation · '+en],
      'Canta la frase con «la».','Sing the phrase on “la”.',tune),
    recall(['Entonación · '+es,'Pitch recall · '+en],
      'Busca la nota en tu memoria y canta directamente su altura.',
      'Recall the indicated pitch and sing it directly.',isolated),
  ]
}

// Keep the same five listening tasks while the cumulative set grows by one black key.
function accidentals(n:number, names:Pair, lower:string, sharp:string, flat:string, upper:string, contrast:string, tune:string):Routine[]{
  const [es,en]=names
  const pool=earPool(n).map(p=>p+'4')
  return [
    hear(['Dos caminos hacia '+es,'Two paths to '+en],
      'Canta el segundo sonido de cada par. Conserva su altura al llegar desde arriba o desde abajo.',
      'Sing the second pitch of each pair. Keep its pitch steady whether you approach from above or below.',
      [lower+' '+sharp,upper+' '+flat,sharp+' '+flat,flat+' '+sharp].join('|')),
    hear(['Dentro del tono entero','Inside a whole step'],
      'Canta los extremos de cada grupo. Al repetirlo, añade la tecla negra que queda entre ellos.',
      'Sing the outer pitches of each group. On the repeat, add the black key that lies between them.',
      [lower+' '+sharp+' '+upper,upper+' '+flat+' '+lower,lower+' '+flat+' '+upper].join('|'),{timbre:'grand'}),
    hear(['Escucha el contraste','Hear the contrast'],
      'Sigue la dirección de cada salto. Canta solo el sonido que corresponde a '+es+' y luego verifica su posición.',
      'Follow the direction of each leap. Sing only the pitch that matches '+en+' and then check its position.',contrast),
    write(['Una frase con '+es,'A phrase with '+en],
      'Localiza la tecla negra aunque cambie su nombre escrito.', 'Find the black key even when its spelling changes.',tune),
    practice(['Repaso acumulativo','Cumulative review'],[
      'Escucha una nota del grupo aprendido. Nómbrala y canta su eco con «la». Cuando aparezca '+es+', recuerda las dos formas de escribirla.',
      'Hear one of the pitches you have learned. Name it and echo it on “la”. When you hear '+en+', recall both spellings.',
    ],notes(pool.join(' '),{timbre:'random'}),{mic:true}),
  ]
}

function tuning(title:Pair, es:string, en:string, cents:number[], gap=0) {
  return practice(title,[es,en],cents.map((amount,i)=>{
    const pitch=['A4','D4','F4','G4','E4'][i%5]
    return {pitches:[pitch,pitch],cents:amount,timbre:'sine',gap}
  }))
}

export const earRoutines:Routine[][]=[
  // 1. Perception
  [
    hear(['El recorrido del sonido','The path of sound'],
      'Escucha el ataque del piano y sigue su sonido hasta que se apague. Imagina el recorrido desde el oído hasta el cerebro.',
      'Listen to the piano attack and follow the sound as it fades. Picture the path from ear to brain.',
      'C4|G4|C5',{timbre:'grand'}),
    hear(['Dibuja la altura en el aire','Trace pitch in the air'],
      'Mueve la mano hacia arriba o hacia abajo al llegar la segunda nota. Mantenla quieta si la altura se repite.',
      'Move your hand up or down when the second note arrives. Keep it still for a repeated pitch.',
      'C4 G4|A4 F4|D4 D4|F#4 G4|Bb4 A4'),
    hear(['Dos sonidos muy próximos','Two nearby pitches'],
      'Tararea la primera nota. Ajusta la voz para alcanzar la segunda con el menor movimiento posible.',
      'Hum the first note. Adjust your voice to reach the second with the smallest movement possible.',
      'E4 F4|C5 B4|A4 Bb4|F#4 F4'),
    practice(['El mismo La en cuatro timbres','One A in four tone colors'],[
      'Conserva el La al cambiar de instrumento. Escucha cómo empieza y cómo se apaga cada sonido.',
      'Hold A in memory as the instrument changes. Notice how each tone starts and fades.',
    ],['grand','flute','violin','harp'].map(timbre=>({pitches:['A4'],timbre}))),
    repeat(['Eco de una nota','Echo a note'],
      'Espera a que termine la nota. Respira, canta su eco con «la» y compara tu altura con el modelo.',
      'Let the note end. Breathe, echo it on “la” and compare your pitch with the model.','C4 E4 G4 D4 F4'),
  ],
  // 2. Relative and absolute listening
  [
    hear(['Escucha la distancia','Hear the distance'],
      'Canta cada par en una sola respiración. Escucha cómo la misma tercera mayor empieza en notas diferentes.',
      'Sing each pair in one breath. Hear the same major third starting on different notes.',
      'C4 E4|D4 F#4|F4 A4|Eb4 G4'),
    hear(['Cambio de dirección','Changing direction'],
      'Sigue la segunda nota con la voz. Marca con la mano los ascensos, descansos en la misma altura y descensos.',
      'Follow the second note with your voice. Trace rises, repeated pitches and falls with your hand.',
      'G4 E4|B4 C5|D4 D4|Eb4 Db4|F4 F4'),
    hear(['Escuchar durante la pausa','Listen through the pause'],
      'Durante los dos pulsos de espera, imagina la primera altura. Compara ese recuerdo con el sonido que sigue.',
      'Imagine the opening pitch through the two-beat pause. Compare your memory with the next sound.',
      'C4 C4|F4 E4|Bb4 Bb4|A4 B4',{gap:2}),
    repeat(['Una altura aislada','A pitch in isolation'],
      'Deja en silencio el Do de referencia. Nombra la altura que recuerdas antes de ver el pentagrama y canta su eco.',
      'Leave the reference C silent. Name the pitch you remember before seeing the staff and echo it.','F4 A4 D4 Eb4 B4'),
    recall(['Del nombre a la voz','From name to voice'],
      'Imagina el sonido de la nota indicada y cántalo con «la».',
      'Imagine the sound of the indicated note and sing it on “la”.','D4 G4 E4 C4'),
  ],
  // 3. Establish a baseline before isolating pitches
  [
    hear(['Recorrido cromático','Chromatic tour'],
      'Sigue los semitonos con la mano. Canta cada tramo lentamente y comprueba qué teclas negras aparecen.',
      'Trace the half steps with your hand. Sing each segment slowly and check which black keys occur.',
      'C4 C#4 D4 D#4 E4|E4 F4 F#4 G4 G#4|G#4 A4 A#4 B4 C5',{timbre:'grand'}),
    repeat(['Las siete teclas blancas','Seven white keys'],
      'Escucha y di el nombre que te viene a la memoria. Canta la nota y compara sin contar desde Do.',
      'Listen and say the name that comes to mind. Sing and compare without counting from C.',seven,{timbre:'grand'}),
    repeat(['Las cinco teclas negras','Five black keys'],
      'Recuerda la posición de la tecla en su grupo. Di los nombres con sostenido y bemol antes de comprobar.',
      'Recall the position of the key in its group. Say its sharp and flat names before checking.',
      'C#4 Eb4 F#4 Ab4 Bb4',{timbre:'grand'}),
    repeat(['Doce sonidos al azar','Twelve shuffled pitches'],
      'Escucha una vez sin ayuda. Di el nombre de la nota y usa la repetición para estudiar las confusiones.',
      'Listen once unaided. Name the pitch and use the replay to study any confusion.',dozen,{timbre:'grand'}),
    repeat(['Segundo timbre','A second tone color'],
      'Repite el reconocimiento de las doce alturas con la flauta. Observa cuáles recuerdas también en este timbre.',
      'Repeat the twelve pitches on flute. Notice which ones you can still recognize in this tone color.',dozen,{timbre:'flute'}),
  ],
  // 4. C
  [
    repeat(['Guarda el Do','Keep C in memory'],
      'Escucha el Do hasta que se apague y continúa el sonido con tu voz en un registro cómodo.',
      'Listen as C fades and carry the sound on with your voice in a comfortable register.','C4 C5 C4',{timbre:'random'}),
    hear(['Regreso al centro','Return to the center'],
      'Canta el Do que abre y cierra cada grupo. Deja que la nota intermedia suene sola.',
      'Sing the C that opens and closes each group. Let the middle pitch sound on its own.',
      'C4 D4 C4|C4 B3 C4|C4 C#4 C4'),
    hear(['A un semitono del Do','Half a step from C'],
      'Imita cada par. Presta atención al momento en que llegas a Do o te alejas de él.',
      'Imitate each pair. Notice the moment you reach C or move away from it.',
      'B3 C4|C#4 C4|C4 B3|C4 C#4'),
    repeat(['Busca el Do','Listen for C'],
      'Escucha la nota aislada. Canta Do de memoria, compara ambos sonidos y revisa la tecla.',
      'Listen to the isolated note. Sing C from memory, compare the two sounds and check the key.',
      'C4 C#4 B3 D4 C5'),
    recall(['Do sin ayuda','C without a cue'],
      'Imagina el Do indicado. Cántalo sin deslizar la voz desde otra altura, en una octava cómoda.',
      'Imagine the indicated C. Sing it directly in a comfortable octave without sliding in from another pitch.','C4 C5 C4'),
  ],
  // 5–9. Cumulative natural notes
  naturalGroup(['Do y Sol','C and G'],'C4 G4 C5',
    'C4 G4|G4 C5|G4 C4|C5 G4','C4 G4 C5|G4 C5 C4|C5 C4 G4','C4 G4|G4 C5|G4 C4|C5 G4'),
  naturalGroup(['Do, Mi y Sol','C, E and G'],'C4 E4 G4 C5',
    'C4 E4|E4 G4|G4 E4|C5 E4','E4 G4 C4|C5 E4 G4|G4 C4 E4','E4 C4 G4|C5 G4 E4|G4 E4 G4'),
  naturalGroup(['Re y Fa entre cinco notas','D and F among five notes'],'C4 D4 E4 F4 G4',
    'E4 F4|D4 E4|G4 F4|C4 D4','D4 E4 C4|F4 G4 D4|G4 F4 E4','C4 D4 G4|F4 E4 D4|E4 D4 F4'),
  naturalGroup(['La y Si entre siete notas','A and B among seven notes'],seven,
    'B4 C5|G4 A4|B4 A4|F4 B4','A4 C5 G4|B4 F4 D4|E4 B4 C5','B4 A4 G4|D4 A4 F4|E4 B4 C5'),
  naturalGroup(['Siete notas naturales','Seven natural notes'],seven,
    'D4 B4|F4 C4|A4 G4|E4 A4','F4 B4 A4 G4|D4 G4 E4 F4|C4 A4 D4 B4',
    'C4 G4 A4 F4|B4 E4 F4 D4|A4 D4 G4 C5'),
  // 10–14. Black keys with both spellings
  accidentals(10,['Do♯ y Re♭','C♯ and D♭'],'C4','C#4','Db4','D4',
    'G4 C#4|Db4 F4|C#4 A4','C4 C#4 D4|E4 D4 Db4|Db4 F4 D4'),
  accidentals(11,['Re♯ y Mi♭','D♯ and E♭'],'D4','D#4','Eb4','E4',
    'C#4 D#4|Eb4 G4|A4 Eb4','D4 D#4 E4|F4 E4 Eb4|C4 Eb4 G4'),
  accidentals(12,['Fa♯ y Sol♭','F♯ and G♭'],'F4','F#4','Gb4','G4',
    'D4 F#4|Gb4 Db4|C4 Gb4','F4 F#4 G4|A4 G4 Gb4|D4 F#4 A4'),
  accidentals(13,['Sol♯ y La♭','G♯ and A♭'],'G4','G#4','Ab4','A4',
    'F#4 G#4|C4 Ab4|Ab4 Eb4','G4 G#4 A4|B4 A4 Ab4|F4 Ab4 C5'),
  accidentals(14,['La♯ y Si♭','A♯ and B♭'],'A4','A#4','Bb4','B4',
    'Eb4 Bb4|A#4 F#4|Bb4 Ab4','A4 A#4 B4|C5 B4 Bb4|F4 Bb4 Eb4'),
  // 15. Chromatic scale
  [
    hear(['Subidas por semitono','Rising half steps'],
      'Canta cada subida sin saltar teclas. Mantén el mismo paso entre las teclas blancas contiguas.',
      'Sing each rising line without skipping keys. Maintain the same step between adjacent white keys.',
      'C4 C#4 D4 D#4 E4 F4|F4 F#4 G4 G#4 A4 A#4 B4 C5|'+up,{bpm:110}),
    hear(['Descensos con bemoles','Descending with flats'],
      'Sigue el descenso y repite los nombres con bemoles. Comprueba la posición de cada tecla negra.',
      'Follow the descent and repeat the names with flats. Check the position of each black key.',
      'C5 B4 Bb4 A4 Ab4 G4|G4 Gb4 F4 E4 Eb4 D4 Db4 C4|'+down,{bpm:110}),
    hear(['Giros de semitono','Half-step turns'],
      'Canta hasta el punto más agudo y regresa al primer sonido siguiendo el pulso.',
      'Sing to the highest point and return to the opening pitch on the beat.',
      'D4 D#4 E4 Eb4 D4|E4 F4 F#4 F4 E4|A4 Bb4 B4 Bb4 A4'),
    write(['Dictado de cuatro alturas','Four-note dictation'],'Sigue los pequeños cambios de dirección.',
      'Follow each small change in direction.','C4 C#4 D4 C#4|G4 F#4 F4 E4|A4 Bb4 B4 C5'),
    repeat(['Fuera de la escala','Outside the scale'],
      'Identifica el sonido aislado sin recorrer la escala. Canta la altura que recuerdes.',
      'Name the isolated sound without running through the scale. Sing the pitch you recall.',dozen),
  ],
  // 16. Absolute naming
  [
    repeat(['Sin referencia','No reference'],
      'Deja el Do de referencia en silencio y di el nombre de cada sonido antes de verlo.',
      'Leave the reference C silent and name each pitch before seeing it.',dozen,{timbre:'grand'}),
    hear(['Después de un salto amplio','After a wide leap'],
      'Nombra la segunda nota directamente. Luego canta las dos para revisar el salto.',
      'Name the second pitch directly. Then sing both to check the leap.',
      'C4 Bb4|F#4 C5|B4 D4|Ab4 C4|E4 B4'),
    hear(['Pausa entre alturas','Space between pitches'],
      'Deja pasar el primer sonido. Al acabar la pausa, asocia la nueva altura con su nombre.',
      'Let the first sound fade. As the pause ends, connect the new pitch with its name.',
      'Eb4 A4|F4 C#4|D4 Ab4|B4 F#4',{gap:4}),
    repeat(['Distintos colores','Different colors'],
      'Nombra la nota aunque cambie el instrumento. Comprueba el sonido que confundas con su vecino.',
      'Name the pitch as the instrument changes. Check any note you confuse with a neighbor.',dozen,{timbre:'random'}),
    recall(['De memoria','From memory'],'Canta la nota indicada desde el silencio, sin recorrer la escala.',
      'Sing the given pitch from silence without running through the scale.','C#4 F4 G#4 E4 Bb4'),
  ],
  // 17–18. Octave and register
  [
    hear(['Octavas ascendentes','Rising octaves'],'Acompaña con la mano cada salto y canta solo la altura más cómoda.',
      'Trace each leap and sing just the pitch in your comfortable range.','C3 C4|G3 G4|D4 D5|F#4 F#5',{timbre:'grand'}),
    hear(['Octavas descendentes','Falling octaves'],'Imagina el sonido inferior antes de escucharlo. Conserva el nombre de la nota.',
      'Imagine the lower pitch before it sounds. Keep the same note name.','E5 E4|Bb4 Bb3|A4 A3|C5 C4',{gap:2,timbre:'grand'}),
    hear(['Octava y nota vecina','Octaves and neighbors'],'Canta la nota inferior. Compara el salto exacto de octava con uno un semitono más corto o más largo.',
      'Sing the lower note. Compare an exact octave with a leap a half step shorter or longer.',
      'G3 G4|G3 F#4|G3 Ab4|D4 D5|D4 Db5',{timbre:'grand'}),
    hear(['Tres registros','Three registers'],'Localiza la altura intermedia sin importar el orden de los registros.',
      'Find the middle register regardless of order.','C5 C3 C4|G3 G5 G4|F4 F5 F3',{timbre:'grand'}),
    repeat(['Un nombre, varias octavas','One name across octaves'],'Nombra la nota ignorando la octava y cántala en un registro cómodo.',
      'Name the pitch regardless of octave and sing it in a comfortable range.','C3 C5 G4 A3 G5 A4 C4',{timbre:'random'}),
  ],
  [
    hear(['El paso de Si a Do','Crossing from B to C'],'Recita el nombre y el número al pasar de Si a Do o al volver.',
      'Say both name and number as you cross from B to C or back.','B3 C4|C5 B4|B4 C5|C4 B3',{timbre:'grand'}),
    hear(['El centro del piano','The center of the piano'],'Busca el Do central en cada grupo y distingue los otros registros.',
      'Find middle C in each group and distinguish the other registers.','C3 C4 C5|C4 C3 C5|C5 C4 C3',{timbre:'grand'}),
    hear(['Sigue el registro','Follow the register'],'Señala con la mano cuándo una nota cambia de octava en el pentagrama.',
      'Signal each change of written octave with your hand.','G3 E4 D5|F4 A4 C5|E5 B4 C4|G4 D4 A3',{timbre:'grand'}),
    repeat(['Nombre y número','Name and number'],'Di el nombre, añade el número de octava y comprueba ambos en el piano.',
      'Name the pitch, add the octave number and check both on the piano.','C3 E3 G3 A3 C4 E4 G4 A4 C5 E5 G5 A5',{timbre:'grand'}),
    recall(['Precisión de registro','Register accuracy'],'Canta en la octava escrita si te resulta cómoda. Distingue los cambios de octava de los de nombre.',
      'Sing in the written octave if comfortable. Distinguish octave changes from changes of note name.','A3 C4 E4 A4'),
  ],
  // 19. Timbres
  [
    practice(['Do4 en diez instrumentos','C4 on ten instruments'],[
      'Escucha el ataque y la resonancia de cada instrumento. Canta un mismo Do4 a través de los diez timbres.',
      'Listen for the attack and resonance of each instrument. Sing the same C4 across all ten timbres.',
    ],tenInstruments.map(timbre=>({pitches:['C4'],timbre}))),
    hear(['Escala de colores','A scale of tone colors'],
      'Cada nota puede cambiar de instrumento. Sigue los semitonos de la escala con la voz y mantén el pulso.',
      'The instrument can change on each note. Sing along with the half steps and keep the pulse.',
      up+'|'+down+'|C4 C#4 D4 Eb4 D4 Db4 C4',{timbre:'random',changeTimbre:true,bpm:120}),
    repeat(['Un saxofón, doce alturas','One saxophone, twelve pitches'],
      'El saxofón alto conserva su timbre. Nombra cada altura de concierto y revisa el pentagrama.',
      'The alto saxophone keeps its tone color. Name each concert pitch and check the staff.',dozen,{timbre:'alto-sax'}),
    repeat(['Instrumento y nota al azar','Random instrument and pitch'],
      'Deja que cambie el instrumento y canta la altura que escuches. Comprueba después su nombre.',
      'Let the instrument change and sing the pitch you hear. Then check the note name.',dozen,{timbre:'random'}),
    repeat(['De instrumento a voz','From instrument to voice'],
      'Escucha hasta el final y canta la nota con «la». Si activas el micrófono, compara tu afinación con el modelo.',
      'Listen to the end and sing on “la”. If you enable the microphone, compare your tuning with the model.',
      'C4 Eb4 F#4 D4 G4',{timbre:'random'}),
  ],
  // 20. Vocal timbre
  [
    repeat(['Voz femenina','Female voice'],'Atiende a la vocal sostenida, canta el eco y recupera el nombre de la nota.',
      'Listen to the sustained vowel, sing its echo and recall the note name.','D4 F#4 A4 Bb4 F4',{timbre:'aurielle'}),
    repeat(['Voz masculina','Male voice'],'Canta la altura que oyes. La voz masculina suena una octava por debajo de la escritura.',
      'Sing the sounding pitch. The male voice sounds an octave below the notation.','C5 Eb5 G4 A4 Bb4',{timbre:'liam'}),
    practice(['De una voz a otra','From one voice to the other'],[
      'Escucha las dos voces en rondas distintas. Canta el nombre de cada sonido en tu registro habitual.',
      'Listen to the two voices in separate rounds. Sing the name of each pitch in your usual register.',
    ],['aurielle','liam'].flatMap(timbre=>notes('D4 G4 C5',{timbre}))),
    hear(['Sílaba constante','A single syllable'],
      'Elige una voz. Imita los saltos con «la» y vuelve a cantar la frase nombrando las notas.',
      'Choose a voice. Echo the leaps on “la” and repeat the phrase with note names.',
      'C4 F4 D4|C#4 E4 G#4|Bb4 G4 C5|E4 A4 Eb4'),
    recall(['Tu voz desde el silencio','Your voice from silence'],
      'Imagina primero una voz cantando la nota. Luego prodúcela en tu registro.',
      'Imagine a voice singing the note. Then produce it in your range.','C4 D4 Eb4 F#4 A4'),
  ],
  // 21. Tune by ear before checking the deviation
  [
    tuning(['Un cuarto de tono','A quarter tone'],'Canta la primera nota. Escucha si la segunda coincide o se aparta medio semitono.',
      'Sing the first pitch. Listen for a match or a shift of half a semitone.',[50,-50,0,50,-50]),
    tuning(['Un ajuste más pequeño','A smaller adjustment'],'Mantén la primera altura y sigue la desviación de la segunda con un gesto de la mano.',
      'Hold the first pitch in mind and trace the second pitch with your hand.',[25,-25,0,-25,25]),
    tuning(['Cerca del centro','Near the center'],'Repite el par despacio con la voz. Percibe diferencias de quince cents o una repetición exacta.',
      'Echo the pair slowly. Listen for a fifteen-cent change or an exact match.',[0,15,-15,0,15,-15]),
    tuning(['Después del silencio','After silence'],'Imagina la primera altura durante dos pulsos y observa si la segunda coincide, sube o baja.',
      'Imagine the first pitch for two beats. Listen for the second to match, rise or fall.',[-30,20,0,-15,10],2),
    repeat(['Estabilidad de la voz','Steady singing'],'Sostén la vocal sin forzar. Con el micrófono, acerca la altura al centro con movimientos pequeños.',
      'Sustain the vowel gently. With the microphone, settle toward the target using small adjustments.',
      'C4 D4 E4 F4 A4',{timbre:'sine'}),
  ],
  // 22–23. Internal hearing and recall
  [
    hear(['Sostén durante el silencio','Sustain through silence'],'Prolonga mentalmente el primer sonido hasta que regrese.',
      'Continue the first sound in your mind until it returns.','C4 C4|G4 G4|Eb4 Eb4|F#4 F#4',{gap:4}),
    hear(['Anticipa la tercera','Anticipate the third'],'Durante la pausa imagina una tercera mayor ascendente. Compara con la llegada.',
      'During the pause, imagine a rising major third and compare it with the arrival.',
      'C4 E4|D4 F#4|Eb4 G4|F4 A4',{gap:2}),
    hear(['Final imaginado','Imagine the ending'],'Escucha la frase. Al repetirla, imagina el regreso a la primera nota antes de que suene.',
      'Hear the phrase. On the repeat, imagine the return to the first pitch before it sounds.',
      'F4 A4 C5 F4|C4 Eb4 G4 C4|E4 F#4 B4 E4'),
    hear(['Una pasada mental','A silent replay'],'Al terminar, recorre mentalmente cada altura. Después canta la secuencia sin ayuda.',
      'At the end, replay each pitch in your mind. Then sing the sequence unaided.',
      'G4 A4 C5|Bb4 Ab4 F4|E4 D4 F#4|Eb4 C4 D4'),
    recall(['Del pensamiento al canto','From thought to song'],'Imagina la altura durante una respiración y canta una sola nota estable.',
      'Imagine the pitch for one breath and sing a single steady note.','C4 E4 G4 Db4 F4'),
  ],
  [
    recall(['Ataque directo','Direct onset'],'Entra en la altura indicada sin buscarla con un deslizamiento.',
      'Start directly on the indicated pitch without sliding into it.','C4 E4 G4'),
    recall(['Las otras notas naturales','The other natural notes'],'Visualiza la tecla blanca y canta la altura con «la».',
      'Picture the white key and sing the pitch on “la”.','D4 F4 A4 B4'),
    recall(['Teclas negras','Black keys'],'Recuerda la ubicación de la tecla en su grupo y canta la altura indicada.',
      'Picture the key within its group and sing the given pitch.','C#4 Eb4 F#4 Ab4 Bb4'),
    recall(['Una nota en otra octava','A pitch in another octave'],'Atiende al número de octava y elige un registro vocal cómodo.',
      'Notice the octave number and choose a comfortable singing range.','G3 C4 G4 C5'),
    recall(['Entonación cromática','Chromatic pitch recall'],'Canta cada altura de memoria. Con el micrófono, comprueba si mantienes la afinación.',
      'Sing each pitch from memory. With the microphone, check how steady your pitch is.',dozen),
  ],
  // 24–25. Memory
  [
    hear(['Dos sonidos','Two sounds'],'Escucha el par y devuélvelo con tu voz en el mismo orden.',
      'Listen to the pair and sing it back in order.','C4 E4|F4 D4|B4 G4|F#4 A4'),
    hear(['Una nota más','One more note'],'Conserva el primer par y añade la tercera nota al cantarlo.',
      'Hold the first pair in mind and add the third note when singing it back.',
      'A4 C5 B4|F4 E4 D4|E4 Bb4 A4|G4 D4 F#4'),
    hear(['Repeticiones en su lugar','Repeat in the right place'],'Canta cuatro ataques. Conserva el lugar exacto de las notas repetidas.',
      'Sing four attacks. Keep the repeated notes in their original positions.',
      'B4 G4 G4 C5|D4 D4 F4 E4|A4 C5 E4 E4'),
    practice(['Dos pares de memoria','Remember two pairs'],[
      'Agrupa mentalmente los cuatro sonidos de dos en dos. Une los dos pares al cantarlos.',
      'Group the four sounds into two pairs in memory. Link the pairs as you sing.',
    ],phrases[24].filter(p=>p.length===4).map(pitches=>({pitches,bpm:105}))),
    write(['Orden y memoria','Order and memory'],'Escucha los cuatro sonidos antes de escribir.',
      'Listen to all four sounds before writing.','E4 F4 G4 C4|C4 F#4 G4 Bb4|B4 A4 C5 G4'),
  ],
  [
    hear(['Una respiración','One breath'],'Conserva la nota en la memoria durante cuatro pulsos. Escúchala volver.',
      'Keep the pitch in mind for four beats. Hear it return.','F4 F4|A4 A4|Eb4 Eb4|B4 B4',{gap:4}),
    hear(['Una espera más larga','A longer pause'],'Durante ocho pulsos conserva la primera altura. Cántala al final de la pausa y compara.',
      'Hold the opening sound in memory for eight beats. Sing it at the end of the pause and compare.',
      'D4 D4|F#4 F#4|Bb4 Bb4',{gap:8}),
    hear(['Sonido intermedio','An intervening sound'],'Guarda la primera nota mientras escuchas la segunda. Revisa si la tercera recupera la primera.',
      'Retain the first pitch while the second plays. Check whether the third returns to the first.',
      'C4 G4 C4|F4 B4 F#4|E4 A4 E4|D4 Eb4 Db4',{gap:2}),
    hear(['Recuerdo entre saltos','Memory through leaps'],'Retén el primer sonido a través de tres saltos. Cántalo al terminar y comprueba la primera nota.',
      'Retain the opening pitch across three leaps. Sing it at the end and check the first note.',
      'A4 E4 C5 F4|G4 B3 F#4 C4|Eb4 G4 D4 Bb4',{timbre:'random'}),
    recall(['Recuperación diferida','Delayed recall'],'Imagina la altura, deja pasar dos respiraciones y recupérala cantando.',
      'Imagine the pitch, wait two breaths and sing it from memory.','F4 A4 Eb4 B4'),
  ],
  // 26. The writing board captures pitches, one sound per full bar.
  [
    write(['Dos teclas contiguas','Adjacent keys'],'Canta cada semitono antes de marcar las dos notas.',
      'Sing the half step before entering the pair.','C4 C#4|E4 F4|B4 C5|G4 Gb4'),
    write(['Tres pasos cromáticos','Three chromatic notes'],'Sigue el sentido del movimiento en cada grupo.',
      'Follow the direction of travel in each group.','C#4 D4 D#4|Gb4 F4 E4|C5 B4 Bb4|G4 G#4 A4'),
    write(['Giro alrededor de una nota','Turning around a pitch'],'Escucha qué nota vuelve al final de cada giro.',
      'Listen for the pitch that returns at the end of each turn.','F4 F#4 F4|A4 Ab4 A4|Eb4 D4 Eb4'),
    write(['Contraste de pasos y saltos','Steps and leaps'],'Localiza el salto antes de escribir la frase.',
      'Locate the leap before writing the phrase.','C4 Eb4 D4 F#4|F4 Gb4 G4 D4|G4 G#4 A4 F4|Bb4 G4 F#4 G4'),
    write(['Frase cromática completa','A full chromatic phrase'],'Memoriza dos grupos de tres sonidos y une ambos grupos.',
      'Remember two groups of three pitches and join them.','C4 C#4 D4 F4 E4 Eb4|C5 B4 Bb4 F4 F#4 G4|A4 Ab4 G4 E4 F4 F#4'),
  ],
  // 27–29. Listen to the vertical sonority, sing one part at a time.
  [
    hear(['Canta la nota grave','Sing the lower pitch'],'Deja sonar las dos voces juntas. Canta solo la inferior y compruébala en el pentagrama.',
      'Hear both voices together. Sing only the lower one and check it on the staff.',
      'C4 G4|D4 A4|E4 B4|G3 D4',{chord:true}),
    hear(['Sigue la voz superior','Follow the top voice'],'Localiza el sonido más agudo de cada tercera. Cántalo con «la».',
      'Find the higher note of each third and sing it on “la”.','C4 E4|D4 F4|F4 A4|A3 C4',{chord:true}),
    hear(['Dos voces próximas','Two close voices'],'Separa las dos alturas cercanas. Imita cada una por turno, de grave a agudo.',
      'Separate the two nearby pitches. Echo them one at a time from low to high.',
      'D4 E4|E4 F4|A4 Bb4|F#4 G#4',{chord:true,timbre:'organ'}),
    hear(['Una voz fija','One steady voice'],'Conserva el Do grave como apoyo. Canta la nota que cambia encima.',
      'Keep the lower C in mind. Sing the changing note above it.',
      'C4 Eb4|C4 F4|C4 G4|C4 A4',{chord:true}),
    practice(['Dos nombres a la vez','Name both pitches'],[
      'Escucha el par armónico. Canta primero la nota inferior y luego la superior. Comprueba las dos.',
      'Hear the harmonic pair. Sing the lower pitch and then the higher. Check both.',
    ],shapes(27,{timbre:'random'})),
  ],
  [
    hear(['Bajo de la tríada','Triad bass'],'Escucha el acorde completo. Sostén el sonido más grave con la voz.',
      'Hear the whole chord. Sustain the lowest pitch with your voice.',
      'C4 E4 G4|F3 A3 C4|G3 B3 D4|D4 F4 A4',{chord:true}),
    hear(['La nota más aguda','The top note'],'Busca el límite superior del acorde y canta esa nota.',
      'Find the top of the chord and sing that note.',
      'A3 C4 E4|D4 F#4 A4|E4 G4 B4|C4 Eb4 G4',{chord:true}),
    hear(['La tercera interior','The inner third'],'El Do y el Sol se mantienen. Aísla y canta la nota intermedia.',
      'C and G stay in place. Isolate and sing the middle pitch.',
      'C4 E4 G4|C4 Eb4 G4|C4 E4 G4|C4 Eb4 G4',{chord:true,timbre:'random'}),
    hear(['Tríada en inversiones','Triad inversions'],'Localiza el Do de cada acorde. Canta las tres notas comenzando por el bajo.',
      'Find C in each chord. Sing all three notes starting with the bass.',
      'C4 E4 G4|E4 G4 C5|G3 C4 E4',{chord:true}),
    practice(['Descompón la tríada','Unpack the triad'],[
      'Canta la tríada como un arpegio. Al descubrir el acorde, repite las tres notas desde arriba.',
      'Sing the triad as an arpeggio. Reveal the chord and sing the three notes from the top down.',
    ],shapes(28,{timbre:'random'})),
  ],
  [
    hear(['El bajo de la séptima','Bass of a seventh chord'],'Busca el sonido inferior en cada posición de Sol séptima. Cántalo antes de comprobar.',
      'Find the bottom pitch in each position of G7. Sing it before checking.',
      'G3 B3 D4 F4|B3 D4 F4 G4|D4 F4 G4 B4|F3 G3 B3 D4',{chord:true}),
    hear(['Escucha los extremos','Hear the outer voices'],'Aísla las voces extremas y canta el salto desde la inferior hasta la superior.',
      'Isolate the outer parts and sing the leap from the lower to the higher.',
      'C4 E4 G4 B4|D4 F4 A4 C5|A3 C4 E4 G4',{chord:true}),
    hear(['Las voces interiores','Inner voices'],'Escucha las dos voces centrales de cada acorde. Cántalas una tras otra.',
      'Find the two inner parts of each chord. Sing them one after the other.',
      'G3 B3 D4 F4|A3 C4 E4 G4|C4 Eb4 G4 Bb4',{chord:true,timbre:'organ'}),
    hear(['Una séptima que cambia','A changing seventh'],'Sigue la nota superior mientras se mantienen Do, Mi y Sol.',
      'Follow the top pitch while C, E and G remain in place.',
      'C4 E4 G4 B4|C4 E4 G4 Bb4|C4 E4 G4 B4|C4 E4 G4 Bb4',{chord:true,timbre:'random'}),
    practice(['Cuatro alturas','Four pitches'],[
      'Reparte el acorde en dos pares. Canta primero las dos notas graves y después las dos agudas. Comprueba el orden.',
      'Split the chord into two pairs. Sing the lower pair first and then the upper pair. Check their order.',
    ],shapes(29,{timbre:'random'})),
  ],
  // 30. Transposed motifs from Ode to Joy, then new phrases
  [
    hear(['El comienzo del Himno a la alegría','Opening of Ode to Joy'],
      'Canta el comienzo de la melodía de Beethoven en cada tonalidad. Recupera el primer sonido al terminar.',
      'Sing the opening of Beethoven’s melody in each key. Recall the first pitch at the end.',
      'E4 E4 F4 G4|G4 G4 Ab4 Bb4|F#4 F#4 G4 A4',{bpm:120}),
    hear(['Una respuesta descendente','A descending answer'],
      'Escucha la repetición inicial y continúa la línea descendente con la voz. Nombra la última nota.',
      'Hear the opening repetition and follow the descending line with your voice. Name the final pitch.',
      'G4 G4 F4 E4 D4|Bb4 Bb4 Ab4 G4 F4|A4 A4 G4 F#4 E4',{bpm:120}),
    write(['El motivo por escrito','Write the motif'],'Localiza la nota que se repite en la melodía.',
      'Locate the repeated pitch in the melody.','E4 E4 F4 G4|Bb4 Bb4 Ab4 G4|F#4 F#4 G4 A4'),
    practice(['Dos grupos de tres','Two groups of three'],[
      'Escucha los seis sonidos del motivo. Imita los tres primeros, luego los tres últimos y finalmente la frase entera.',
      'Listen to the six-note motif. Echo the first three sounds, the last three and finally the whole phrase.',
    ],phrases[30].slice(0,4).map(pitches=>({pitches,bpm:125}))),
    practice(['La melodía cambia de color','The tune changes color'],[
      'Sigue la frase a pesar del cambio de instrumento. Canta el inicio y el final, luego todos los sonidos.',
      'Follow the phrase through changes of instrument. Sing the opening and ending, then all the pitches.',
    ],phrases[30].slice(4).map(pitches=>({pitches,bpm:135,timbre:'random',changeTimbre:true}))),
  ],
  // 31. Mixed review
  [
    repeat(['Doce alturas de concierto','Twelve concert pitches'],'Identifica cada altura con independencia del timbre y comprueba las alteraciones.',
      'Name each pitch regardless of timbre and check any accidentals.',dozen,{timbre:'random'}),
    repeat(['Saltos de registro','Register changes'],'Nombra primero la nota y después su octava. Verifica las dos partes de tu respuesta.',
      'Name the pitch first and then the octave. Check both parts of your answer.',
      'C3 F#4 G5 A3 Eb5 Db4 E3 Bb4 D5 G#3 B4 F5',{timbre:'grand'}),
    practice(['Intensidad y velocidad','Dynamics and speed'],[
      'Escucha cada grupo de tres sonidos. Conserva la precisión cuando cambien el volumen y la velocidad entre modelos.',
      'Hear each three-note group. Stay precise as the volume and speed change between patterns.',
    ],series('G4 Eb4 A4|B4 D4 C#4|Ab4 F4 E4|Bb4 C4 F#4')
      .map((cue,i)=>({...cue,bpm:[90,120,135,105][i],gain:[.15,.2,.12,.18][i],timbre:'random'}))),
    practice(['De dos a cuatro voces','Two to four voices'],[
      'Escucha todas las notas simultáneas y cántalas por separado desde el bajo. Comprueba cuántas distinguiste.',
      'Hear the simultaneous pitches and sing them separately from the bass up. Check how many you distinguished.',
    ],[27,28,29].flatMap(n=>shapes(n,{timbre:'random'}).slice(-2))),
    recall(['Último repaso vocal','Final vocal review'],
      'Recupera cada nota desde el silencio. Con el micrófono, escucha primero tu propia voz antes de corregir.',
      'Recall each pitch from silence. If using the microphone, listen to your own voice before making adjustments.',
      'C4 F#4 Eb4 G4 Db4 A4'),
  ],
]
