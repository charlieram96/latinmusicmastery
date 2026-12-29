<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Platform visual rules
- Course sequence navigation always shows the previous destination on the left, the current class/activity in the center, and the next destination on the right, using the same ordered classes as the sidebar in editor and student views. Within a class follow lesson, individual exercises, quiz, and any authored jam; then the next class. From the lesson, Previous opens the preceding class. Keep internal lesson page controls inside the lesson, separate from this course navigation.
- Watch and Exercise/PlaySense are independent: each owns its video, score, BPM and synchronization. Watch sections must render even without a graded exercise score; never borrow the graded score/video as a Watch fallback. A score editor auditions its own click grid, not the separate video-level metronome.
- Keep synchronization anchor actions together in the shared left inspector, immediately below “Place score at playhead”, in Watch, Exercise and Jam authoring. Do not put anchor placement in the transport tempo menu. Preserve the authored click anchor in previews and student playback.
- Every user-facing video player must expose mouse/touch click-and-drag seeking (and keyboard access), in both authoring and student views. Preserve playback/paused state when seeking and update annotations, round counters and synchronized score from the resulting media time. Decorative background loops and hidden clock media use their owning surface's controls rather than redundant native controls.
- Treat the user's general UI instructions as platform-wide requirements: implement them in shared components and check equivalent desktop/mobile, admin/student and preview surfaces. Do not restrict a general correction to the screenshot or one instrument; keep content-specific timing and geometry scoped to the appropriate content.
- Keep the shared language selector accessible in every application shell, including admin/PlaySense on desktop and mobile; new player views must retain access to it and follow the platform locale.
- Apply the same score heading to lessons, exercises, jam sessions and previews: centered title at the top; instrument/rhythm metadata on the left and composer/credit (default LMM) on the right; BPM immediately above the staff at the left, below the metadata.
- Every app-owned video surface uses the shared VideoWatermark at its lower right, scaled with the visible video picture (excluding letterbox/pillarbox bars), with subtle transparency and brand-colored glow. Preserve the supplied logo and keep branding non-interactive and clear of playback controls.
- Action controls use the established LMM brand colors.

- Keep the selected language consistent across server-rendered course content and client controls. Use authored language variants for descriptions and rich notes; never silently show English notes in Spanish mode. Preserve both variants when editing.

- Keep the floating score playback palette horizontal and rectangular (wide and low), with its own width rather than the narrow symbol-palette width. Keep time, measure, beat and BPM on one row when space allows.

- Keep each control label immediately beside its input or selector. Do not separate labels and their controls across a wide panel with justify-between. Keep related action buttons next to the fields they act on.

## Exercise video presentation (user preference)
- The user-supplied Watch opening template is `public/local-course-assets/templates/watch-logo-intro.mp4` (2.869542 seconds). Use it before exercise Watch videos; do not add it to PlaySense graded playback. Before prepending it, check for an existing intro and preserve score/video synchronization by accounting for the added duration.
- Treat these as a flexible creative direction, not identical effects/copy/timing for every video. Adapt tips, animations, technique markers and repetition counts to the particular exercise. The shared presentation principles are: show the exercise title before the preparation countdown, concise tips for precision/timing/control during playback, a clear last-round notice at the start of the actual final round, and a motivating completion card.
- Use established brand colors, modern restrained animations, the shared VideoWatermark, reduced-motion support, and controls for pausing/replaying and hiding technique annotations. Keep guidance out of the hands and playback controls.
- Technique arrows must be authored for the particular video, hand and timing; never apply the Sobao hand marker to unrelated instruments. Completion encouragement is not a measured performance grade.
- The initial local preview is “Cáscara con Sobao Simple”, class item 8965d41a-569b-4295-a449-afbcbbcb4fad, with left-hand Sobao guidance. This video contains five rounds, each two 4/4 measures; count rounds within the video using BPM and the confirmed first-beat anchor, without replaying the clip between rounds. Do not add a score until the user supplies it.
- Keep coaching cards brief with gaps between them. Do not stack a hand-technique label with a competing coaching card; keep picture-in-picture views unobstructed. Hide or relocate the round counter when a camera composition needs that space. Check camera cuts before timing technique arrows.

- For student-facing changes, complete and verify the same flow in the local student view as well as the authoring view before calling the work done. Share playback/effects logic and authored settings between the two; an editor-only preview does not complete a student-facing change. Keep work local unless publishing is explicitly requested.

