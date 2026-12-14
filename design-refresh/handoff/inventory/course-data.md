# DB inventory — 2026-12-11

> Reference for implementing the course design refresh (see ../HANDOFF.md). It describes the app as it was
> when the design was drawn (commit f63cd8e; the app code has not changed on this branch since). Read-only notes:
> where they disagree with the code in front of you, the code wins.


81 courses. Only 5 have sections: 
- solfeo-aplicado "Solfeo Aplicado" (Theoretical, fundamentals, unpublished, Raffy Pérez): 12 sections, 50 classes, 0 items (content is code-defined: 12 modules / 149 classes)
- Son-timbal "Son Cubano Timbal" (Timbal, published, teacher Patricio "el chino" Diaz): 4 sections, 14 classes, 19 items
- bomba-timbal "Bomba Timbal" (published, Leo Garcia): 2 sections, 1 class, 8 items (+8 legacy lessons, 8 legacy modules)
- timba-timbal "Cuban Timba on Timbales" / "Timba Cubana en el Timbal" (published, Leo Garcia): 2 sections, 9 classes, 7 items
- timba-conga "Timba Conga" (published, Mauricio Upmann): 1 section, 1 class, 3 items (+4 legacy modules)
All other 76 courses: 0 sections (shells): Bass x11, Conga x12, Drums x5, Guitar x2, Minor Percussion x4, Piano x11, Timbal x7, Tres x2, Violin x2 published shells;
 9 "<Instrument> Fundamentals" unpublished (teacher "Latin Music Mastery"; timbal one is "Curso básico de técnica del timbal"); ~11 "… - Coming Soon"/"… - Próximamente" unpublished (instrument Various/null).
Instruments in courses: Theoretical, Timbal, Conga, Bass, Drums, Guitar, Minor Percussion, Piano, Tres, Violin, Various.

## Son Cubano Timbal (Son-timbal)
S0 "Curso Basico Tecnico" (EN Basic Technical Course) — 11 classes (all is_free=false):
 0 Conoce la plataforma y prepárate para aprender — VIDEO "Nuevo Video" (no video_url)
 1 "Basic Timbales Course" (no ES title) — no items
 2 Partes del Timbal, Montaje y Posición de Ejecución — no items
 3 Afinación del Timbal — no items
 4 Sonidos Basicos y combinaciones — no items
 5 Agarre de Baquetas, Rebote y Técnica Mano a Mano — no items
 6 Golpes Simples, Golpes Dobles y Redobles Básicos — no items
 7 Paradiddles y Rudimentos Fundamentales — no items
 8 "Acentosy Dinámicas" (DB typo) — no items
 9 Independencia y Coordinación de las Manos — no items
 10 "esarrollo de Redobles, Resistencia y Control de Velocidad" (DB typo) — no items
S1 "Fundamentos del Timbal en el Son" (EN "Fundamentals of the Timbal in SoN") — 3 classes:
 0 Introducción: El Timbal en el Son — 
    VIDEO "El timbal en el Son" (video) · VIDEO "Codex-Intro" (video, no ES) ·
    QUIZ "El origen del Son Cubano" (3 q) · QUIZ "La Importancia del Timbal" (4 q, rich) ·
    QUIZ "Sonidos principales de los timbales:" (10 q) · QUIZ "Partes de los timbales" (EN "Assemble your timbales", 1 q)
 1 Ritmo Básico del Timbal en el Son — 
    VIDEO "Ritmo Básico en el Son Cubano" (video, rich, 11 score sections) · VIDEO "Codex-Ritmo_basico" (ord1) · VIDEO "Codex-Ritmo_Basico" (ord1) ·
    EXERCISE "Cascara Mano derecha" (EN "Cáscara – Right Hand"; video+exercise video+score; 1 section; 6 backing tracks; id f7fee0dd) ·
    EXERCISE "Cascara - Mano derecha Rapido" (EN "Cáscara – Right Hand - Faster"; rich; score; 1 section; 7 tracks; id dba5d44e) ·
    EXERCISE "Cascara Paso a Paso" (EN "Cáscara: Step by Step"; video only; id ddc2fad9) ·
    EXERCISE "Relleno de la Cáscara – Mano Izquierda" (EN "Cáscara Fill – Left Hand"; video+ex video+score; 2 sections; 7 tracks; id 19d7db0f) ·
    QUIZ "New Quiz" (4 q, no ES; id a35f0df7) · JAM_SESSION "Conociendo el Genero" (EN "Getting to Know the Genre"; id e8c8b27c)
 3 Variaciones del Ritmo de Cáscara — VIDEO "La Cáscara y sus Variaciones" · VIDEO "Codex-Variaciones" · EXERCISE "New Exercise" (id 8965d41a = local preview "Cáscara con Sobao Simple"; video only)
