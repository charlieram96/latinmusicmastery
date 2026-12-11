"""Six category introductions from the supplied Signos_de_expresion_musical chart.
Sources: Open Music Theory, Other Aspects of Notation;
Susan de Ghizé, Steps to Music Theory (Texas A&M–Corpus Christi), §§1.8, 2.9, 3.9;
Trinity College London, Musical terms and directions for performance (resource 785).
Category boundaries are pedagogical, not an exclusive universal taxonomy.
"""
from pathlib import Path
import runpy
marking_sample = runpy.run_path(str(Path(__file__).with_name("expression-symbols.py")))["marking_sample"]

def category_pages(page,p,t):
 def make(title,en,intro,introen,rows,note,noteen):
  # Approximate teaching ranges: Palermo/Wittner, NSW Education, UFPE and TCU.
  tempo_ranges={'Grave':'20–40','Largo':'40–60','Larghetto':'60–66','Lento':'45–60','Adagio':'66–76','Adagietto':'70–80','Andante':'76–108','Andantino':'80–108','Moderato':'108–120','Allegretto':'112–120','Allegro':'120–168','Vivace':'156–176','Presto':'168–200','Prestissimo':'200+'}
  is_tempo=title.startswith('Tempo')

  es='<table><thead><tr><th>Indicación</th><th>Significado y uso</th></tr></thead><tbody>'
  eng='<table><thead><tr><th>Marking</th><th>Meaning and use</th></tr></thead><tbody>'
  if is_tempo:
   es=es.replace('</tr></thead>','<th scope="col">BPM orientativos · ♩</th></tr></thead>')
   eng=eng.replace('</tr></thead>','<th scope="col">Approximate BPM · ♩</th></tr></thead>')
  from html import escape
  for line in rows.strip().splitlines():
   term,a,b=line.split('|')
   symbol=marking_sample(term)
   if term.startswith(('< ·','> ·')) and title.startswith('Dinámica'):

    opening=term.startswith('<')
    path='M112 3 L8 16 L112 29' if opening else 'M8 3 L112 16 L8 29'
    symbol=f'<svg data-expression-hairpin="true" viewBox="0 0 120 32" width="120" height="32" aria-hidden="true"><path d="{path}" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>{escape(term.split(" · ",1)[1])}</span>'
   elif title.startswith('Dinámica'):
    parts=term.split(' · ',1)
    symbol=f'<span data-dynamic-symbol="true">{escape(parts[0])}</span>'+ (f'<span>{escape(parts[1])}</span>' if len(parts)>1 else '')
   bpm_cell=f'<td data-tempo-bpm="true">♩ = {tempo_ranges[term]}</td>' if is_tempo else ''
   es+=f'<tr><th scope="row">{symbol}</th><td>{escape(a)}</td>{bpm_cell}</tr>'
   eng+=f'<tr><th scope="row">{symbol}</th><td>{escape(b)}</td>{bpm_cell}</tr>'
  tone={'Dinámica':'dynamics','Tempo':'tempo','Agógica':'agogics','Articulación':'articulation','Carácter':'character','Indicaciones':'mixed'}[title.split(' · ')[0].split(' ')[0]]
  subtitles={'dynamics':('Intensidad del sonido','Sound intensity'),'tempo':('Velocidad del pulso','Beat speed'),'agogics':('Cambios de tempo, suspensión y respiración','Tempo changes, suspension and breathing'),'articulation':('Ataque, duración y conexión de las notas','Attack, duration and connection'),'character':('Intención y estilo de interpretación','Interpretive intention and style'),'mixed':('Dinámica, agógica y grado de la indicación','Dynamics, agogics and degree')}
  def wrap(content,heading,subtitle):return f'<section data-expression-table="{tone}"><header><strong>{heading}</strong><span>{subtitle}</span></header>{content}</tbody></table></section>'
  return page(title,en,[p(intro,introen),p(wrap(es,title.split(' · ')[0],subtitles[tone][0]),wrap(eng,en.split(' · ')[0],subtitles[tone][1])),p(note,noteen)])
 result={}
 result[1]=[make('Dinámica · intensidad y matices','Dynamics · intensity and shading',
 'La expresión musical es el conjunto de decisiones que da intención y forma a una interpretación. La dinámica es una de sus dimensiones: organiza la intensidad, desde lo suave hasta lo fuerte. Los matices son relativos al instrumento, al conjunto y al contexto; no son cantidades fijas de volumen. Los reguladores indican cómo cambia esa intensidad durante un tramo, sin ordenar por sí mismos un cambio de velocidad.',
 'Musical expression encompasses the decisions that give a performance intention and shape. Dynamics are one dimension: they organize intensity from soft to loud. Levels depend on instrument, ensemble and context rather than fixed volume values. Hairpins show changes in intensity over a span without themselves requesting a tempo change.',
 '''ppp · pianississimo|Extremadamente suave.|Extremely soft.
pp · pianissimo|Muy suave.|Very soft.
p · piano|Suave.|Soft.
mp · mezzo piano|Moderadamente suave.|Moderately soft.
mf · mezzo forte|Moderadamente fuerte.|Moderately loud.
f · forte|Fuerte.|Loud.
ff · fortissimo|Muy fuerte.|Very loud.
fff · fortississimo|Extremadamente fuerte.|Extremely loud.
< · crescendo · cresc.|Regulador que se abre: aumentar gradualmente la intensidad.|Opening hairpin: gradually increase intensity.
> · diminuendo · dim. / decrescendo|Regulador que se cierra: disminuir gradualmente la intensidad.|Closing hairpin: gradually decrease intensity.
fp · forte-piano|Ataque fuerte puntual seguido de piano, que continúa como referencia hasta otra indicación.|Local loud attack followed by piano, which remains the reference until another direction.
pf · piano-forte|Inicio suave seguido inmediatamente de fuerte. Aquí pf se usa con el sentido piano-forte, no como crescendo gradual.|Soft beginning immediately followed by loud. Here pf means piano-forte, not a gradual crescendo.
sfz · sforzando|Énfasis súbito sobre una nota o un acorde.|Sudden emphasis on a note or chord.
fz · forzando|Refuerzo enérgico localizado.|Localized forceful emphasis.
rfz · rinforzando|Reforzar la nota, acorde o pasaje indicado.|Reinforce the indicated note, chord or passage.
subito p|Pasar de repente a suave y mantener ese nuevo matiz como referencia; no se limita a una nota.|Change suddenly to soft and retain that reference level; not limited to one note.
subito f|Pasar de repente a fuerte y mantener ese nuevo matiz como referencia; no se limita a una nota.|Change suddenly to loud and retain that reference level; not limited to one note.''',
 'Los acentos y refuerzos puntuales se desarrollan en 7.2. Un regulador se extiende durante un tramo; el signo de acento se coloca junto a una nota. Su posición y extensión permiten distinguirlos.',
 'Local accents and emphases are developed in 7.2. A hairpin extends over a span; an accent sits next to a note. Placement and extent distinguish them.')]
 result[3]=[make('Tempo · velocidad del pulso','Tempo · beat speed',
 'El tempo indica a qué velocidad transcurre la música. Una palabra italiana orienta el movimiento y a menudo también el carácter; una indicación metronómica precisa cuántas veces por minuto se repite la figura indicada. Estas palabras no forman una escala universal de velocidades: su sentido depende de la época, el estilo y la obra.',
 'Tempo indicates how fast music proceeds. Italian words suggest motion and often character; a metronome mark specifies repetitions per minute of the indicated note value. These words do not form a universal speed scale: meaning depends on period, style and work.',
 '''Grave|Muy lento y solemne.|Very slow and solemn.
Largo|Lento y amplio.|Slow and broad.
Larghetto|Generalmente algo más ágil que Largo.|Generally somewhat faster than Largo.
Lento|De movimiento lento.|Slow movement.
Adagio|Lento y reposado.|Slow and unhurried.
Adagietto|Habitualmente algo más ligero que Adagio; atender al contexto.|Usually somewhat lighter than Adagio; consider context.
Andante|A paso tranquilo.|At an easy walking pace.
Andantino|Próximo a Andante; puede ser algo más ágil, pero su uso histórico varía.|Close to Andante; often faster, but historical usage varies.
Moderato|Velocidad moderada.|Moderate speed.
Allegretto|Moderadamente rápido, habitualmente menos que Allegro.|Moderately fast, usually less than Allegro.
Allegro|Rápido y animado.|Fast and lively.
Vivace|Vivo y rápido.|Lively and fast.
Presto|Muy rápido.|Very fast.
Prestissimo|Extremadamente rápido.|Extremely fast.''',
 'No confundir velocidad con intensidad: un Allegro puede tocarse piano y un Adagio, forte. En un compás compuesto, una indicación de negra con puntillo por minuto no equivale a la misma cifra de negras por minuto.',
 'Speed and intensity differ: an Allegro can be piano and an Adagio forte. In compound meter, dotted-quarter beats per minute are not equivalent to the same number of quarter notes per minute.'),
 make('Agógica · cambios y suspensión del movimiento','Agogics · changes and suspension of motion',
 'La agógica se refiere a las modificaciones expresivas del tiempo musical. Aquí reunimos los cambios de velocidad, la flexibilidad del fraseo y las señales de suspensión. No cambian necesariamente las figuras escritas: modifican cómo transcurre su duración en la interpretación. La respiración y la cesura se relacionan también con el fraseo, que se desarrolla en 7.5.',
 'Agogics concern expressive modifications of musical time. Here we group speed changes, flexible phrasing and suspension signs. They need not change written note values: they affect how their duration unfolds in performance. Breathing and caesuras also concern phrasing, developed in 7.5.',
 '''accel. · accelerando|Acelerar progresivamente.|Gradually speed up.
ritard. · ritardando|Disminuir progresivamente la velocidad. Se usa habitualmente como equivalente de rallentando: ambos pueden expresar la misma ralentización gradual. Treccani los relaciona como términos próximos y Store norske leksikon recoge ritardando como otra denominación de rallentando. No hay una regla universal que obligue a frenar más con uno que con otro. La ejecución concreta depende de la obra, el estilo y las indicaciones del compositor; se conserva el término escrito en la partitura.|Gradually slow down. Often equivalent to rallentando: both may express the same gradual slowing. Treccani lists them as related terms, and Store norske leksikon lists ritardando as another name for rallentando. No universal rule requires stronger slowing with one than the other. The realization depends on the work, style and composer’s directions; retain the marking written in the score.
rall. · rallentando|Hacer el movimiento cada vez más lento. Puede entenderse como sinónimo funcional de ritardando en su sentido básico de ralentización gradual. Esa equivalencia no obliga a interpretar todos los pasajes de manera idéntica ni autoriza a cambiar la indicación del compositor. Algunos intérpretes distinguen matices expresivos según el contexto; no son diferencias universales. Por sí solo no exige disminuir el volumen ni fija una cantidad de BPM.|Make the movement progressively slower. It can be understood as a functional synonym of ritardando in the basic sense of gradual slowing. This equivalence does not require identical performances of all passages or authorize changing the composer’s marking. Some performers distinguish expressive nuances according to context; these are not universal differences. It does not itself require softer dynamics or specify a BPM reduction.
riten. · ritenuto|Retener o contener el impulso musical desde el punto indicado, generalmente de forma más inmediata que un ritardando. No significa por sí solo pasar de 100 a 70 BPM: esas cifras son únicamente el ejemplo sonoro de esta tabla. Sin una cifra metronómica explícita, el director o intérprete decide cuánto retener según la frase, el estilo y la intención del compositor. No tiene una duración fija ni se limita necesariamente a una sola nota. Puede sonar parecido a meno mosso, pero destaca la idea expresiva de retención.|Hold back or restrain musical momentum from the indicated point, generally more immediately than a ritardando. It does not itself mean changing from 100 to 70 BPM: those numbers are only this table’s sound example. Without an explicit metronome marking, the conductor or performer decides how much to hold back according to phrase, style and the composer’s intention. It has no fixed duration and need not apply to only one note. It may sound similar to meno mosso, but emphasizes expressive restraint.
rubato|Flexibilizar el tiempo de la frase con sentido musical; no perder su organización.|Shape phrase timing flexibly while retaining musical organization.
più mosso|Adoptar más movimiento; no significa necesariamente acelerar poco a poco.|Adopt more movement; not necessarily a gradual acceleration.
meno mosso|Con menos movimiento: adoptar un tempo más lento desde el punto indicado, sin exigir una transición gradual. Orienta el movimiento del pasaje, mientras que ritenuto destaca la idea de contener su impulso; el resultado audible puede ser parecido. Tampoco establece una reducción fija de BPM ni una duración obligatoria. Si la partitura no especifica una cifra, el director o intérprete determina el nuevo tempo según el contexto. Si aparece, por ejemplo, negra = 80, esa cifra sí proporciona una referencia concreta.|With less movement: adopt a slower tempo from the indicated point, without requiring a gradual transition. It directs the passage’s pace, whereas ritenuto emphasizes restraining its momentum; the audible result may be similar. It specifies neither a fixed BPM reduction nor a mandatory duration. Without an explicit number, the conductor or performer determines the new tempo from context. A marking such as quarter note = 80 does provide a concrete reference.
a tempo|Recuperar el tempo anterior a la modificación.|Return to the tempo before the modification.
Tempo I · tempo primo|Volver al tempo inicial.|Return to the initial tempo.
𝄐 · calderón / fermata|Prolongar una nota o silencio más allá de su valor escrito.|Hold a note or rest beyond its written value.
Coma de respiración (’)|Separar brevemente para respirar o articular la frase; no siempre detiene el pulso.|Brief separation for breathing or phrasing; it need not stop the beat.
Cesura (//)|Interrumpir brevemente el curso musical.|Briefly interrupt musical flow.''',
 'No hay una diferencia universal de intensidad de frenado entre ritardando y rallentando. Ritenuto suele pedir una retención más inmediata. El calderón no significa siempre duplicar el valor: su extensión depende del contexto. Algunos tratados clasifican estos signos de suspensión entre las articulaciones.',
 'There is no universal difference in slowing strength between ritardando and rallentando. Ritenuto usually requests a more immediate holding back. A fermata does not always double duration: its length is contextual. Some texts classify suspension signs among articulations.'),
 make('Indicaciones mixtas y modificadores','Mixed indications and modifiers',
 'Algunas palabras combinan intensidad, movimiento y carácter; otras precisan el grado o la manera de ejecutar una indicación. Por eso no conviene asignarles un efecto mecánico único. Esta categoría sirve para leer instrucciones combinadas: primero identifica qué cambia y después cuánto, cómo o durante qué tramo.',
 'Some words combine intensity, motion and character; others specify degree or manner. They should not be assigned a single mechanical effect. This category helps read combined instructions: identify what changes, then by how much, how, or over which span.',
 '''morendo|«Muriendo»: la frase pierde intensidad hasta apagarse. Puede acompañarse de relajación del tempo, según la obra. Su efecto suele ser próximo a smorzando y perdendosi; no exige una velocidad de disminución determinada.|“Dying”: the phrase loses intensity until it fades away. Tempo may also relax, depending on the work. Its effect often overlaps with smorzando and perdendosi; no fixed rate of fading is prescribed.
smorz. · smorzando|«Apagando» o «amortiguando»: el sonido se debilita progresivamente y puede ir más despacio. A menudo se interpreta de manera semejante a morendo. No exige por sí solo un apagado más rápido ni más brusco.|“Damping” or “dying away”: sound gradually weakens and may slow down. Often interpreted similarly to morendo. The word alone does not require a faster or more abrupt fade.
calando|Ceder gradualmente en intensidad y en movimiento: tocar más suave y, habitualmente, más despacio. Destaca esa disminución conjunta, aunque puede coincidir con los otros términos según el contexto. No exige por sí solo terminar en silencio.|Gradually decrease intensity and motion: play softer and, commonly, slower. It emphasizes this combined decrease, though it may overlap with the other terms in context. It does not by itself require ending in silence.
perdendosi|«Perdiéndose»: dejar que la frase se desvanezca progresivamente. Se realiza con disminución de intensidad y puede incluir una ligera ralentización. Comparte gran parte de su significado con morendo; el contexto guía la interpretación.|“Losing itself”: let the phrase gradually fade away through diminishing intensity, possibly with slight slowing. Much of its meaning overlaps with morendo; context guides interpretation.
poco a poco|«Poco a poco»: modifica otra indicación y pide realizar el cambio gradualmente. Poco a poco crescendo aumenta la intensidad; poco a poco rallentando reduce la velocidad. Por sí solo no indica qué debe cambiar ni fija una duración.|“Little by little”: modifies another instruction and requests a gradual change. Poco a poco crescendo increases intensity; poco a poco rallentando reduces speed. Alone, it specifies neither what changes nor a duration.
molto|«Mucho» o «Muy»: refuerza el grado de la indicación que acompaña. Molto crescendo pide un aumento considerable de intensidad; molto rallentando, una ralentización considerable. No significa automáticamente hacerlo más rápido ni de golpe.|“Much” or “very”: strengthens the degree of the accompanying instruction. Molto crescendo asks for a substantial increase in intensity; molto rallentando, substantial slowing. It does not automatically mean faster or sudden execution.''',
 'Molto crescendo indica un aumento considerable de intensidad; poco a poco rallentando pide una ralentización gradual. Ni molto ni poco a poco determinan por sí solos si debe cambiar el volumen o la velocidad. En las indicaciones mixtas se atiende al compositor, al estilo y al contexto.',
 'Molto crescendo requests a considerable increase in intensity; poco a poco rallentando requests gradual slowing. Neither modifier alone specifies volume or speed. Mixed indications require attention to composer, style and context.')]
 result[4]=[make('Articulación · ataque y conexión de las notas','Articulation · attack and connection',
 'La articulación determina cómo comienza cada sonido, cuánto se sostiene dentro de su valor y cómo se conecta con el siguiente. Una misma melodía puede sonar ligada, separada o marcada sin cambiar sus alturas. La separación debe integrarse en el pulso; no se añade tiempo entre notas. La realización concreta depende del instrumento y del estilo.',
 'Articulation determines how each sound begins, how much of its value is sustained and how it connects to the next. The same pitches may sound connected, detached or marked. Separation remains within the beat rather than adding time between notes. Realization depends on instrument and style.',
 '''· · staccato|Sonidos cortos y separados: se libera cada nota antes de que llegue la siguiente, sin retrasar el pulso. El punto va encima o debajo de la nota, no a su derecha. No significa tocar más fuerte ni reducir siempre el valor exactamente a la mitad.|Short, detached sounds: release each note before the next without delaying the beat. The dot is above or below the note, not to its right. It means neither louder playing nor always exactly half the written duration.
Cuña · staccatissimo|Separación especialmente marcada, habitualmente más breve que staccato. No hay una fracción universal de duración: influyen el instrumento, la época y el estilo. En esta comparación se oye más corto, sin acelerar ni cambiar el ritmo escrito.|Especially detached, usually shorter than staccato. No universal duration fraction applies: instrument, period and style matter. This comparison sounds shorter without speeding up or changing the written rhythm.
— · tenuto|Sostener la nota durante su valor completo; puede sugerir un pequeño apoyo o énfasis. Se refiere a cómo se sostiene cada nota, mientras que legato indica cómo se conecta con la siguiente. Pueden coincidir, pero tenuto no significa automáticamente unir toda la frase ni añadir un tiempo.|Sustain the note for its full value, sometimes with slight weight or emphasis. It concerns each note’s sustain, while legato concerns connection to the next. They can coincide, but tenuto does not automatically connect the entire phrase or add a beat.
> · acento|Destacar el ataque de una nota respecto a las que la rodean. No exige hacerla más corta ni más larga. Se distingue del staccato, que trata principalmente de separación; ambos signos pueden combinarse.|Emphasize a note’s attack relative to surrounding notes. It does not require shortening or lengthening it. Unlike staccato, which mainly concerns separation, accent concerns emphasis; the signs can be combined.
^ · marcato|«Marcado»: pide un ataque claramente definido y destacado. Puede parecerse al acento; en muchos contextos se realiza con mayor énfasis o separación, pero no existe una proporción fija entre ambos. La muestra exagera el contraste para facilitar la comparación.|“Marked”: asks for a clearly defined, prominent attack. It can resemble an accent; many contexts call for more emphasis or separation, but no fixed ratio exists between them. The sample exaggerates the contrast for comparison.
Ligadura de articulación y ejecución legato|La curva agrupa notas y orienta su conexión; según el instrumento puede indicar una sola arcada o articulación. Legato es la manera de ejecutar: enlazar los sonidos sin separarlos. La ligadura es el signo escrito que señala el grupo al que se aplica esa conexión, no una ejecución distinta. Aquí la curva y la palabra legato describen el signo y su ejecución, respectivamente. No suma los valores como la ligadura de prolongación entre notas de igual altura.|The curve groups notes and guides connection; depending on instrument, it may indicate one bow stroke or articulation. Legato is the manner of execution: connecting sounds without gaps. The slur is the written sign identifying that group, not a different manner of playing. Here the curve and the word legato describe the sign and its execution, respectively. It does not add durations as a tie between equal pitches does.
Portato|Cada nota recibe una articulación suave dentro de una línea sostenida, con pequeñas separaciones. Suele indicarse con puntos bajo una ligadura y también se llama legato articulado. Comparte separación con non legato, pero subraya el grupo y la suavidad de los ataques. No es tan cortante como el staccato de este modelo.|Each note receives a gentle articulation within a sustained line, with small separations. Often shown as dots under a slur and also called articulated legato. It shares separation with non legato but emphasizes grouping and gentle attacks. It is less detached than this model’s staccato.
non legato|«No ligado»: dejar una separación perceptible entre notas. No prescribe por sí solo la brevedad de staccato ni una cantidad exacta de silencio. Puede acercarse al portato; aquí se demuestra con mayor separación, pero esa diferencia no es una regla universal.|“Not connected”: leave audible separation between notes. It does not itself prescribe staccato brevity or an exact silence. It may approach portato; here it is demonstrated with more separation, but that difference is not universal.''',
 'El punto de staccato no es el puntillo de prolongación, que va a la derecha. La ligadura de prolongación une notas de igual altura en un solo sonido; la de articulación orienta la conexión del grupo. Una ligadura de fraseo puede abarcar una idea más amplia. Los acentos se estudian con detalle en 7.2.',
 'A staccato dot is not a duration dot, which sits to the right. A tie connects equal pitches into one sound; a slur guides connection across a group. A phrase mark may span a broader idea. Accents are developed in 7.2.')]
 result[5]=[make('Carácter y expresión · intención del fraseo','Character and expression · phrasing intention',
 'Las indicaciones de carácter orientan la intención expresiva de una frase: serena, cantable, solemne, enérgica o doliente. Se realizan mediante el fraseo, el timbre, la articulación, la dinámica y, cuando procede, la flexibilidad del tiempo. No son valores exactos de volumen ni de metrónomo. Se leen junto con las demás indicaciones de la partitura.',
 'Character indications guide a phrase’s expressive intention: serene, singing, solemn, energetic or sorrowful. They are realized through phrasing, tone colour, articulation, dynamics and, where appropriate, flexible timing. They are not exact volume or metronome values and must be read alongside other markings.',
 '''espress. · espressivo|Con intención expresiva.|Expressively.
cantabile|Con una línea semejante al canto.|With a singing melodic line.
dolce|Con dulzura.|Sweetly.
dolcissimo|Con gran dulzura.|Very sweetly.
grazioso|Con gracia y elegancia.|Gracefully and elegantly.
giocoso|Con carácter alegre y juguetón.|Joyfully and playfully.
scherzando|Con ligereza y humor.|Lightly and playfully.
tranquillo|Con calma.|Calmly.
sostenuto|Con continuidad y carácter sostenido; su efecto sobre el tempo depende del contexto.|With sustained continuity; tempo implications depend on context.
maestoso|Con majestuosidad.|Majestically.
marziale|Con carácter de marcha.|In a martial, march-like manner.
agitato|Con inquietud y agitación.|With agitation.
appassionato|Con pasión.|Passionately.
con brio|Con vigor y vivacidad.|With vigour and spirit.
con fuoco|Con ímpetu y energía.|With fire and energy.
misterioso|Con carácter enigmático.|Mysteriously.
doloroso|Con carácter doliente.|Sorrowfully.''',
 'Cantabile no ordena cantar el nombre de las notas: pide una línea expresiva, incluso en un instrumento. Dolce no sustituye una indicación de piano, y agitato no obliga por sí solo a acelerar. El fraseo organiza las notas en ideas; estas palabras orientan cómo comunicar esas ideas.',
 'Cantabile requests a singing line, even on an instrument, rather than spoken note names. Dolce does not replace piano, and agitato alone does not require acceleration. Phrasing organizes notes into ideas; these words guide how those ideas are communicated.')]
 return result