## Unified LMM lesson presentation
- Keep the platform unified across instruments, theory, editor previews and student lessons. Reuse shared lesson frames, transport, settings/setup, language and theme controls; do not build reduced standalone versions.
- For exercise intro and completion graphics, retain the actual Ritmo básico de la cáscara template (`CoachingCard` and `cascara-video-coaching.css`). For lesson video overlays, use the approved Codex-Intro reference presentation described below. Preserve the logo aspect ratio and fill the entire assigned stage background.
- Place Video, Quiz, Exercise and Jam Session elements above lesson content and community/comments below. Use local-only storage for local drafts.
- Historical details use an adjacent image button, a locally stored documentary image and internal provenance/license metadata. Do not fabricate portraits or describe later depictions as photographs.
- These requirements apply to every existing and future class; do not wait for the user to repeat them per lesson. Reuse shared implementations rather than making per-class copies.
- Keep lesson videos and interactive explanations separate from practice: finish with a motivating completion card, then offer explicit Previous and Next: Exercise navigation. Never include exercise questions or answer reviews in the lesson video, and never advance automatically into practice.
- All question-based exercises use the existing QuizRunner in Exercise mode, shared grading engine, answer feedback sounds (respecting the sound preference), percentage score, correct/incorrect answer review, retry and next-part navigation. They remain Exercise items, not Quiz items. Performance exercises retain their established measured scoring; do not invent grades from completion alone.
- Use the shared content-sized frame for document lessons so all text, diagrams and navigation remain accessible on desktop/mobile and in admin/student previews.
- Authored pitched sounds must derive from named notes with explicit octave via the tested conversion in lib/solfeo/notes.ts (Tonal), preserving enharmonic spelling and accidental meaning. Verify staff-position mappings independently, including sharps, flats, double accidentals and octave crossings; never reuse line pitches for spaces.

## Approved lesson video layers (2026-10-10)
- Apply the approved Codex-Intro/reference-video concept across classes: reusable instructor/title banners and synchronized explanatory layers, rendered separately from the original video. Reuse `ReferencePresentationCue` and `LessonPresentationOverlay` rather than duplicating implementations.
- Author each video's copy, graphics, entrances and exits from its actual content and narration. Use timelines, genre labels, arrows or other explanations only where appropriate; never copy Codex-Intro names, dates, genres or timestamps into unrelated lessons. Inspect camera cuts and existing embedded graphics to avoid duplication or obscuring the instructor, hands or picture-in-picture.
- Keep layers synchronized to media time during playback, pause, seeking and replay, with reduced-motion support and a hide/show control. Keep transport clear of banners, preserve shared branding and language support, and verify student/editor and desktop/mobile views.
- This is the approved direction for existing and future classes; approving the template does not mean all videos have already been individually authored. Continue local-only work until publishing is explicitly requested.
- Preserve every uploaded Codex video exactly: no copied intro, cuts, padding, audio replacement or duration changes. Adapt overlays and score timing to the uploaded media clock using verified intermediate anchors. Keep changes local unless publishing is requested.

- When an instructor counts aloud, add editable number overlays synchronized to the actual spoken counts. Author timings per video; do not run a continuous counter during silent demonstrations or mistake numbers mentioned in explanations for counting.

## Whole-section tempo (user requirement)
- Changing BPM in the left score sidebar applies that BPM to every measure and staff of the current score/section, including repeats. Clear earlier per-measure tempo marks and playback overrides so they cannot silently change the click later. Keep this behavior shared by Watch, Exercise, authoring and student playback, with undo support.

- Quantization controls must stay available after applying an adjustment, with visible undo independent of the current selection and repeated undo within the editor session. Keep the options open so users can compare grids and strengths.
- Every score section closes with a double/final bar (repeat endings retain their notation). Barline choices from the symbol palette must render in the synchronized editor as well as the score/player views.

## Undo/Redo contract
- All editing surfaces must use chronological transactions: Undo restores the immediately preceding edit; Redo reapplies that same edit. A new edit after Undo clears the redo branch. Never silently prefer notation history over a more recent timing, Flex, quantization or settings edit.
- A compound edit must restore its score and timing together, flush pending gestures before undo, and preserve the document history when switching Studio views in the current session. Keep text-field native undo intact. Do not claim universal undo for server deletions or uploads without implementing and testing their inverse operations.

- Newly inserted measures, before or after existing/imported bars, must use the same editing and history paths as existing measures. Open accepted blank insertions ready for note/rest entry; keep blank measures selectable and reopenable in both page and synchronized staff views.

- All score editing controls (including before/after measure insertion, selectors, palettes and portalled popovers) must preserve score selection during pointerdown. Use the shared toolbar or data-score-preserve-selection boundary; regression tests must simulate pointerdown before click, since click-only tests miss layout shifts that swallow clicks. Apply this across instruments, Watch/Exercise and page/sync editors.