S2, S3: (titles to query) no classes

## Bomba Timbal
S0 "Módulo 1" → class "Lecciones" (EN Lessons): 8 VIDEO items, none has video_url, durations (s): 
 Introducción a los Ritmos de Bomba 720 · Patrón Básico de Sicá 900 · Variaciones de Sicá 1080 · Patrón Yubá 900 · Patrón Cuembé 960 · Patrones de Campana y Cáscara 840 · Práctica con el Conjunto Completo 1500 · Tocar con los Bailadores 1200
S1: (title to query) empty

## Timba Cubana en el Timbal (timba-timbal)
S0 "Módulo 1" — 9 classes:
 0 Ritmo básico de la cáscara (mano derecha) — VIDEO "Nuevo Video" (soundslice only) · EXERCISE "Nuevo Ejercicio" x2 (no media) · QUIZ "Nuevo Cuestionario" (0 q)
 1 Ritmo básico de la cáscara (mano izquierda) — VIDEO "Nuevo Video" (soundslice only)
 2 Ritmo básico de la cáscara (dos manos) — VIDEO (soundslice only)
 3 Variaciones de la cáscara — VIDEO (soundslice only)
 4 Introducción al Jam Block en el Timbal — none
 5 Clave de Son — none
 6 Introducción al Jam Block con la clave de Guaguancó — none
 7 Introducción de las campanas al Timbal — none
 8 Introducción al Platillo en el Timbal — none
S1: (title to query) empty

## Timba Conga
S0 "Contenido Principal" (EN Main Content) → class "Lecciones": VIDEO "Partes de la Tumbadora y Afinación" (video, soundslice, 1 score section) · VIDEO "Introducción a las Tumbadoras" (no video) · VIDEO "Nuevo Video" (video, 1 score section)

## Sections (all 21)
- bomba-timbal: "Módulo 1" (1 class) · "Módulo 2" (0)
- Son-timbal: "Curso Basico Tecnico" (11) · "Fundamentos del Timbal en el Son" (3) · "Ampliando el Lenguaje Musical" (0) · "Aplicando lo Aprendido" (0)
   descriptions exist (ES), e.g. S0 "Curso básico técnico / En este módulo conocerás el timbal y desarrollarás las bases técnicas para comenzar a tocarlo. Aprenderás sus partes, montaje, afinación y …"
- timba-conga: "Contenido Principal" (1) [descr "Módulo predeterminado creado durante la migración"]
- timba-timbal: "Módulo 1" (9) [descr "Lenguaje de Cáscara"] · "Módulo 2" (0) [descr "Expansión del Set: Campanas, Jam Block y Texturas"]
- solfeo-aplicado DB sections (classes in DB): 
  M1 "Módulo 1: Elementos de Rítmica" (1) · M2 "Módulo 2: Fórmula Rítmica Nº 1" (1) · M3 "Módulo 3: Fórmula rítmica Nº2" (4) · M4 "Módulo 4: Fórmula Rítmica Nº 3" (6) · M5 "Módulo 5: El Compás" (3) ·
  M6 "Módulo 6: Dictado melódico-rítmico y entonaciones a dos voces" (3) · M7 "Módulo 7: Fórmulas melódicas Nº7 y Nº 8 en la escala de La m" (8) ·
  M8 "Módulo 8: Fórmula rítmica Nº 6, división y subdivisión de la U.C y la U.T" (7) · M9 "Módulo 9: Entonación de las 2ª mayores y menores" (3) · M10 "Módulo 10: 4 competencias a dos voces" (1) · M11 "Módulo 11: El Tresillo" (8) · M12 "Módulo 12: Fórmulas Rítmicas combinadas" (5)
  (NOTE: these DB titles differ from the code-defined solfeo modules — check which drives the student sidebar)

