// Original LMM lessons. Each pair contains Spanish followed by English.
// Hearing: NIDCD, How Do We Hear? Fixed do: Juilliard, Ear Training.
// Pitch naming, register and timbre: Wong et al., doi 10.3758/s13423-024-02620-2.
type Pair = [es: string, en: string]
type EarPage = {title: Pair, text: Pair, tip: Pair, pitches: string[]}
type EarLesson = {title: Pair, pages: [EarPage, EarPage]}

function page(pitches: string, title: Pair, text: Pair, tip: Pair): EarPage {
  return {title, text, tip, pitches: pitches.split(' ')}
}

export const earText: EarLesson[] = [
  // Perception and baseline
  {
    title: ['Cómo funciona el oído', 'How hearing works'],
    pages: [
      page('C4 G4 C5', ['Del sonido al cerebro', 'From sound to the brain'], [
        'Bienvenido a Entrena tu oído. Al tocar una tecla, las ondas sonoras viajan por el aire y hacen vibrar el tímpano. Tres huesecillos transmiten esa vibración a la cóclea, donde las células ciliadas la convierten en señales que llegan al cerebro por el nervio auditivo.',
        'Welcome to Train Your Ear. When you play a key, sound waves travel through the air and make your eardrum vibrate. Three tiny bones pass the vibrations to the cochlea. Hair cells there turn them into signals that travel along the auditory nerve to the brain.',
      ], [
        'Explora las partes del oído. Después toca los dos Do y escucha cómo cambia la altura.',
        'Explore the parts of the ear. Then play both Cs and listen for the change in pitch.',
      ]),
      page('A4 Bb4 B4 C5', ['Altura, frecuencia y timbre', 'Pitch, frequency and tone color'], [
        'La frecuencia se mide en hercios, o vibraciones por segundo. En nuestro piano, La4 tiene una frecuencia de 440 Hz. Cada paso de este ejemplo sube un semitono. El timbre es la cualidad que permite reconocer qué instrumento toca, incluso cuando mantiene la misma altura.',
        'Frequency is measured in hertz, or vibrations per second. On our piano, A4 has a frequency of 440 Hz. Each step in this example rises one semitone. Tone color, or timbre, helps you recognize which instrument is playing even at the same pitch.',
      ], [
        'Escucha la subida. Vuelve a tocar solo La4 con el piano y luego con otro instrumento.',
        'Listen to the rising line. Play just A4 on the piano and then on another instrument.',
      ]),
    ],
  },
  {
    title: ['Oído absoluto y oído relativo', 'Absolute and relative pitch'],
    pages: [
      page('C4 E4 D4 F#4', ['Una distancia que se conserva', 'The same distance in two places'], [
        'Con el oído relativo reconoces la relación entre dos sonidos. De Do a Mi hay una tercera mayor. El salto de Re a Fa♯ tiene la misma distancia, aunque empiezas y terminas en notas distintas. Esta habilidad ayuda a cantar una melodía en otra tonalidad.',
        'Relative pitch lets you recognize the relationship between sounds. C to E is a major third. D to F♯ spans the same distance even though both notes have changed. This skill helps you sing a melody in another key.',
      ], [
        'Escucha los dos pares por separado. Canta el segundo salto con «la» a partir del Re.',
        'Play the two pairs separately. Start on D and sing the second leap on “la”.',
      ]),
      page('E4 Ab4 C5 E4', ['Una nota sin pista previa', 'A note without a cue'], [
        'El oído absoluto permite nombrar una altura sin escuchar antes una nota de referencia. Usaremos Do fijo, de modo que Do siempre corresponde a C. La memoria tonal se puede ejercitar y el progreso varía entre personas. Recordar un sonido tras oírlo es un primer paso.',
        'Absolute pitch lets you name a pitch without first hearing a reference note. We use fixed do, so Do always means C. You can practice pitch memory, and progress varies among listeners. Recalling a sound after hearing it is a first step.',
      ], [
        'Toca Mi, guarda silencio e imagínalo. Cántalo antes de volver a tocarlo para comprobarlo.',
        'Play E, pause and imagine its sound. Sing it before playing it again to check.',
      ]),
    ],
  },
  {
    title: ['Diagnóstico auditivo', 'Listening baseline'],
    pages: [
      page('C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5', ['Doce sonidos en una octava', 'Twelve pitches in an octave'], [
        'Del Do central al Do siguiente hay doce pasos de semitono. Pasas por siete teclas blancas y cinco negras antes de repetir el Do. En el pentagrama, el sostenido eleva la nota un semitono. Las doce alturas forman el material de tu diagnóstico.',
        'From middle C to the next C there are twelve semitone steps. You play seven white keys and five black keys before C returns. On the staff, a sharp raises a note by one semitone. These twelve pitches form your starting assessment.',
      ], [
        'Sigue la escala en el piano. Observa dónde pasas directamente de una tecla blanca a otra.',
        'Follow the scale on the piano. Notice where you move directly from one white key to the next.',
      ]),
      page('Gb4 B4 D4 Ab4 E4 Bb4 C4 F4 Db4 A4 Eb4 G4', ['Tu punto de partida', 'Your starting point'], [
        'En el piano, Fa♯ y Sol♭ comparten una tecla. Cada sonido se cuenta una vez aunque tenga dos nombres. Para conocer tu punto de partida, intenta nombrar las notas sueltas sin buscar el Do de referencia. Las confusiones te indicarán qué sonidos conviene repasar.',
        'On the piano, F♯ and G♭ share a key. Each sound counts once even when it has two names. To establish your baseline, try naming isolated notes without using the reference C. The notes you mix up will help you choose what to practice.',
      ], [
        'Prueba esta mezcla con el piano cerrado. En el quiz, escucha cada nota antes de elegir.',
        'Try this mixed order with the keyboard folded away. In the quiz, listen before choosing each note.',
      ]),
    ],
  },
  // Natural notes
  {
    title: ['Memoria del Do', 'Remembering C'],
    pages: [
      page('C4 C4 C4', ['Conserva el Do central', 'Hold middle C in memory'], [
        'Escucha el Do hasta que el sonido desaparezca. Conserva su altura en la imaginación mientras respiras. Al volver a cantar, busca entrar directamente en esa altura sin deslizar la voz desde otra nota.',
        'Listen to middle C until it fades. Keep its pitch in your mind as you breathe. When you sing, aim to start directly on that pitch without sliding up or down to it.',
      ], [
        'Toca el primer Do, canta su eco con «la» y usa el segundo para comparar.',
        'Play the first C, echo it on “la” and check against the second C.',
      ]),
      page('C4 D4 C4 C#4 C4 B3 C4', ['El regreso al Do', 'Returning to C'], [
        'El Re está un tono por encima del Do central. El Do♯ queda a medio camino entre ambos. El Si inmediatamente inferior está a un semitono de Do. Escuchar el Do entre sus vecinos ayuda a distinguirlo incluso cuando el sonido anterior cambia.',
        'D lies a whole step above middle C, with C♯ halfway between them. The B just below C is a half step away. Hearing C among its neighbors helps you pick it out even when the preceding sound changes.',
      ], [
        'Toca el Re y luego el Si. Imagina el Do entre ambos y compruébalo con la última nota.',
        'Play D and then B. Imagine C between them and check against the last note.',
      ]),
    ],
  },
  {
    title: ['Do y Sol', 'C and G'],
    pages: [
      page('C4 G4 G4 C4', ['Dos alturas y una quinta', 'Two pitches a fifth apart'], [
        'Del Do central al Sol de la segunda línea hay una quinta justa. Escucha el salto en ambos sentidos y también el Sol repetido. Cuando suene una sola nota, intenta recordar su nombre sin cantar el salto completo.',
        'Middle C and the G on the second line are a perfect fifth apart. Listen for the leap in both directions and for the repeated G. When you hear a single sound, try to recall its name without singing the entire interval.',
      ], [
        'Alterna las notas externas con las dos centrales. Canta primero Sol y luego Do.',
        'Alternate the outer notes with the middle pair. Sing G first, then C.',
      ]),
      page('G4 C5 C4 G4 C5', ['Un Do más agudo que Sol', 'A C higher than G'], [
        'En un primer ejemplo es fácil asociar el sonido grave con Do y el agudo con Sol. Aquí el Sol queda entre dos Do. Conserva el nombre de cada nota aunque cambie su posición entre las demás.',
        'At first it is easy to associate the lower sound with C and the higher one with G. Here G sits between two Cs. Keep each note’s name in mind even when its position among the others changes.',
      ], [
        'Escucha Sol junto a cada Do. Repite con otro timbre y busca el mismo Sol.',
        'Listen to G next to each C. Change the tone color and listen for the same G.',
      ]),
    ],
  },
  {
    title: ['Do, Mi y Sol', 'C, E and G'],
    pages: [
      page('C4 E4 G4 E4 C4', ['El Mi entre Do y Sol', 'E between C and G'], [
        'Do, Mi y Sol forman la tríada de Do mayor. Aquí suenan uno tras otro, como un arpegio. De Do a Mi hay cuatro semitonos y de Mi a Sol hay tres. El Mi divide la quinta en dos terceras diferentes.',
        'C, E and G form a C major triad. Here they sound one after another as an arpeggio. C to E spans four semitones and E to G spans three. E divides the fifth into two different thirds.',
      ], [
        'Escucha los extremos. Canta el Mi que falta y toca la segunda nota para comprobarlo.',
        'Play the outer pitches. Sing the missing E and check against the second note.',
      ]),
      page('E4 G4 C5 G4 C4 E4', ['Reconocer fuera del arpegio', 'Beyond the arpeggio'], [
        'Una sucesión conocida te invita a anticipar el sonido siguiente. Empezar por Mi y cambiar de octava interrumpe esa expectativa. Escucha cómo se conserva el nombre Do en el registro alto y en el bajo.',
        'A familiar pattern invites you to predict the next sound. Starting on E and changing octaves breaks that expectation. Listen for C in both the higher and lower registers.',
      ], [
        'Toca las notas en otro orden. Después canta Mi de memoria y contrástalo con el inicio.',
        'Play the notes in a different order. Sing E from memory and compare it with the opening.',
      ]),
    ],
  },
  {
    title: ['Incorporación de Re y Fa', 'Adding D and F'],
    pages: [
      page('C4 D4 E4 D4 C4', ['El Re y sus dos vecinos', 'D and its neighbors'], [
        'El Re está a un tono de Do y a un tono de Mi. En el pentagrama lo encuentras justo debajo de la primera línea. Puedes llegar a Re desde arriba o desde abajo sin cambiar su altura.',
        'D is a whole step from C and a whole step from E. On the treble staff it sits just below the bottom line. You can approach D from above or below and arrive at exactly the same pitch.',
      ], [
        'Escucha Do y Mi por separado. Canta Re y comprueba la tecla intermedia.',
        'Play C and E separately. Sing D and check the key between them.',
      ]),
      page('E4 F4 G4 D4 F4 C4', ['El Fa y el primer semitono natural', 'F and the first natural half step'], [
        'En el primer espacio se escribe Fa4. Mi y Fa ocupan teclas blancas contiguas sin tecla negra entre ellas. Desde Fa hasta Sol el paso es mayor, de un tono. Ahora puedes mezclar cinco nombres.',
        'F4 sits in the first space. E and F occupy adjacent white keys with no black key between them. F to G is a larger step, a whole tone. You can now practice five note names together.',
      ], [
        'Compara Mi–Fa con Fa–Sol. Vuelve a Fa después de escuchar Re.',
        'Compare E–F with F–G. Return to F after hearing D.',
      ]),
    ],
  },
  {
    title: ['Incorporación de La y Si', 'Adding A and B'],
    pages: [
      page('G4 A4 F4 A4 D4 A4', ['El La en distintos saltos', 'A after different leaps'], [
        'El La del segundo espacio aparece tres veces. Llega después de Sol, de Fa y de Re. Cada salto tiene un tamaño diferente, pero en los tres casos terminas en la misma altura.',
        'The A in the second space appears three times. You hear it after G, F and D. Each leap has a different size, yet all three land on the same pitch.',
      ], [
        'Canta cada llegada a La. Después escucha el segundo espacio con otra voz.',
        'Sing each arrival on A. Then hear the note in the second space in a different voice.',
      ]),
      page('A4 B4 C5 B4 E4 F4 D4 G4', ['Del Si al Do siguiente', 'From B to the next C'], [
        'El Si4 se escribe en la tercera línea. De Si a Do hay un semitono, como de Mi a Fa. En el piano ambos pares se tocan sobre teclas blancas contiguas. Al llegar a Do cambia el número de octava.',
        'B4 is written on the third line. B to C is a half step, just like E to F. On the piano, both pairs lie on adjacent white keys. The octave number changes when you reach C.',
      ], [
        'Escucha los dos semitonos. Separa el Si del Do y cántalo antes de volver a tocarlo.',
        'Listen to both half steps. Sing B on its own before playing it again.',
      ]),
    ],
  },
  {
    title: ['Las siete notas naturales', 'The seven natural notes'],
    pages: [
      page('F4 B4 D4 A4 E4 C4 G4', ['Siete notas en otro orden', 'Seven notes in a new order'], [
        'Ya conoces las siete notas naturales. Al mezclar pasos y saltos desaparece el orden habitual de la escala. Trata de asociar cada sonido con su nombre antes de usar la tecla como ayuda.',
        'You know all seven natural notes. A mix of steps and leaps removes the familiar order of the scale. Try to connect each sound with its name before using a piano key for help.',
      ], [
        'Escucha sin mirar la partitura. Al repetir, sigue las teclas y repasa las dudas.',
        'Listen with your eyes off the score. On the next pass, follow the keys and revisit uncertain notes.',
      ]),
      page('A4 D5 F4 B4 G4 C5 E4 A4', ['Recordar después de otros sonidos', 'Remembering through other sounds'], [
        'La primera altura vuelve al final. Por el camino, otras notas pueden desplazarla de tu memoria. Guárdala cantándola mentalmente y vuelve a buscarla cuando termine la frase.',
        'The opening pitch returns at the end. Along the way, other sounds may displace it from memory. Hold it by singing it silently and recall it when the phrase ends.',
      ], [
        'Toca La, Re y Fa. Haz una pausa, canta el primer sonido y comprueba el último La.',
        'Play A, D and F. Pause, sing the first sound and check it against the final A.',
      ]),
    ],
  },
  // Chromatic recognition
  {
    title: ['Do♯ y Re♭', 'C♯ and D♭'],
    pages: [
      page('C4 C#4 D4 Db4 C4', ['Una tecla, dos nombres', 'One key, two names'], [
        'Sube un semitono desde Do y obtienes Do♯. Baja un semitono desde Re y llegas a Re♭. En el piano de afinación temperada ambos nombres señalan la misma tecla negra. Esta relación se llama enarmonía.',
        'Go up a half step from C to reach C♯. Go down a half step from D to reach D♭. On an equal-tempered piano both names point to the same black key. These are enharmonic spellings.',
      ], [
        'Alterna Do♯ y Re♭. Observa que el pentagrama cambia de posición y la tecla sigue siendo la misma.',
        'Alternate C♯ and D♭. Watch the position change on the staff while the piano key stays the same.',
      ]),
      page('C#4 G4 D4 C#4 E4 Db4', ['Separar el sonido del gesto', 'Hearing the pitch on its own'], [
        'Después de una escala es fácil recordar Do♯ como el paso que sigue a Do. Aquí aparece al principio y después de otros sonidos. La escritura depende del contexto musical. Al oír una altura aislada bastará con reconocer la tecla que le corresponde.',
        'After a scale you might remember C♯ as the step after C. Here it comes first and also follows other sounds. Musical context determines the spelling. For an isolated pitch, recognizing the corresponding key is enough.',
      ], [
        'Canta la primera nota con «la». Escucha Sol y Re, recupera la primera nota y comprueba el Re♭ final.',
        'Sing the first pitch on “la”. Listen to G and D, recall the opening pitch and check it against the final D♭.',
      ]),
    ],
  },
  {
    title: ['Re♯ y Mi♭', 'D♯ and E♭'],
    pages: [
      page('D4 D#4 E4 Eb4 D4', ['Entre Re y Mi', 'Between D and E'], [
        'La segunda tecla negra del grupo de dos se llama Re♯ o Mi♭. Cada nombre conserva la posición de su nota natural en el pentagrama. El signo que aparece a la izquierda cambia la altura que debes cantar.',
        'The second black key in a group of two is D♯ or E♭. Each spelling keeps the staff position of its natural note. The sign on the left changes the pitch you sing.',
      ], [
        'Toca Re–Re♯ y luego Mi–Mi♭. Canta el sonido al que llegan ambos pares.',
        'Play D–D♯ and then E–E♭. Sing the pitch both pairs land on.',
      ]),
      page('C4 E4 G4 C4 Eb4 G4', ['Una tercera que cambia de color', 'A third that changes color'], [
        'Los dos arpegios comparten Do y Sol. En el primero, Mi forma una tercera mayor con Do. En el segundo, Mi♭ forma una tercera menor. Mover una sola nota un semitono cambia la sonoridad del conjunto.',
        'Both arpeggios share C and G. In the first, E makes a major third above C. In the second, E♭ makes a minor third. Moving one pitch by a half step changes the sound of the whole group.',
      ], [
        'Toca las notas centrales de los dos arpegios. Luego escucha ambos completos y canta Mi♭.',
        'Play the middle note of each arpeggio. Then hear both complete patterns and sing E♭.',
      ]),
    ],
  },
  {
    title: ['Fa♯ y Sol♭', 'F♯ and G♭'],
    pages: [
      page('F4 F#4 G4 Gb4 F4', ['El grupo de tres teclas negras', 'The group of three black keys'], [
        'Fa♯ es la primera tecla negra del grupo de tres. En clave de Sol, Fa♯4 ocupa el primer espacio y Sol♭4 la segunda línea. Ambos producen aquí el mismo sonido, un semitono por debajo de Sol.',
        'F♯ is the first black key in a group of three. In treble clef, F♯4 sits in the first space and G♭4 on the second line. Here both sound one semitone below G.',
      ], [
        'Compara los dos nombres en el piano. Cierra el teclado e imagina la altura antes de repetirla.',
        'Compare the spellings on the piano. Fold the keyboard away and imagine the pitch before replaying it.',
      ]),
      page('F#4 G4 D4 F#4 C4 Gb4', ['Fa♯ después de un salto', 'F♯ after a leap'], [
        'En Sol mayor, Fa♯ suele subir a Sol. Esa tendencia puede hacer que lo recuerdes solo como parte de una melodía. En el ejemplo también aparece después de Re y, escrito como Sol♭, después de Do.',
        'In G major, F♯ often rises to G. You may start remembering it only as part of that melodic move. Here it also follows D and, spelled G♭, follows C.',
      ], [
        'Toca el primer Fa♯ sin pasar a Sol. Cántalo de memoria y compáralo con la última nota.',
        'Play the first F♯ without moving on to G. Sing it from memory and compare it with the last note.',
      ]),
    ],
  },
  {
    title: ['Sol♯ y La♭', 'G♯ and A♭'],
    pages: [
      page('G4 G#4 A4 Ab4 G4', ['La tecla negra central', 'The middle black key'], [
        'Entre Sol y La está la tecla central del grupo de tres teclas negras. El sostenido eleva Sol y el bemol baja La. Escucha la pequeña distancia que separa esta altura de cada vecina.',
        'Between G and A lies the middle key in a group of three black keys. A sharp raises G and a flat lowers A. Listen for the small distance from this pitch to either neighbor.',
      ], [
        'Toca primero las tres notas ascendentes y luego las tres descendentes. Canta la del medio.',
        'Play the three ascending notes and then the three descending notes. Sing the middle pitch.',
      ]),
      page('F#4 G#4 F#4 A4 Ab4 E4', ['Dos teclas negras vecinas', 'Two neighboring black keys'], [
        'Fa♯ y Sol♯ son teclas negras consecutivas, pero entre ellas está Sol natural. Sus alturas distan un tono entero. Desde La hasta La♭ solo hay medio tono. Usa ambos recorridos para afinar tu recuerdo de Sol♯.',
        'F♯ and G♯ are consecutive black keys, yet G natural lies between them. They sound a whole step apart. A to A♭ is just a half step. Use both paths to refine your memory of G♯.',
      ], [
        'Compara los dos primeros sonidos con La–La♭. Escucha de nuevo Sol♯ con otro instrumento.',
        'Compare the opening pair with A–A♭. Play G♯ again on a different instrument.',
      ]),
    ],
  },
  {
    title: ['La♯ y Si♭', 'A♯ and B♭'],
    pages: [
      page('A4 A#4 B4 Bb4 A4', ['La última tecla negra', 'The last black key'], [
        'Al subir desde La, la siguiente tecla es La♯. Si bajas desde Si, encuentras esa misma tecla como Si♭. Con ella completas las cinco teclas negras de la octava. Entre Si y Do vuelve a haber un semitono natural.',
        'Moving up from A, the next key is A♯. Coming down from B, you find the same key as B♭. This completes the five black keys in the octave. B to C is another natural half step.',
      ], [
        'Escucha La, La♯ y Si. Canta Si♭ desde el silencio y compáralo con La♯.',
        'Listen to A, A♯ and B. Sing B♭ from silence and compare it with A♯.',
      ]),
      page('Bb4 Gb4 Db4 Ab4 Eb4 Bb4', ['Las cinco teclas negras', 'All five black keys'], [
        'El primer Si♭ reaparece al final tras cuatro sonidos diferentes. Las cinco alturas ya pueden aparecer con cualquiera de sus dos nombres habituales. Cuando cambie la escritura, recuerda la posición de cada tecla en su grupo de dos o de tres.',
        'The opening B♭ returns after four different sounds. Each of these five pitches can appear under either of its two familiar names. When the spelling changes, remember where the key lies in its group of two or three.',
      ], [
        'Toca el primer Si♭. Recorre las cuatro notas interiores y canta el regreso antes de escucharlo.',
        'Play the first B♭. Go through the four inner notes and sing the return before listening to it.',
      ]),
    ],
  },
  {
    title: ['Escala cromática completa', 'The full chromatic scale'],
    pages: [
      page('C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5', ['Ascenso por semitonos', 'Rising by half steps'], [
        'La escala cromática recorre todas las alturas de la octava por semitonos. Este ascenso emplea sostenidos en las teclas negras. El último Do repite el nombre del primero una octava más arriba. Por eso ves trece notas para doce sonidos distintos dentro de la octava.',
        'The chromatic scale moves through every pitch in the octave by half steps. This ascent uses sharps for the black keys. The final C repeats the opening name an octave higher. That is why you see thirteen notes for twelve pitch classes.',
      ], [
        'Sigue cada tecla y canta despacio con «la». Conserva el mismo paso de Mi a Fa y de Si a Do.',
        'Follow each key and sing slowly on “la”. Keep the same size step from E to F and from B to C.',
      ]),
      page('C5 B4 Bb4 A4 Ab4 G4 Gb4 F4 E4 Eb4 D4 Db4 C4', ['Descenso con bemoles', 'Descending with flats'], [
        'Ahora bajas por las mismas teclas en sentido inverso. En esta escritura las notas alteradas llevan bemoles. Al pasar de Sol♭ a Fa y de Re♭ a Do, la distancia sigue siendo de un semitono.',
        'Now you move down through the same keys in reverse. This spelling uses flats for the altered notes. G♭ to F and D♭ to C are still one semitone each.',
      ], [
        'Escucha el descenso. Luego toca tres notas fuera de orden para reconocerlas sin seguir la escala.',
        'Listen to the descent. Then play three pitches out of order to hear them outside the scale.',
      ]),
    ],
  },
  {
    title: ['Independencia tonal', 'Naming pitches without a reference'],
    pages: [
      page('Eb4 A4 C#4 G4 F4 B4', ['Escuchar desde el silencio', 'Listening from silence'], [
        'Una nota suelta puede reconocerse sin establecer una tonalidad. Si buscas primero Do y cuentas semitonos, estás usando el oído relativo. Para practicar el reconocimiento directo, deja pasar el sonido anterior y atiende a la nueva altura.',
        'You can identify an isolated pitch without establishing a key. Finding C first and counting semitones uses relative pitch. To practice direct recognition, let the previous sound fade and focus on the new pitch.',
      ], [
        'Escucha con pausas entre las notas. En el quiz deja el Do de referencia sin tocar.',
        'Leave pauses between notes. Keep the reference C silent during the quiz.',
      ]),
      page('F#4 C4 G#4 D4 Bb4 E4', ['Evitar la respuesta por descarte', 'Recognizing a pitch directly'], [
        'Con solo dos notas puedes elegir por comparación entre grave y agudo. Al mezclar las doce alturas, esa pista deja muchas posibilidades abiertas. Conviene recordar qué notas confundes y escucharlas también por separado.',
        'With only two notes you might choose by comparing high and low. With all twelve pitches in play, that clue leaves many possibilities. Notice which notes you tend to mix up and listen to each one separately.',
      ], [
        'Alterna los dos grupos de esta clase. Vuelve a una nota difícil con un timbre distinto.',
        'Alternate between the two groups in this lesson. Revisit a challenging note with a different tone color.',
      ]),
    ],
  },
  // Register, timbre and tuning
  {
    title: ['Reconocimiento de octavas', 'Recognizing octaves'],
    pages: [
      page('C3 C4 C5 C6', ['Un mismo nombre en cuatro registros', 'One name in four registers'], [
        'Al subir una octava, la frecuencia se duplica. En el piano, Do4 vibra a unos 262 Hz y Do5 a unos 523 Hz. El oído puede reconocer el parentesco entre estos sonidos aunque uno sea mucho más agudo.',
        'Frequency doubles with every rising octave. On the piano, C4 sounds at about 262 Hz and C5 at about 523 Hz. Your ear can hear the connection between these notes even though one is much higher.',
      ], [
        'Con el piano, escucha los cuatro Do. Canta solo el que te quede cómodo.',
        'Use the piano to hear all four Cs. Sing just the one that feels comfortable.',
      ]),
      page('G3 E5 G4 E4 G5', ['El nombre a través de los saltos', 'Note names across leaps'], [
        'Un Sol puede quedar por encima o por debajo de un Mi según la octava elegida. Para reconocer el nombre, agrupa mentalmente los Sol y después los Mi. En otra escucha, fíjate en cuál de cada grupo es más agudo.',
        'G can sound above or below E depending on the octave. To recognize the name, group the Gs in your mind and then the Es. On another pass, listen for the highest note in each group.',
      ], [
        'Toca los tres Sol del grave al agudo. Intercala los Mi y vuelve a escuchar.',
        'Play the three Gs from low to high. Add the Es between them and listen again.',
      ]),
    ],
  },
  {
    title: ['Identificación del registro', 'Identifying the register'],
    pages: [
      page('C3 C4 C5 B4 C5', ['Dónde cambia el número', 'Where the number changes'], [
        'La notación científica une el nombre de una nota con su octava. Do4 es el Do central. La numeración cambia cada vez que cruzas de Si a Do al subir. Por eso Si4 está justo debajo de Do5, a pesar de llevar otro número.',
        'Scientific pitch notation pairs a letter with an octave number. C4 is middle C. The number changes each time you cross from B up to C. That puts B4 just below C5 even though their numbers differ.',
      ], [
        'Usa el piano. Toca Si4 y Do5, luego Do4 y Do5. Compara el semitono con la octava.',
        'Use the piano. Play B4 and C5, then C4 and C5. Compare the half step with the octave.',
      ]),
      page('A3 D5 A4 D4 A5', ['Nombre y octava por separado', 'Name and octave separately'], [
        'Un mismo nombre puede aparecer en varios lugares del pentagrama. Primero identifica la nota y luego sitúala en su registro. Distinguir entre un error de nombre y uno de octava te ayudará a elegir qué practicar.',
        'The same letter can appear in several places on the staff. Identify the note first and then place it in its register. Separating a wrong note name from a wrong octave helps you decide what to practice.',
      ], [
        'Con el piano, compara La3, La4 y La5. Después ubica los dos Re con su número.',
        'On the piano, compare A3, A4 and A5. Then give both Ds their octave numbers.',
      ]),
    ],
  },
  {
    title: ['Independencia tímbrica', 'Recognizing pitch across timbres'],
    pages: [
      page('C4 C4 C4', ['Una misma nota, distintos instrumentos', 'One pitch, different instruments'], [
        'El timbre depende, entre otras cosas, de cómo empieza el sonido y de la intensidad de sus armónicos. La cuerda del piano pierde energía después del golpe. Una flauta puede sostener el sonido con el aire. En esta comparación ambos tocan Do4 de concierto.',
        'Tone color depends in part on how a sound begins and the strength of its overtones. A piano string loses energy after the hammer strikes. A flute can sustain the sound with breath. Here both play concert C4.',
      ], [
        'Toca Do4 con piano, flauta y violín. Escucha el comienzo de cada sonido y luego canta su altura común.',
        'Play C4 on piano, flute and violin. Listen to each attack, then sing the pitch they share.',
      ]),
      page('D4 Ab4 F4 B4 E4 Bb4 D4', ['Conservar la altura al cambiar de timbre', 'Keeping pitch in focus as tone color changes'], [
        'Un sonido brillante puede parecer más agudo al principio. Para separar ese brillo de la altura, sigue una misma melodía con dos instrumentos y canta el regreso al Re inicial. Usamos la altura que suena en concierto, también para los instrumentos transpositores.',
        'A bright tone can seem higher at first. To separate brightness from pitch, follow one melody on two instruments and sing the return to the opening D. We use sounding concert pitch, including for transposing instruments.',
      ], [
        'Compara el modelo en guitarra y saxofón. Escoge una nota interior y escucha cómo cambia su color.',
        'Compare the pattern on guitar and saxophone. Choose an inner note and listen to its change in color.',
      ]),
    ],
  },
  {
    title: ['Reconocimiento vocal', 'Recognizing sung pitches'],
    pages: [
      page('D4 F#4 A4 F#4 D4', ['Una sílaba para muchas alturas', 'One syllable for many pitches'], [
        'Al cantar todas las notas con «la», el texto deja de indicar sus nombres. La misma sílaba puede representar Re, Fa♯ o La. Escucha la parte sostenida de la vocal y sigue las alturas de la melodía.',
        'Singing every pitch on “la” removes note names from the words. That same syllable can stand for D, F♯ or A. Listen to the sustained vowel and follow the pitches of the melody.',
      ], [
        'Escucha la voz femenina y canta el eco en un registro cómodo. Compara después con el piano.',
        'Listen to the female voice and echo it in a comfortable range. Then compare with the piano.',
      ]),
      page('C5 Bb4 G4 E4 C5', ['Voces en dos registros', 'Voices in two registers'], [
        'En estos modelos la voz masculina canta una octava por debajo de lo escrito. El Do5 del ejemplo suena como Do4 en esa voz. La melodía conserva sus distancias y nombres, aunque cambien la octava y el timbre.',
        'In these models the male voice sings one octave below the written pitches. The written C5 sounds as C4 in that voice. The melody keeps its intervals and note names even as octave and tone color change.',
      ], [
        'Alterna las dos voces en el Do inicial. Repite la frase completa con cada voz.',
        'Switch between the voices on the opening C. Repeat the whole phrase with each voice.',
      ]),
    ],
  },
  {
    title: ['Afinación fina y cents', 'Fine tuning and cents'],
    pages: [
      page('A4 A4 A4', ['Dentro de un semitono', 'Inside a half step'], [
        'En la afinación temperada del piano, un semitono se divide en cien cents. Un valor de cero indica que coincides con la altura de referencia. Un valor positivo indica que estás por encima y uno negativo que estás por debajo. Aquí oyes tres veces el mismo La de referencia.',
        'In equal temperament a semitone spans one hundred cents. Zero means you match the reference pitch. A positive reading means you are sharp and a negative one means you are flat. Here the same reference A sounds three times.',
      ], [
        'Escucha La4 al piano. Sostén «la» mientras se apaga el sonido y comprueba tu afinación al repetirlo.',
        'Play A4 on the piano. Sustain “la” as the sound fades and check your tuning when it returns.',
      ]),
      page('E4 F4 E4', ['Ajustar la voz con suavidad', 'Making small vocal adjustments'], [
        'Entre Mi y Fa hay un semitono completo. Para corregir una pequeña desviación al cantar Mi basta con un movimiento mucho menor. Escucha el centro estable del sonido y deja que la voz se asiente antes de ajustar.',
        'E and F lie a full half step apart. Correcting a small tuning error on E takes a much smaller movement. Listen to the steady part of the pitch and let your voice settle before adjusting.',
      ], [
        'Canta el Mi final. Sube apenas la voz sin llegar a Fa y vuelve a coincidir con Mi.',
        'Sing the last E. Raise your pitch slightly without reaching F and settle back onto E.',
      ]),
    ],
  },
  // Recall and production
  {
    title: ['Audición interior', 'Inner hearing'],
    pages: [
      page('C4 D4 E4 G4', ['Oír antes de tocar', 'Hear it before you play it'], [
        'La audición interior consiste en imaginar un sonido en ausencia del estímulo externo. Empieza con una frase breve que ya conozcas. Al interrumpirla, conserva el pulso y completa mentalmente la nota que falta.',
        'Inner hearing means imagining a sound while it is absent. Start with a short phrase you know well. When you interrupt it, keep the beat and supply the missing note in your mind.',
      ], [
        'Toca Do, Re y Mi. Imagina el Sol durante dos pulsos y después compruébalo.',
        'Play C, D and E. Imagine G for two beats and then check it.',
      ]),
      page('F4 Ab4 G4 Eb4 F4', ['Una frase en silencio', 'A silent phrase'], [
        'El sonido imaginado también puede conservar alteraciones. En esta frase, La♭ y Mi♭ ocupan dos teclas negras distintas. Fíjate en sus posiciones y trata de recordar la altura de cada una antes de tocar.',
        'You can keep altered notes in your inner hearing too. A♭ and E♭ use two different black keys in this phrase. Notice their positions and recall how each sounds before playing.',
      ], [
        'Escucha la frase, repítela mentalmente siguiendo las notas y canta solo las dos alteradas.',
        'Hear the phrase, follow the notes silently and sing just the two altered pitches.',
      ]),
    ],
  },
  {
    title: ['Cantar de memoria sin referencia', 'Singing from memory without a reference'],
    pages: [
      page('G4 E4 C4', ['Del nombre al sonido', 'From name to sound'], [
        'Hasta ahora has escuchado un sonido para recordar un nombre. Ahora el nombre será tu punto de partida. Imagina Sol, respira y cántalo con una sílaba cómoda. Escucha el modelo después de tu intento.',
        'So far you have heard a sound and recalled its name. Now the name is your starting point. Imagine G, breathe and sing it on a comfortable syllable. Listen to the model after your attempt.',
      ], [
        'Sin pulsar ninguna tecla, canta Sol. Comprueba la primera nota y repite el proceso con Mi y Do.',
        'Before pressing a key, sing G. Check the first note, then try the same with E and C.',
      ]),
      page('Eb4 A4 F#4', ['Cómo revisar un intento', 'Checking an attempt'], [
        'Al comparar tu voz con el piano, escucha si llegaste a la nota solicitada y después si coincidió la octava. Si el registro te queda incómodo, practica el mismo nombre en otra octava. Para una comparación exacta, usa el registro indicado.',
        'When comparing your voice with the piano, check the note name first and then the octave. If the range is uncomfortable, practice the same name in another octave. Use the indicated register for an exact comparison.',
      ], [
        'Elige Mi♭ o Fa♯. Cántalo, deja una pausa y toca únicamente esa nota para comprobar el resultado.',
        'Choose E♭ or F♯. Sing it, pause and play just that note to check your result.',
      ]),
    ],
  },
  {
    title: ['Memoria auditiva inmediata', 'Immediate pitch memory'],
    pages: [
      page('D4 A4 D4 A4 F4', ['De dos notas a tres', 'From two notes to three'], [
        'El modelo empieza con un par de sonidos. Después repite el mismo par y añade Fa. Al ampliar la secuencia de esta forma puedes comprobar si conservas el orden de las primeras alturas mientras incorporas una más.',
        'The pattern opens with a pair of pitches. It then repeats the pair and adds F. Extending a sequence this way lets you check whether you retain the order of the first pitches while adding one more.',
      ], [
        'Toca y canta el primer par. Haz lo mismo con las tres últimas notas sin mirar el piano.',
        'Play and sing the first pair. Do the same with the last three notes without looking at the keyboard.',
      ]),
      page('B4 G4 G4 C#5', ['El lugar de una repetición', 'Where a note repeats'], [
        'Cuatro ataques pueden contener solo tres alturas diferentes. En este ejemplo el Sol ocupa dos posiciones seguidas. Conserva un pulso regular para recordar tanto el sonido como el lugar de su repetición.',
        'Four attacks can contain just three different pitches. In this pattern G occupies two consecutive positions. Keep a steady pulse to remember both the pitch and where it repeats.',
      ], [
        'Canta primero los dos pares por separado. Une los cuatro sonidos articulando dos veces el Sol.',
        'Sing each pair separately. Join all four sounds, articulating G twice.',
      ]),
    ],
  },
  {
    title: ['Memoria auditiva prolongada', 'Longer-term pitch memory'],
    pages: [
      page('F4 D4 A4 C5 F4', ['Recuperar una altura tras una pausa', 'Recalling a pitch after a pause'], [
        'Para ejercitar la retención, deja un intervalo de silencio entre la escucha y el recuerdo. Empieza con una respiración y aumenta la pausa en cada intento. Volver a la misma nota en otra sesión permite comprobar cuánto recuerdas.',
        'To practice retention, leave a silent gap between hearing and recalling a sound. Begin with one breath and lengthen the pause on each attempt. Returning to the pitch in a later session tests how much you remember.',
      ], [
        'Toca el primer Fa. Espera en silencio, cántalo y contrástalo con el último Fa.',
        'Play the first F. Wait silently, sing it and compare with the last F.',
      ]),
      page('Bb4 E4 C#4 G4 D4 Bb4', ['Recordar entre distracciones', 'Recall after intervening sounds'], [
        'Un sonido nuevo puede interferir con el que intentas conservar. Guarda el Si♭ inicial mientras escuchas la serie intermedia. Al recuperar la nota, distingue si recordaste su altura o si llegaste a ella calculando desde el último sonido.',
        'A new sound can interfere with the one you are keeping in mind. Hold on to the opening B♭ through the middle of the pattern. When recalling it, notice whether you remembered the pitch or calculated it from the last sound.',
      ], [
        'Escucha hasta Re. Antes de tocar el final, recupera Si♭ con tu voz y luego compruébalo.',
        'Listen through D. Before playing the ending, sing B♭ from memory and check it.',
      ]),
    ],
  },
  {
    title: ['Dictado cromático', 'Chromatic dictation'],
    pages: [
      page('C4 Eb4 D4 F#4 G4', ['De la escucha a la escritura', 'From listening to notation'], [
        'En este modelo de 2/4 suena una blanca por compás, durante dos pulsos. Al transcribir una melodía cromática, escucha primero la dirección de los saltos y después busca las alturas precisas. Mi♭ desciende a Re y Fa♯ asciende a Sol.',
        'In this 2/4 model, each half note fills one two-beat bar. When transcribing a chromatic melody, listen first for the direction of each leap and then for the exact pitches. E♭ falls to D and F♯ rises to G.',
      ], [
        'Aparta la vista y escucha la frase. Nombra las cinco notas en orden y verifica los compases dos y cuatro.',
        'Look away and hear the phrase. Name the five notes in order and check bars two and four.',
      ]),
      page('A4 Ab4 G4 E4 F4 F#4 G4', ['Dos caminos hacia Sol', 'Two paths to G'], [
        'La primera llegada a Sol baja desde La pasando por La♭. La segunda sube desde Fa pasando por Fa♯. Oír el movimiento de cada línea ayuda a elegir una escritura clara entre nombres enarmónicos posibles.',
        'The first approach to G descends from A through A♭. The second rises from F through F♯. Hearing how each line moves can help you choose a clear spelling among possible enharmonic names.',
      ], [
        'Canta los tres primeros sonidos y los tres últimos. Comprueba en el teclado el Sol que comparten.',
        'Sing the first three pitches and the last three. Check the G they share on the keyboard.',
      ]),
    ],
  },
  // Simultaneous listening and musical application
  {
    title: ['Dos sonidos simultáneos', 'Two pitches at once'],
    pages: [
      page('C4 G4', ['Separar las voces de una quinta', 'Hearing each voice of a fifth'], [
        'Cuando Do y Sol suenan a la vez forman una quinta justa armónica. El oído puede percibir primero la mezcla. Dirige la atención al sonido inferior, cántalo y vuelve a escuchar el conjunto buscando esa misma nota.',
        'C and G sounding together make a harmonic perfect fifth. You may hear the blend first. Focus on the lower sound, sing it and listen to the pair again with that note in mind.',
      ], [
        'Escucha el conjunto, aísla Do y luego Sol. Canta cada voz por separado sobre el modelo.',
        'Hear the pair together, then isolate C and G. Sing each part separately over the model.',
      ]),
      page('D4 F4', ['Una tercera menor armónica', 'A harmonic minor third'], [
        'Re y Fa están a tres semitonos de distancia. Con sonidos más próximos puede costar separar las voces. Escucha primero la nota aguda y mantenla en la imaginación mientras diriges la atención hacia la grave.',
        'D and F are three semitones apart. It can be harder to separate pitches that lie close together. Listen for the upper note first and hold it in mind as you turn your attention to the lower one.',
      ], [
        'Canta Fa, después Re. Comprueba cada uno por separado y vuelve a escuchar la tercera completa.',
        'Sing F and then D. Check them separately and listen to the full third again.',
      ]),
    ],
  },
  {
    title: ['Tres sonidos simultáneos', 'Three pitches at once'],
    pages: [
      page('C4 E4 G4', ['Encontrar la voz central', 'Finding the middle voice'], [
        'En esta tríada de Do mayor el Do está en el bajo y el Sol arriba. El Mi ocupa el centro y forma una tercera mayor sobre el bajo. Cantar los extremos por separado deja más clara la posición de esa voz interior.',
        'In this C major triad, C is in the bass and G is on top. E sits in the middle, a major third above the bass. Singing the outer parts separately makes it easier to locate the inner voice.',
      ], [
        'Escucha el acorde, toca Do y Sol por separado y canta Mi. Vuelve a buscarlo en el acorde.',
        'Listen to the chord, play C and G separately and sing E. Find it again in the chord.',
      ]),
      page('A3 C4 E4', ['Dos notas en común', 'Two shared pitches'], [
        'La tríada de La menor comparte Do y Mi con la tríada anterior. El nuevo bajo es La y el Do pasa a ocupar la voz central. Escuchar las notas comunes ayuda a seguir cada voz cuando cambia la armonía.',
        'The A minor triad shares C and E with the previous triad. A is the new bass and C moves into the middle. Listening for common pitches helps you follow each voice through a change of harmony.',
      ], [
        'Toca las tres notas de grave a agudo. Reproduce el acorde y canta solo el Do central.',
        'Play the three notes from low to high. Sound the chord and sing only middle C.',
      ]),
    ],
  },
  {
    title: ['Cuatro sonidos simultáneos', 'Four pitches at once'],
    pages: [
      page('G3 B3 D4 F4', ['El acorde de séptima de dominante', 'The dominant seventh chord'], [
        'Sol, Si, Re y Fa forman el acorde de séptima de dominante de Do mayor. Sobre el Sol grave, el Fa es la séptima menor. En el interior aparecen Si y Re. Puedes descomponer el acorde en dos pares para localizar sus cuatro notas.',
        'G, B, D and F form the dominant seventh chord in C major. F is a minor seventh above the low G. B and D are the inner parts. Split the chord into two pairs to locate all four pitches.',
      ], [
        'Canta primero Sol y Fa. Después busca Si y Re, y escucha las cuatro notas juntas.',
        'Sing G and F first. Then find B and D and hear all four pitches together.',
      ]),
      page('B3 D4 F4 G4', ['El bajo cambia en la inversión', 'A new bass in first inversion'], [
        'El Sol grave ha subido una octava y ahora Si queda en el bajo. El acorde conserva su fundamental, Sol. Como la tercera ocupa el bajo, escuchas una primera inversión. La nota inferior y la fundamental pueden ser distintas.',
        'The low G has moved up an octave, leaving B in the bass. G remains the root of the chord. With the third in the bass, you hear a first inversion. The lowest note and the root can be different pitches.',
      ], [
        'Localiza el Si grave y el Sol agudo en el piano. Vuelve a escuchar el acorde siguiendo el bajo.',
        'Find the low B and high G on the piano. Hear the chord again, following the bass.',
      ]),
    ],
  },
  {
    title: ['Reconocimiento musical aplicado', 'Pitch recognition in music'],
    pages: [
      page('E4 E4 F4 G4 G4 F4 E4 D4', ['Una melodía conocida', 'A familiar tune'], [
        'Escucha el comienzo del Himno a la alegría, de la Novena sinfonía de Beethoven, transportado a Do mayor y con el ritmo simplificado. Reconocer la melodía ayuda a seguir su dirección. Intenta además nombrar la primera nota, las repeticiones y el sonido final del fragmento.',
        'Hear the opening of Ode to Joy from Beethoven’s Ninth Symphony, transposed to C major with a simplified rhythm. Recognizing the tune helps you follow its direction. Also try naming its starting note, repeated pitches and the final sound of this excerpt.',
      ], [
        'Escucha sin mirar. Canta los cuatro primeros sonidos y comprueba las dos notas que se repiten.',
        'Listen without looking. Sing the first four sounds and check which two pitches are repeated.',
      ]),
      page('G4 G4 Ab4 Bb4 Bb4 Ab4 G4 F4', ['La misma melodía en otra tonalidad', 'The same tune in a new key'], [
        'El fragmento empieza ahora en Sol, una tercera menor más arriba. El La♭ conserva la distancia de semitono que antes había entre Mi y Fa. La forma de la melodía sigue siendo reconocible aunque cambien las alturas concretas.',
        'The excerpt now starts on G, a minor third higher. A♭ preserves the half step previously heard between E and F. The shape of the tune remains recognizable even though the individual pitches change.',
      ], [
        'Compara el inicio de ambas versiones. Canta el cuarto sonido de cada una y verifica sus nombres.',
        'Compare the openings. Sing the fourth pitch of each version and check both names.',
      ]),
    ],
  },
  {
    title: ['Reconocimiento avanzado', 'Advanced pitch recognition'],
    pages: [
      page('F#4 C5 A3 Eb5 G4 B4 D4 Ab4 E5 Bb4 Db5 F4', ['Doce alturas entre registros', 'Twelve pitches across registers'], [
        'En esta serie aparecen los doce nombres cromáticos en distintos registros. Los saltos amplios interrumpen el recorrido habitual del teclado. Al escuchar cada nota, intenta recordar su nombre directamente y sitúa después la octava.',
        'All twelve pitch classes appear here in different registers. Wide leaps interrupt the usual path along the keyboard. Try to recall each pitch name directly, then identify its octave.',
      ], [
        'Escucha primero en el piano. Cambia de timbre y repasa las notas que más te costó reconocer.',
        'Listen on piano first. Switch tone colors and revisit the pitches you found hardest to recognize.',
      ]),
      page('G4 Db4 E5 Bb4 E4 F#4 G4', ['Precisión al cambiar de contexto', 'Accuracy as the context changes'], [
        'La rapidez llega cuando el nombre y la altura se asocian con seguridad. Distingue una duda de registro de una confusión por semitono. Si dos notas se parecen demasiado, vuelve a escucharlas por separado y después dentro de la serie.',
        'Speed comes as you become confident linking pitches to their names. Distinguish uncertainty about the octave from a half-step error. If two pitches sound too similar, revisit them separately and then in the sequence.',
      ], [
        'Toca las notas sueltas a tu ritmo. Luego sigue el modelo completo y reconoce los dos Mi.',
        'Play single notes at your own pace. Then follow the complete pattern and pick out both Es.',
      ]),
    ],
  },
  {
    title: ['Examen final · Entrena tu oído', 'Final exam · Train your ear'],
    pages: [
      page('E4 Ab4 D5 F#4 Bb4 C4', ['Escucha sin referencia', 'Listen without a reference'], [
        'El examen reúne alturas naturales y alteradas en diferentes registros. Para comparar tu resultado con el diagnóstico, evita tocar notas de referencia durante la prueba. Cuando se pida solo el nombre, reconoce la misma nota en cualquier octava.',
        'The exam combines natural and altered pitches in different registers. To compare your result with your baseline, avoid playing reference notes during the test. When only the note name is requested, recognize the same note in any octave.',
      ], [
        'En este repaso escucha la serie y canta el último sonido. Deja un silencio antes de comenzar la evaluación.',
        'For this review, listen to the series and sing the last pitch. Leave a silent pause before the assessment.',
      ]),
      page('B4 F4 Db5 G4 A4 Eb4', ['Cómo interpretar tu progreso', 'Reading your progress'], [
        'Al terminar, compara tus aciertos por nota con los del diagnóstico. Observa qué alturas reconoces en varios timbres y cuáles se confunden con sus vecinas. Este resultado describe lo que lograste en esta prueba. Comprueba en otra sesión qué aprendizajes se mantienen.',
        'When you finish, compare your accuracy by note with your baseline. Notice which pitches you recognize across tone colors and which you mix up with neighbors. This result describes your performance on this test. Check again in a later session to see what you retain.',
      ], [
        'Elige una nota de este ejemplo, cántala y compruébala con dos instrumentos. Repite ese proceso al repasar tus dudas.',
        'Choose a note here, sing it and check it on two instruments. Repeat this process when reviewing uncertain notes.',
      ]),
    ],
  },
]