## Infantil: respuesta visual al aprendizaje
- En el mundo infantil, cada acierto evaluado en lecciones, ejercicios y quizzes activa una celebración breve: Corcheita salta, el sol irradia y aparecen fuegos artificiales. Adaptar las celebraciones al ambiente temático de la actividad. Debe contrastar con el movimiento suave del estado normal.
- Ante una respuesta incorrecta, Corcheita muestra tristeza suave y lágrimas blancas en ambos ojos, junto con una pista amable y la oportunidad de reintentar. Compartir estas reacciones entre alumno y autor, respetando pausa de animaciones y movimiento reducido; no celebrar como acierto la simple exploración de una nota.

- Solfeo Infantil Aplicado: aplicar el sistema infantil compartido a los 12 módulos y sus 149 clases, también portadas, prácticas y evaluaciones. Variar los ambientes por tema (océano con plantas y burbujas, cosmos con planetas/constelaciones, bosques, montañas/nieve, islas/ríos y dinosaurios para el ritmo). Mantener partituras, audios, traducciones y acceso al material completo; las reacciones negativas deben ser suaves y acompañarse de pistas.

## Solfeo infantil: explicaciones visibles
- Cada explicación infantil debe apoyarse en una demostración, figura manipulable o juego relacionado con el concepto; no dejar páginas de texto como única experiencia.
- Para demostrar línea frente a espacio, usar frutas u objetos redondos como cabezas de notas, separados horizontalmente. El trazo cruza el centro en una línea; en un espacio el objeto queda entre dos líneas. Nunca usar animales como blancos de flechas.

## Eliminación de medios
- Cuando el usuario elimine o reemplace un medio y pida retirarlo, eliminar también sus copias locales obsoletas y referencias de sustitución, salvo que solicite conservarlas. Nunca restaurar automáticamente un video eliminado desde una copia de prueba. Conservar por separado las capas y configuraciones que el usuario pida reutilizar.

## Presentación de cada ejercicio
- Todo ejercicio nuevo debe incluir la presentación inicial compartida (`LessonStartCard` / `ExerciseVideoGuidance`), con título propio, una indicación breve pertinente y botón «Comenzar». También aplica a ejercicios de observación o canto sin partitura ni PlaySense evaluado. Verificar la misma presentación en alumno y autor, sin modificar la duración ni los tiempos del video.

- Todos los ejercicios del curso de timbal, incluidos los de solo video, observación o canto sin partitura, usan el aula compartida de `TimbalTheater` / `TheaterVideoSlot` en modo infantil: fondo, niños y contenido dentro de la pizarra. No omitir el aula en rutas de reproducción sin PlaySense.

- Los cambios funcionales de estructura se comparten entre Mundo Clásico y Mundo Infantil, en todos los cursos y actividades. La barra inferior de acciones y navegación (Tu turno, Siguiente, Anterior y ubicación actual) debe poder ocultarse y volver a mostrarse en ambos mundos, sin reiniciar el contenido ni la reproducción.

- Todas las lecciones y ejercicios con video, incluidos reproductores de efectos y vistas previas, comparten TransportBar con reproducir/pausar, reiniciar, búsqueda por arrastre y teclado, velocidad, volumen y pantalla completa. Play debe funcionar desde la presentación inicial; la ausencia de partitura o de una guía específica no cambia el formato de controles.

- En vistas con video, integrar Siguiente/Tu turno en la barra de reproducción junto al metrónomo; no mostrar otra franja de estado/progreso ni lectura sintética del texto debajo. Conservar acciones de respuesta en quizzes y actividades, y narración en documentos sin reproductor. Aplicar en ambos mundos y todos los cursos.

- Referencia final de timbal suministrada el 2026-10-21: `lib/playsense-studio/__tests__/fixtures/timbal-final-legend.mxl` (18 golpes, Mauricio Upmann), con imagen y procedencia en `local-artifacts/timbal-final-legend/`. Consultarla al actualizar la leyenda compartida. Confirmación del usuario: mantener los golpes abiertos/cerrados y usar las figuras del MXL: abierto = óvalo hueco atravesado (compás 14); cerrado/presionado = círculo con cruz (compás 15), ambos en Fa4. Conservar la referencia anterior como prueba de compatibilidad de partituras existentes.

- Notación: colocar la indicación de compás (por ejemplo 4/4) delante del primer compás de cada ejemplo, sin repetirla en cada compás consecutivo. Separar los silencios de las notas de otras voces; en el sobao, bajar los silencios de negra de la voz inferior para evitar superposición con las corcheas.