## Quiz questions (22) — question_type values: multiple_choice, true_false, audio_choice, piece_placement
Quiz "El origen del Son Cubano" (3, all multiple_choice):
 1 ¿En qué zona de Cuba se originó el son cubano? — A. Occidental / B. Central / C. Oriental ✔ — expl: El son cubano se originó en la región oriental de Cuba a finales del siglo XIX, como resultado de la mezcla entre tradiciones musicales españolas y africanas.
 2 ¿Qué tradiciones culturales influyeron en el desarrollo del Son Cubano? — Mayormente Tradiciones Espanolas y Africanas entre otras ✔ / Tradiciones Francesa e Italiana / Tradiciones Musicales mejicanas y Brasilenas
 3 ¿Qué estilos musicales fueron fuertemente influenciados por el Son Cubano? — Reggae, música country y bluegrass. / Mambo, cha-cha-chá, y Latin jazz ✔ / Flamenco, tango, y  opera classica
Quiz "La Importancia del Timbal" (4):
 1 MC ¿De dónde proviene el timbal? — El djembe africano. / El timbal tiene sus raíces en los timpani europeos. ✔ / El tambor español. — expl: El timbal tiene sus raíces en los timpani europeos, que se usaban en orquestas y bandas durante el siglo XIX.
 2 MC ¿En qué géneros o conjuntos cubanos se establecieron primero con fuerza las pailas criollas? — Grupos de reguetón y hip-hop. / Bandas de songo y bandas de salsa. / Conjuntos de danzón y charanga. ✔
 3 TF En sus inicios, los timbales no formaban parte de la instrumentación tradicional del son cubano. — true — expl starts "✅ VERDADERO — Los primeros conjuntos de son, como el sexteto y el septeto, utilizaban principalmente bongó, claves y maracas…"
 4 TF El ritmo básico de cáscara del timbal proviene de patrones rítmicos asociados con el catá, un instrumento de percusión afrocubano con raíces africanas utilizado en tradiciones como la rumba. — true
Quiz "Sonidos principales de los timbales:" (10, all audio_choice, each has question audio; options text-only "optionMode":"text"):
 1 Que sonido de timbal es este? — Abierto Timbal Hembra ✔ / Abanico 7 golpes / Rim shot - Macho Timbale
 2 identifica que sonido de Abanico es 5,7,o 9? — abanico 7 golpes ✔ / Abanico 9 golpes / Abanico 5 golpes
 3 Que campana de timbal estas escuchando? — Campana de Cha cha cha ✔ / Contra Campana / Jam Block
 4 Que campana de timbal estas escuchando? — Campana de Mano / Campana de Cha Cha Cha / Contra Campana ✔
 5 Que sonido de timbal escuchas? — Platillo / Rim shot y platillo ✔ / Timbal Hembra y Platillo
 6 que sonido escuchas? — Jam Block ✔ / Baqueta cruzada / sonido de Codo
 7 Que combinacion de sonido escuchas? — timbal hembra y contra Campana ✔ / hembra y Macho abiertos / timbal hembra y Platillo
 8 Que combinacion escuchas? — hembra y campana de Mano ✔ / Timbal Hembra y Macho / Rim shot y Platillo
 9 Que sonido escuchas? — Sonido de Codo ✔ / presionado / Abierto
 10 Que Sonido escuchas? — Cascara ✔ / Abanico 7 golpes / Presionado
