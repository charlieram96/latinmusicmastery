"""Bilingual engraving notes beside the expression demonstrations.
References: Essential Dictionary of Music Notation (Alfred), articulations/slurs;
LilyPond Notation Reference, Expressive marks and Direction and placement.
Rules describe single-voice examples, not mandatory placement for every ensemble.
"""
from html import escape

def placement_note(settings, p):
 mode=settings.get('mode');mark=settings.get('mark')
 rows=[]
 def add(a,b,c,d): rows.append((a,b,c,d))
 if mode in ('legato','phrase','portato','tie'):
  add('Plicas hacia arriba','Curva normalmente debajo, del lado de las cabezas.','Up-stems','Curve normally below, on the notehead side.')
  add('Plicas hacia abajo','Curva normalmente encima, del lado de las cabezas.','Down-stems','Curve normally above, on the notehead side.')
  add('Plicas mezcladas','Ligadura normalmente encima. Sus extremos pueden acercarse a una cabeza o a una plica, sin tocarlas.','Mixed stems','Slur normally above. Its ends may approach a notehead or a stem without touching either.')
  if mode=='phrase':add('Curva de fraseo superior','En este ejemplo, la curva amplia va arriba para distinguir la frase completa de las ligaduras cortas de articulación. Las reglas anteriores orientan esas curvas cortas; no obligan a superponer ambas clases de curva.','Upper phrase mark','Here the broad curve is above to distinguish the whole phrase from short articulation slurs. The preceding guidelines concern those short curves; they do not require overlapping the two kinds of curve.')
  if mode=='portato':
   add('En este modelo','Puntos dentro de la curva, entre ella y las notas o plicas. La curva se mantiene arriba para reunir el grupo: pequeñas separaciones suaves, no legato continuo.','In this model','Dots inside the curve, between it and the notes or stems. The curve stays above to group the notes: gentle small separations, not continuous legato.')
  elif mode=='tie':
   rows=rows[:2]
   add('Qué une','Dos notas de igual altura: un solo sonido con sus duraciones sumadas. No confundir con una ligadura de articulación o fraseo.','What it joins','Two notes of the same pitch: one sound with their durations combined. Distinguish this from a slur or phrase mark.')
  else:
   add('Qué indica','La curva delimita el grupo. Legato describe cómo conectar los sonidos; una curva de fraseo puede abarcar una idea musical más amplia.','What it indicates','The curve defines the group. Legato describes connecting sounds; a phrase mark may span a broader musical idea.')
 elif mark in ('staccato','tenuto','staccatissimo'):
  add('Plica hacia arriba','En una voz, el signo suele ir debajo de la cabeza.','Up-stem','In one voice, the mark usually goes below the notehead.')
  add('Plica hacia abajo','El signo suele ir encima de la cabeza. Se deja espacio para que no toque líneas ni otros signos.','Down-stem','The mark usually goes above the notehead, with clearance from staff lines and other markings.')
  add('Excepciones','Grupos, varias voces o una ligadura pueden exigir el lado de la plica. Un punto aislado de ese lado se alinea con la plica; del lado de la cabeza, se centra en ella.','Exceptions','Groups, multiple voices or a slur may require the stem side. A lone dot on that side aligns with the stem; on the notehead side, it is centered on the head.')
  if mark=='staccato':add('No es puntillo','El punto de staccato va encima o debajo; el puntillo de duración va a la derecha.','Not an augmentation dot','Staccato goes above or below; an augmentation dot goes to the right.')
 elif mark in ('accent','marcato'):
  add('Nota señalada','El signo se alinea con la nota que recibe el énfasis. Es breve: no se extiende como un regulador.','Marked note','Align the mark with the emphasized note. It is short, not extended like a hairpin.')
  add('Arriba o abajo','Puede ir a uno u otro lado según las plicas, las voces y la edición. Aquí se coloca arriba, dejando libre la plica o la barra de unión.','Above or below','Either side is possible according to stems, voices and editorial practice. Here it is above, clear of stems and beams.')
 elif settings.get('dynamic') or mode in ('cresc','dim','swell','subito','subito_f'):
  add('Punto de inicio','Debajo del pentagrama en estos ejemplos, alineado con la nota o el tiempo donde empieza el cambio; no depende de la dirección de la plica.','Starting point','Below the staff in these examples, aligned with the note or beat where the change starts; independent of stem direction.')
  add('Extensión','El regulador abarca el tramo que cambia de intensidad. Un matiz de nivel sigue vigente hasta otro señalamiento; un refuerzo puntual se aplica donde está escrito.','Extent','A hairpin spans the changing intensity. A dynamic level continues until another direction; a local emphasis applies where written.')
 elif mode in ('breath','caesura','fermata'):
  if mode=='fermata':add('Calderón','Centrado sobre la nota o silencio que se prolonga; puede aparecer debajo, invertido, según las voces. No depende solo de la plica.','Fermata','Centered over the held note or rest; it may appear inverted below according to the voices. Stem direction alone does not determine it.')
  else:add('Entre sonidos','La respiración o cesura se coloca en el punto de separación, normalmente arriba. No es una articulación centrada sobre la cabeza de una nota.','Between sounds','A breath mark or caesura sits at the separation point, normally above. It is not an articulation centered over a notehead.')
  if mode=='breath':
   add('Dónde respirar','Planifica la respiración preferentemente al terminar una frase o en una separación musical y textual con sentido. No se respira automáticamente en cada barra de compás ni después de un número fijo de tiempos.','Where to breathe','Plan breaths preferably at phrase endings or meaningful musical and textual divisions. Do not breathe automatically at every barline or after a fixed number of beats.')
   add('Continuidad de la frase','Evita cortar una palabra o un grupo ligado que debe continuar. Una frase larga puede necesitar una respiración interior prevista por el compositor o acordada con el docente o director: no es una prohibición absoluta. Toma aire sin forzar y conserva la dirección de la frase.','Phrase continuity','Avoid splitting a word or a connected group meant to continue. A long phrase may need an internal breath prescribed by the composer or agreed with the teacher or conductor: this is not an absolute prohibition. Breathe comfortably while preserving phrase direction.')
 elif settings.get('tempo'):
  add('Dónde empieza','Encima del pentagrama, al comienzo del pasaje afectado. La palabra y la cifra de metrónomo no siguen la dirección de las plicas.','Where it starts','Above the staff at the start of the affected passage. Words and metronome marks do not follow stem direction.')
  add('Cambios de movimiento','Ritardando, accelerando y a tempo se sitúan desde el punto donde se aplican; no indican una altura ni un acento sobre la nota.','Tempo changes','Ritardando, accelerando and a tempo begin where indicated; they are not pitch or note-accent markings.')
 elif mode=='appoggiatura':
  add('Cómo se escribe','Una nota pequeña sin raya oblicua precede a la nota principal; puede unirse a ella con una ligadura corta.','Notation','A small unslashed note precedes the principal note; a short slur may join them.')
  add('Cómo suena aquí','La nota auxiliar ocupa la primera mitad de la duración de la principal y resuelve en ella. Ambas caben dentro del valor escrito, sin añadir un tiempo. Es la realización elegida para este modelo.','Sound in this model','The auxiliary takes the first half of the main note’s duration and resolves into it. Both fit within the written value without adding a beat. This is the chosen realization for this model.')
 elif mode=='acciaccatura':
  add('Cómo se escribe','Una sola nota pequeña, con una raya oblicua que cruza su plica, precede a la nota principal. La curva corta la conecta con esa nota.','Notation','A single small note with an oblique slash through its stem precedes the principal note. The short curve connects it to that note.')
  add('Cómo suena aquí','La nota pequeña suena muy brevemente y pasa enseguida a la principal. En este modelo toma una pequeña parte de su duración, sin añadir un tiempo.','Sound in this model','The small note sounds very briefly and moves immediately to the main note. Here it takes a small part of the main note’s duration without adding a beat.')
 elif mode=='tr':
  add('Cómo se escribe','El signo tr se coloca encima de la nota principal a la que pertenece.','Notation','The tr sign is placed above the main note it belongs to.')
  add('Cómo suena aquí','Alterna rápidamente la principal y su vecina superior. Este modelo empieza en la principal y conserva la duración escrita; el inicio y las alternancias pueden variar según el estilo.','Sound in this model','Rapidly alternates the main note and its upper neighbour. This model starts on the main note and preserves the written duration; the start and alternations vary by style.')
 elif mode=='mordent':
  add('Cómo se escribe','El signo ondulado con trazo vertical se coloca encima de la nota principal. Aquí identifica el mordente inferior.','Notation','The wavy sign with a vertical stroke sits above the main note. Here it identifies the lower mordent.')
  add('Cómo suena aquí','Principal, vecina inferior y regreso a la principal, en una sucesión breve dentro de su duración. La denominación histórica puede variar; este ejemplo declara su realización.','Sound in this model','Main note, lower neighbour and back to the main note, briefly within its duration. Historical terminology varies; this example states its realization.')
 elif mode=='upper_mordent':
  add('Cómo se escribe','Signo ondulado sin trazo vertical, encima de la nota principal.','Notation','A wavy sign without a vertical stroke, above the main note.')
  add('Cómo suena aquí','Principal, vecina superior y principal: sol–la–sol en este modelo. Es una alternancia breve, no las alternancias repetidas del trino.','Sound in this model','Main note, upper neighbour and main note: G–A–G here. One brief alternation, not the repeated alternations of a trill.')
 elif mode=='turn':
  add('Cómo se escribe','El signo del grupeto se coloca sobre la nota o entre notas; su posición puede cambiar el momento de ejecución.','Notation','The turn sign sits above a note or between notes; its position can change when it is performed.')
  add('Cómo suena aquí','Vecina superior, principal, vecina inferior y principal. Este ejemplo realiza las cuatro notas dentro de la duración de la nota señalada, sin añadir tiempos.','Sound in this model','Upper neighbour, main note, lower neighbour and main note. Here all four fit within the marked note’s duration without adding beats.')
 if not rows:return []
 def render(en):
  title='Placement guide' if en else 'Cómo se coloca este signo'
  out=f'<aside data-expression-placement="true"><strong>{title}</strong><table><tbody>'
  for a,b,c,d in rows:out+=f'<tr><th scope="row">{escape(c if en else a)}</th><td>{escape(d if en else b)}</td></tr>'
  if mode in ('appoggiatura','acciaccatura','tr','mordent','upper_mordent','turn'):return out+'</tbody></table></aside>'
  return out+'</tbody></table><small>'+('These are usual single-voice conventions. Other voices, instruments and collisions can require a different placement.' if en else 'Son criterios habituales para una voz. Otras voces, instrumentos y posibles cruces pueden requerir otra colocación.')+'</small></aside>'
 return [p(render(False),render(True))]