- En las voces separadas de cáscara con sobao, los silencios de la mano derecha (anaranjados) van arriba, centrados en la zona superior del pentagrama; los de la izquierda (azules) van abajo. No bajar los silencios de ambas voces juntos. Conservar la cáscara de relleno en una sola voz con corcheas unidas según el MXL.

- Agrupar dos silencios de corchea consecutivos que ocupan un tiempo completo en un silencio de negra, en ambas voces. Conservar la corchea de silencio cuando comparte el tiempo con un golpe; no agrupar cruzando tiempos. Referencia aprobada: cáscara/sobao de Variaciones, `lib/playsense-studio/variaciones-staff.ts`, con reglas y fuentes en `local-artifacts/codex-variaciones/hand-coordination-authorship.json`. Reutilizar la notación, adaptando siempre los golpes y tiempos al video.

- Idioma del video: seleccionar por defecto la pista de audio disponible que coincida con el idioma de la aplicación, también al cambiarlo durante la lección. Conservar el video original como reloj maestro para partituras, capas, búsqueda y velocidad. Si falta o falla el doblaje, mantener el original; no usar una muestra parcial como pista de una lección completa.

- Doblajes de lecciones musicales: sustituir únicamente la voz y conservar el acompañamiento original a su nivel, sin normalización ni compresión global. Usar el audio original directamente en demostraciones sin voz; verificar sincronía, picos y comparación de muestras. Cuando se superponen voz e instrumento, documentar las limitaciones de separación y no afirmar identidad perfecta.

## Course frame proportions (all instruments, classic and kids)
- Distribute lesson/activity tabs in equal-width columns across their own full-width row, regardless of the number of activities. Apply the same structure in the general course editor, previews and student views.
- Keep Previous / Current / Next course navigation in a persistent bottom row outside the scrolling lesson content. Size the frame to the available viewport so the entire navigation remains visible; comments belong after the initial lesson frame and are reached by scrolling. Preserve media proportions and access to long lesson content, mobile controls and language settings.
- Activity tabs use a light shared strip: chevron separators, brand-colored active text and an underline; no filled active rectangle. Keep the same treatment in authoring, student and children's views.
- Keep the bottom course navigation compact: show destination titles with chevrons, without visible “Previous”, “Next” or “You are here” labels. Its center shows only the active activity label (Lesson, Exercise N, Quiz, Jam), synchronized with the top tabs in both directions. Preserve descriptive accessible labels and class-boundary navigation.

## Referencia de notación musical guardada
- SMuFL (Standard Music Font Layout), referencia solicitada por el usuario para futuros trabajos de notación: https://smufl.formats.music/latest/
- Tabla de cabezas de notas: https://smufl.formats.music/latest/tables/noteheads.html
- Consultar esta referencia al revisar las formas de los símbolos musicales. Distinguir `noteheadWhole` (redonda), `noteheadHalf` (blanca) y `noteheadBlack` (cabeza rellena); no aplicar la misma inclinación a todas las figuras. SMuFL normaliza nombres y ubicaciones de glifos; no sustituye un tratado completo de escritura musical.

## Solfeo: rutinas y evaluación (2026-11-11)
- En Solfeo Aplicado, tanto clásico como infantil, los ejercicios son rutinas de seguimiento, trazado, lectura, escucha e interpretación. Las preguntas y respuestas evaluadas pertenecen al Quiz, no a un cuestionario adicional dentro de Ejercicio. Esta preferencia específica prevalece sobre la regla genérica de ejercicios basados en preguntas.
- Mantener esta separación en las 149 clases y en autor/alumno. Usar la política compartida de `lib/solfeo/practice-policy.ts`; conservar preguntas, traducciones y medios al trasladarlos al Quiz.

## Escritura digital en Solfeo
- Registro de lectura en clave de sol: conservar el registro actual de las escalas, con límite grave La3/La♭3. Los arpegios tienen registro independiente: pueden bajar hasta Sol3/Sol♭3; preferir modelos que no superen Do6 (segunda línea adicional superior). Trasponer el modelo completo, nunca notas aisladas. Si una progresión completa no cabe entre ambos límites, conservarla completa y bajarla por octavas para respetar el límite superior, aunque empiece por debajo de Sol3 (preferencia confirmada del usuario). Aplicar conjuntamente a lecciones, ejercicios, quizzes y exámenes, con piano y audio en el mismo registro, en autor/alumno y ambos mundos. Reservar espacio propio para alteraciones y becuadros, dentro de su compás.
- Toda actividad que pida dibujar o escribir notación debe ofrecer una superficie interactiva con mouse y dedo, también en infantil y autoría. Reutilizar los trazos centrales: un óvalo, una línea de plica y una curva por corchete; nunca exigir repasar contornos interiores/exteriores ni usar papel.