Quiz "Partes de los timbales" (1, piece_placement): "Ensambla tus timbales y ajústalos de la misma manera que los tiene tu instructor."
  background white, aspect 1, one layer image (stand) ; pieces (ES labels): Soporte para Campanas, Timbal Hembra, Timbal Macho, Jamblock, Campana de Cha-Cha, Platillo, Campana de Mano, (Contra Campana — EN only); tolerance 3
  expl: "Los timbales son instrumentos que se han popularizado en todo el mundo, y su configuración actual puede variar considerablemente de la manera en que originalmente se tocaban y se organizaban. …"
Quiz "New Quiz" (class Ritmo Básico; 4):
 1 MC En un compás de 4/4, ¿de cuántos compases se compone el ritmo básico de la cáscara? — 2 Compases ✔ / 4 Compases / 1 Compas — expl: El ritmo básico de la cáscara en el Son se ejecuta a lo largo de dos compases de 4/4.
 2 TF El patrón básico de la cáscara puede tocarse utilizando solamente la mano derecha. — true
 3 audio_choice ¿Este fragmento rítmico corresponde al primer o al segundo compás de la cáscara? — Primer Compas ✔ / (Second measure.)
 4 audio_choice same question — Segundo compas ✔ / Primer Compas

## Score sections (class_item_score_sections) — label, video window, score doc
VIDEO "Ritmo Básico en el Son Cubano" (11 sections; index gaps 2 and 8 missing): 
 0 "Ritmo Basico de la Cascara en el Son" 80.0–97.3 · 1 same 150.8–166.5 · 3 "Cascara_Var_Relleno" 203.4–223.4 · 4 "Cascara_Var_Relleno" 174.5–191.0 ·
 5 "Cascara_Relleno_LH" 223.9–244.6 · 6 same 245.0–261.5 · 7 same 261.7–277.0 · 9 "Ritmo Basico de la Cascara en el Son" 338.7–348.8 · 10 same 354.6–369.5 · 11 same 370.5–379.8 · 12 "Cascara_Relleno_LH" 401.8–412.6
 (all musicxml, composer null → default credit LMM; video length ≥ 412 s ≈ 6:53+)
EXERCISE "Cascara Mano derecha": 0 "Ritmo Basico de la Cascara en el Son" video 0.4–18.9
EXERCISE "Cascara - Mano derecha Rapido": 0 "Ritmo Basico de la Cascara en el Son" (no video window; composer placeholder "Composer / arranger")
EXERCISE "Relleno de la Cáscara – Mano Izquierda": 3 "Cascara Relleno -Acentos" 82.4–104.0 · 4 "Relleno Mano Izq Cascara" (no window)
VIDEO (timba-conga) "Nuevo Video": score "Conjunto Timba 3:2" ; VIDEO "Partes de la Tumbadora y Afinación": score "Partes de la Tumbadora y Afinacion" (native)

## Backing tracks (labels as authored, gain)
"Cascara Mano derecha" (6): Guiro - 120  BPM · Bongo - 120  BPM · Conga - 120  BPM · Bass - 120  BPM · Tres Cubano - 120 BPM_1 (0.55) · Piano - 120 BPM (0.55)
"Cascara - Mano derecha Rapido" (7): Bongo  - 151BPM · Bass   - 151 BPM · Clave  - 1151 BPM (authoring typo) · Conga   - 151 BPM · Guiro   - 151 BPM · Tres Cubano - 151 BPM · Piano - 151 BPM
"Relleno de la Cáscara – Mano Izquierda" (7): Guiro   - 100 BPM · Bongo  - 100 BPM · Conga   - 100 BPM · Bass   - 100 BPM · Tres Cubano - 100 BPM · Piano - 100 BPM · Clave  - 100 BPM
 columns: label, audio_url, order_index, timeline_start_seconds, trim_in/out_seconds, source_duration_seconds, position_qn, time_map_id, gain

## Courses (cards)
- Son Cubano Timbal — style "Son Cubano", instrument Timbal, teacher Patricio "el chino" Diaz, thumbnail yes. descr ES: "Desarrolla tu técnica de timbal con patrones auténticos, cáscara, trabajo de campana y remates. Aprende a liderar la sección rítmica con autoridad."
- Timba Cubana en el Timbal — style Timba, teacher Leo Garcia (same descr)
- Bomba Timbal — style Bomba, teacher Leo Garcia (same descr)
- Timba Conga — style Timba, teacher Mauricio Upmann. descr: "Explora patrones, tonos y técnicas auténticas de la conga. Domina los ritmos fundamentales y aprende a guiar al conjunto con confianza."
- Solfeo Aplicado — no title_es/description in DB; teacher Raffy Pérez; no thumb