- Reafirmación del usuario (2026-11-13): en todas las clases de Solfeo, Ejercicio contiene solo rutinas de práctica; toda pregunta, suma con respuesta evaluada o emparejamiento va a Quiz. Al trasladar preguntas, evitar duplicados y sustituir las actividades retiradas por rutinas digitales.

## Solfeo: reconocimiento auditivo con metrónomo
- Todas las preguntas auditivas y de reconocimiento ofrecen clic de metrónomo activado por defecto, con opción de desactivarlo. Compartir el reproductor entre clásico, infantil y vistas previas. Usar el BPM y los tiempos de pulso propios del audio; respetar pausas, reproducción, búsqueda y fin del clip. En reconocimiento de alturas, la opción de voz canta «la» para no revelar la nota.

- Todo audio de práctica o reconocimiento debe comenzar con cuenta previa audible y visible, antes del contenido musical, a su mismo tempo. Usar un compás de preparación con sus pulsos principales según la métrica del ejemplo, también en los quizzes. Evitar duplicar la cuenta previa grabada. Cancelar la preparación al detener, cambiar de actividad o desmontar el reproductor.

## Solfeo: selector de sonido (2026-12-11)
- El selector compartido muestra únicamente «Piano digital» y «Voz humana», sin el nombre de la cantante. La elección rige tanto la reproducción completa como las notas individuales del pentagrama y del teclado de cada ejemplo, con ratón, táctil o teclado. Al cambiar de opción, cancelar el audio en curso y el pendiente. Conservar aparte el metrónomo y la narración de instrucciones.

- Solfeo inicial (2.5): las rutinas melódicas alternan redondas, blancas, negras, corcheas y silencios, sin puntillos ni saltos mayores de tercera en esta etapa, y cierran en do. Reutilizar en quizzes el modelo de comparación entre partitura y audio digital con una sola discrepancia identificable por compás, metrónomo y cuatro tiempos de preparación; nunca revelar la discrepancia antes de responder.

- En todas las lecciones paginadas de Solfeo, el indicador «Página X / Y» abre el menú compartido de salto directo con números y títulos. Mantener Anterior/Siguiente, portada/cierre y páginas introductorias en el mismo orden en clásico, infantil, alumno y autor; usar títulos traducidos y acceso por teclado/táctil.

En todo Solfeo, iluminar en naranja la cabeza de cada nota que suena según el reloj del audio, también en repeticiones, acordes, lecturas y ejemplos auditivos con partitura. Conservar las cabezas huecas y limpiar el resaltado en silencios, preparación y parada.

## Solfeo: marcación visual sincronizada (2026-11-20)
- En toda demostración que muestre trazos de marcación o indique la unidad de tiempo, resaltar el indicador de cada tiempo con su clic, incluso durante notas sostenidas y silencios. Compartir este comportamiento en lecciones, ejercicios y demostraciones de evaluación, clásico/infantil y alumno/autor; no revelar respuestas de evaluaciones antes de comprobarlas.
- Reutilizar ConductingBeatGuide y el índice de pulso del reproductor. El resaltado sigue el reloj del audio, no los cambios de nota: una blanca con puntillo en 3/4 mantiene el sonido mientras se resaltan ↓, → y ↑. En 6/8 distinguir los dos tiempos principales y sus tres subdivisiones. Sin resaltado musical durante la cuenta previa; limpiar al detener, terminar o cambiar de ejemplo.
- Si se muestra la mano del director, recorrer las flechas y llegar al punto numerado con el clic usando el mismo reloj del audio (conductingPosition/getElapsed); nunca animarla a un lado con un temporizador independiente. Respetar ocultación y movimiento reducido.

## Solfeo: manual interactivo y notación nocturna
- Presentar las rutinas de Solfeo como manual interactivo: instrucciones y pentagramas debajo, con escucha y controles de audio sencillos. No usar paneles de video ni selector de distribución Video/Partitura o acceso PlaySense en estas rutinas. Compartir el formato entre clásico/infantil y autor/alumno.
- En modo nocturno, toda notación musical (notas, silencios, claves, cifras, barras y líneas del pentagrama) debe ser blanca. Usar los tokens compartidos de notación y `notationInk` para SVG importados; nunca conservar tintas negras fijas. Mantener los colores pedagógicos de reproducción, selección y evaluación. Verificar este contraste en lecciones, ejercicios, quizzes y vistas previas.

- Tamaño de pentagramas de Solfeo: usar `staffDisplayWidth` y un mínimo compartido de 12 px entre líneas en ejemplos y rutinas; evitar wrappers estrechos que miniaturicen las figuras. En móvil permitir desplazamiento horizontal. Reservar la cabecera fija para `[data-course-lesson-header]`, nunca aplicar `position: sticky` a todos los `header` del curso.

- Bloques de trazado: reutilizar `trace-layout.module.css` para centrar tarjetas individuales y filas incompletas, igualar el ancho del aviso y el tablero, separar selectores/indicaciones/tablero y centrar sus controles. Mantener etiquetas junto a los controles y permitir apilado en móvil. No reservar una columna vacía a la derecha de un único trazo.

- Los títulos del menú de clases mantienen una tipografía uniforme y legible (14 px); los nombres largos ocupan más líneas y aumentan la altura de la fila. No reducir automáticamente la letra para encajarlos en una altura fija. Aplicar en alumno y autor, clásico e infantil.

- En las rutinas de Solfeo, al intentar Terminar o Continuar con tareas pendientes, mostrar el aviso compartido de completar toda la rutina; en infantil lo acompaña la arañita. No avanzar ni perder los trazos. En marcación indicar los modelos pendientes de 2/4, 3/4, 4/4 y 6/8.

- Mantener la referencia digital Do4/C4 visible en todos los cursos, lecciones y actividades, alumno/autor y clásico/infantil, día/noche y pantalla completa. En clásico, mostrar un teclado de Do a Mi con Do4 marcado en naranja. En infantil, usar la estrella dorada. Ambos controles aparecen cerca del borde derecho, a un tercio de la altura de la ventana, y se pueden arrastrar. Usar el componente global ReferencePitch y la nota C4 de lib/solfeo/notes.ts; no duplicar controles por actividad ni usar voz humana.

- Los pentagramas de preguntas y quizzes comparten `QuestionImage` en infantil, clásico, autor y alumno. El tamaño estándar nunca debe ocultar la barra final fuera del marco en escritorio: ajustar el ancho al espacio disponible; en móvil conservar un mínimo legible con desplazamiento horizontal accesible. Comprobar el extremo derecho, no solo la presencia de la barra en el SVG.
- Cierres de Solfeo: las partituras SVG del manual y de los quizzes usan `withFinalBarlines` (`lib/solfeo/final-barline.ts`) para completar los cierres ausentes. Conservar barras dobles/finales y repeticiones ya escritas; verificar también que el cierre quede dentro del marco visible.
- Las líneas adicionales se centran en la cabeza real de la figura, no en el anclaje genérico de una negra. Para las redondas importadas, conservar `centerWholeNoteLedgers` en la notación compartida del manual y los quizzes; verificar el centrado geométrico y mantener los símbolos musicales originales.

- Solfeo, enunciados auditivos: indicar siempre la cifra de compás y la referencia de tiempos por compás cuando se pregunte por notas, pausas o compases de un ejemplo. Identificar el compás concreto que debe escucharse. Para escritura de alturas y figuras, reutilizar el pentagrama interactivo `StaffNoteInput`; no mostrar la nota-respuesta en el ejemplo incompleto ni exigir nombres con teclado cuando se evalúa escritura musical.

- Solfeo, regla general de espaciado: clave → armadura (si existe) → cifra de compás, compactadas a la izquierda. Sin armadura, la cifra sigue inmediatamente a la clave; nunca reservar un espacio vacío de armadura. Calcular su posición según la anchura real de la armadura en lecciones, ejercicios y quizzes, en ambos mundos y vistas.

## Solfeo: regla de contraste día/noche
- Todas las superficies de notación usan los tokens compartidos `--notation-paper`, `--notation-ink`, `--notation-border`, `--notation-guide` y `--notation-accent` de `app/globals.css`. Reutilizar `components/solfeo/notation-surface.module.css` para paneles de partituras, líneas y trazos; también en alumno, autor y mundo infantil.
- Noche: fondo oscuro y pentagramas, notas y nombres claros. Día: fondo claro y notación oscura. No fijar papel blanco ni tinta negra en paneles de notación o etiquetas SVG; usar `currentColor`. Conservar el naranja de reproducción y las guías pedagógicas. Las teclas de piano, documentos históricos y tarjetas beige/caramelo conservan sus colores propios.

## Solfeo: controles visibles de escucha
- Resaltar los controles de escucha, pestañas y desplegables con un borde anaranjado visible también en reposo, en día/noche y autor/alumno. Mantener foco visible y áreas táctiles cómodas. En los ejemplos de intervalos, cada modalidad (melódica ascendente, descendente y armónica) lleva su propio piano inmediatamente encima de su pentagrama; compactar espacios sin sacrificar legibilidad móvil.