## Item texts (description_es) — real copy to use
VIDEO "El timbal en el Son" (subtitles: en,pt,fr,it,ja,zh,es,de,nl):
 "Bienvenidos a este curso para aprender a tocar Son Cubano en el timbal.

 El Son Cubano es uno de los géneros más importantes de la música latinoamericana y la base de muchos estilos modernos. Se originó en el oriente de Cuba a finales del siglo XIX, fusionando la armonía y los instrumentos de cuerda de tradición española con los ritmos, la percusión y el concepto de la clave de raíz africana.

 Durante las primeras décadas del siglo XX, el Son se extendió por toda Cuba y se convirtió en uno de los estilos musicales más influyentes del país, contribuyendo al desarrollo de géneros como el mambo, el cha-cha-chá, el jazz latino y lo que más tarde se conocería internacionalmente como salsa.

 Hoy en día, el Son Cubano continúa siendo una parte esencial de la cultura musical cubana y una referencia fundamental para comprender la evolución de la música latina en todo el mundo.

 Bienvenidos a su próxima lección."
VIDEO "Ritmo Básico en el Son Cubano" (subtitles: en,es,pt,fr,it,de,ja,zh; trim_out 440.2 s ≈ 7:20):
 descr: "Esta lección presenta el ritmo básico del timbal en el Son cubano y su importancia para sostener el groove, mantener la estabilidad rítmica y conectar la percusión con el conjunto."
 rich notes ES (2 paragraphs): "En esta lección, los estudiantes aprenderán el papel fundamental del timbal en el son cubano. Aunque el timbal no formaba parte del son tradicional en sus orígenes, posteriormente se incorporó para brindar apoyo rítmico, acompañar al conjunto y crear llamadas musicales que facilitan la transición entre las distintas secciones de una canción."
   "También conocerán el ritmo básico de cáscara en el timbal, su conexión con el catá afrocubano de la tradición de la rumba y cómo se adapta este patrón a los costados de las pailas. La lección también aborda variaciones básicas y el relleno de la mano izquierda que aporta al ritmo su carácter tradicional de son."