- En los pianos de ejemplos de intervalos, el corchete inferior abarca el intervalo completo, de centro a centro de las teclas extremas, y muestra su distancia total en T y ST (por ejemplo T + ST, 2 T, 2 T + ST). Los arcos superiores muestran los semitonos individuales. No fragmentar el corchete total en tonos sueltos; conservar las guías por pasos de las lecciones de escalas.

## Modelos continuos de escalas (2026-11-25)
- Presentar ascenso y descenso en dos pentagramas próximos de un solo ejemplo, con una redonda centrada por compás de 4/4. Conservar las alteraciones dentro de su compás y alinear los indicadores a las notas. Separar todos los corchetes y arcos entre sí.
- Usar barra simple al final del ascenso y barra final solo al terminar el descenso; una única reproducción con cuenta previa recorre ambas direcciones. Después de ambos pentagramas, un solo piano desplegable de al menos dos octavas y el control de escucha al final. Mantener piano y pentagrama sincronizados.

## Solfeo: barras de agrupación desde 5.1 (2026-11-27)
- Desde Agrupación rítmica (5.1), usar barras de unión métricas para corcheas, semicorcheas, fusas y valores menores contiguos en lecciones, rutinas, quizzes y exámenes, autor/alumno y ambos mundos. Mantener corchetes individuales solo en notas aisladas o comparaciones explícitas de escrituras en la lección introductoria. No unir a través de silencios ni barras de compás; respetar tiempos simples, grupos ternarios de compases compuestos y agrupaciones irregulares escritas. Conservar grupos correctos ya autorizados (incluido 4 + 4 en 4/4).
- Reutilizar `scripts/solfeo/metric_beaming.py` al crear o regenerar diagramas posteriores a 5.1. Las anacrusas se agrupan según su posición real al final del compás incompleto. Cambiar solo la escritura: conservar alturas, duración, ligaduras, audio y sincronización.

## Duraciones en prácticas y evaluaciones
- En ejercicios, quizzes y exámenes, expresar duraciones fraccionarias con palabras o figuras musicales: «un tiempo y medio», «un tiempo y medio más un cuarto de tiempo». No mostrar opciones decimales como 1,5 o 1,75 ni mezclas como 1½. Reutilizar `duration-language.ts` en alumno/autor y ambos mundos; conservar IDs, respuestas correctas, cifras de compás y tiempos internos del audio. Esta restricción no cambia las explicaciones de las lecciones.

## Alcance de los quizzes de Solfeo
- Cada quiz evalúa únicamente el contenido enseñado en su propia lección. Los exámenes de módulo integran solo contenidos de ese módulo. No incorporar automáticamente preguntas heredadas de alturas, tonos o semitonos en clases de ritmo. Respetar `replaceLegacyQuiz` al cargar bancos para alumno/autor y ambos mundos.
- En las respuestas de duración, escribir también las cantidades enteras con palabras («dos») y cubrir el triple puntillo («un tiempo y medio más un cuarto de tiempo más un octavo de tiempo»). Conservar las cifras de compás y las relaciones de grupos especiales como notación musical.

## Tempo inicial de Solfeo
- En lecciones, ejercicios, dictados, quizzes y exámenes de ambos mundos, calcular el tempo por ejemplo con `lib/solfeo/course-tempo.ts`. Usar negra = 80 BPM si aparece al menos una fusa, semifusa, garrapatea, semigarrapatea o su silencio (denominador escrito de 32 en adelante). Para el resto usar negra = 100 BPM. En una misma página o partitura con varias reproducciones, evaluar cada una por separado. Mantener los cambios manuales del estudiante y los tempos propios de las demostraciones de pulso. Sincronizar cuenta previa, clic, audio y marcación sin modificar los tiempos fuente de las grabaciones.


## Separación visual de capas (regla general de edición)
- En toda la plataforma, reservar espacio entre textos, símbolos musicales, imágenes y guías pedagógicas para impedir superposiciones accidentales. Calcular las guías desde los límites reales de los elementos, incluidos los descendentes de las letras y los signos, no solo desde la posición de las notas. Las líneas discontinuas y las flechas deben quedar separadas de los matices y sus etiquetas.
- Aplicar estas correcciones en los componentes o generadores compartidos y comprobar alumno/autor, clásico/infantil y tamaños de pantalla. Conservar las conexiones intencionales de la notación (barras, ligaduras y reguladores); compactar sin sacrificar legibilidad ni recortar contenido.