VIDEO "La Cáscara y sus Variaciones": "…En esta lección se estudia la cáscara como uno de los patrones rítmicos fundamentales del timbal, explorando su estructura básica y algunas de sus principales variaciones dentro del Son. A partir del patrón principal, se incorporan diferentes recursos y formas de acompañamiento, como el fondeo, los rellenos y otras combinaciones que permiten adaptar la cáscara a distintos momentos de la música. / El objetivo es comprender cómo un mismo patrón puede desarrollarse y transformarse sin perder su función rítmica, aportando movimiento, variedad y musicalidad al acompañamiento del timbal."
EXERCISE "Cascara Mano derecha" (anchor 5.35 s): "En este ejercicio se enseña la mano derecha de la cáscara en el Son, enfocándose en el patrón básico, los acentos y la correcta distribución de los golpes para lograr el fraseo tradicional del género."
EXERCISE "Cascara - Mano derecha Rapido" (anchor 7.53): same description
EXERCISE "Cascara Paso a Paso": "Aprende la cáscara paso a paso: un patrón rítmico de dos compases en 4/4. Trabajaremos cada compás por separado, identificando sus acentos y practicando su ejecución, para después unirlos y tocar el patrón completo con precisión y fluidez."
EXERCISE "Relleno de la Cáscara – Mano Izquierda" (anchor 3.33): "Este ejercicio incorpora la mano izquierda al ritmo básico de cáscara, añadiendo un relleno complementario que aporta mayor movimiento, balance y textura rítmica, mientras se mantiene el patrón original de la cáscara."
QUIZ "New Quiz": "El ritmo básico de la cáscara en el Son se ejecuta a lo largo de dos compases de 4/4. Comienza aprendiendo el patrón de la mano derecha, ya que esta lleva la estructura rítmica principal. Una vez que la mano derecha se sienta firme y constante, agrega la mano izquierda, que realiza los rellenos y notas de apoyo alrededor del patrón principal. Practica ambas manos lentamente al principio, asegurándote de mantener el ritmo estable y conectado con la clave."
QUIZ "El origen del Son Cubano": "El son cubano se originó en la región oriental de Cuba a finales del siglo XIX, como resultado de la mezcla entre tradiciones musicales españolas y africanas."
QUIZ "La Importancia del Timbal": "La historia del timbal en el Son / En los primeros años del desarrollo del Son Cubano, el timbal no formaba parte de la instrumentación original. Los grupos tradicionales de Son utilizaban principalmente instrumentos como el tres, la guitarra, el bongó, las maracas, las claves y bajos como la marímbula o la botija. …"
QUIZ "Sonidos principales de los timbales:": "Sonidos principales de los timbales: / Tono abierto / Rimshot / Tono apagado / Tono muteado / Golpe de aro / Cross-stick / Cáscara / Sonido de campana / Cencerro"
QUIZ "Partes de los timbales": "Español: Hoy en día, el timbal es un instrumento muy personalizable y cada músico puede diseñar su formato según su preferencia, estilo musical y necesidades de ejecución. Sin embargo, este es un formato estándar común para un timbalero derecho: Timbal Macho o Agudo de 14\", Timbal Hembra o Grave de 15\", Pailas o Tinas, Stand del Timbal, Bracket o Soporte para Campanas, Campana de Cha-Cha, Contracampana o Campana de Timbal, Campana de Bongocero o Campana de Mano, Jam Block, Platillo y Stand de Platillo."
JAM "Conociendo el Genero": "Familiarizarse con el Son ayuda a los estudiantes a comprender uno de los géneros fundamentales de la música cubana y latina. Desarrolla un mayor sentido del ritmo, la clave, el fraseo y el estilo musical, al mismo tiempo que les permite reconocer patrones y tradiciones que más adelante influyeron en géneros como la salsa y otras formas de música popular latina."
(timba-conga) VIDEO "Introducción a las Tumbadoras": "En esta lección comenzamos a conocer el instrumento que será el corazón de nuestro estudio rítmico dentro de la timba y la música cubana contemporánea: la tumbadora, también conocida como conga. Antes de aprender patrones, variaciones o recursos interpretativos, es fundamental comprender el instrume…"
All items: quiz_settings = {} ; play_count_in_bars = 1 ; play_preroll = true ; bpm null (BPM lives in the score/time map; backing tracks say 120 / 151 / 100 BPM)

## Real cáscara score ("Ritmo Basico de la Cascara en el Son", musicxml, 4/4, percussion clef)
track: instrument "perc-timbal", displayName "Cáscara timbal", defaultView "staff"; every note: notehead "plus", strokeId "cascara", staffLine "a/4" (one line position)
M1: quarter, quarter, eighth, quarter, eighth            → hits on eighth-slots 0,2,4,5,7   (x.x.xx.x)
M2: quarter, eighth, eighth, eighth REST, quarter, eighth → hits on eighth-slots 0,2,3,5,7   (x.xx.x.x)
Tempos: exercise "Cascara Mano derecha" score = 21 measures at 120 BPM (composer "LMM", parsed_score.videoCoaching = "cascara-v1" preset, tempoMarksConfirmed true); "Rapido" = 151 BPM; a 2-bar variant doc has tempo 100.
Other score titles in the library: Cascara Relleno -Acentos · Cascara_Relleno_LH · Cascara_Var_Relleno · Cascara_Son_Acentos · Relleno Mano Izq Cascara · Cascara Timba · Cascara Timbal 2-3_120bpm · Conjunto Timba 3:2 · Historia del Timbal (native) · Introducción del Timbal en el Son (native) · Partes de la Tumbadora y Afinacion (native)