## Articulaciones de Solfeo: colocación y coherencia
- En una voz, staccato y tenuto se sitúan normalmente del lado de la cabeza, opuesto a la plica; los puntos dentro del pentagrama ocupan espacios, no líneas. Si un punto aislado debe ir del lado de la plica, alinear con esa plica. Resolver grupos unidos y excepciones de portato de forma coherente.
- Las ligaduras de articulación van debajo con plicas ascendentes, arriba con descendentes o direcciones mezcladas. Calcular curva y flecha pedagógica con la misma geometría, dejando margen respecto de cabezas, plicas, barras y otros signos. No confundirlas con ligaduras de prolongación.
- Portato puede escribirse con puntos bajo ligadura: pequeñas separaciones suaves; legato conecta los sonidos sin huecos. No añadir puntos aislados fuera del grupo de portato por propagación automática. Mantener audio, explicación y signos de acuerdo.

## Flechas pedagógicas: anclaje al símbolo
- En todos los cursos, las flechas explicativas (trazo y punta) y sus rótulos usan el anaranjado de `--notation-accent` en ambos temas. En SVG, aplicar `annotation` de `components/solfeo/notation-surface.module.css` al grupo y dibujar con `currentColor`. Los signos de la partitura conservan la tinta musical. Aplicar también al crear o editar material para alumno y autor, clásico e infantil.
- Toda flecha explicativa debe anclarse al símbolo o palabra concreta que explica, reutilizando su posición real de grabado (incluidas notas de adorno, alteraciones, plicas y cambios de sistema). No usar la primera nota ni una altura fija como sustituto del destino.
- Dejar una separación pequeña y visible entre la punta y el contorno del símbolo, sin cruzar letras, notas, reguladores ni otras guías. Si no existe el símbolo de destino, no dibujar una flecha aislada. Mantener esta regla en tablas, partituras, ejemplos, ejercicios y quizzes, en alumno/autor y ambos mundos.

## Solfeo: trazado de signos y recorridos
- Introducir los ejemplos con un párrafo breve que explique el concepto, qué observar en la partitura y por qué importa. Después, guiar la lectura o la escucha paso a paso, con el texto en ambos idiomas.
- Reutilizar `MeterTraceBoard`, `symbol-tracing.ts` y `SymbolTracePractice` para signos de expresión, ornamentos, alteraciones, armaduras y repeticiones. Una rutina por clase reúne sus modelos en tarjetas del mismo tamaño; guías grises, trazos centrales anaranjados, mouse/dedo, borrar y repetir y aviso de tareas pendientes. No sustituirlo por contornos de glifos ni dibujos en papel.
- Mantener las ampliaciones locales con `scripts/solfeo/extend-symbol-writing.py` después de regenerar los libros; conservar ambas versiones e idiomas. Solo 7.6 añade trazado al quiz; 3.2, 5.1 y 5.2 lo añaden a ejercicios.
- Los modelos de recorrido comparten `RepeatRouteModel`: signos, orden de compases y audio deben coincidir. «Tacet la primera vez» significa silencio en esa pasada; tacet no significa omitir solamente un matiz.

- Cabezas huecas de redondas y blancas: usar interiores transparentes; no tapar con color de papel las líneas del pentagrama ni las adicionales, inferiores o superiores. La línea debe verse continua a través del interior, centrada en la cabeza. Aplicar en tablas, lecciones, ejercicios, quizzes y autoría, día/noche.

- En todos los modelos actuales y futuros de Solfeo con pentagrama y piano, tocar una cabeza con ratón, dedo o teclado debe reproducir su altura y octava reales, abrir el piano de referencia y resaltar a la vez esa cabeza y la tecla correspondiente durante el sonido. Respetar cambios de clave, voces, alteraciones y silencios.

## Publicación oficial y respaldo local
- Hasta que el usuario indique lo contrario, cada cambio solicitado al sitio debe quedar aplicado y verificado en localhost y publicado en LatinMusicMastery.com mediante el repositorio y despliegue oficiales. Esta instrucción constituye la autorización de publicación para esos cambios. Conservar la copia local como respaldo.

## Solfeo · audios y MIDI
- Conservar siempre un respaldo local del WAV original, MIDI con melodía y sílabas, MP3 de distribución y proyecto de canto cuando exista. Usar `scripts/solfeo/respaldar-audio.py` en `local-artifacts/solfeo-course/Respaldos/`. Organizar por módulo, lección, tipo de actividad (Clase, Ejercicio, Quiz o Examen), página y ejemplo. Identificar cada archivo por su ubicación en el curso y actualizar el índice. Conservar los originales fuera de la publicación.
- Usar las interpretaciones autorizadas de Aurielle y sus posiciones de escucha para todas las actividades de Solfeo. Respetar la altura, la octava y el nombre escrito de cada nota. Si el audio vocal no está disponible, ofrecer un reintento y conservar la elección. Mantener desactivadas las grabaciones antiguas y la voz de Katy.
