// The instrument courses exactly as they exist today: module, class and activity titles, order and
// counts come from the course database (read on 2026-12-11); the module split of Son Cubano Timbal,
// the kids classroom names and the exercise presentation titles come from the app code.
// Titles are kept as authored, including the ones still waiting for a Spanish title or a fix.

const V = (title, x = {}) => ({ type: 'VIDEO', title, ...x })
const E = (title, x = {}) => ({ type: 'EXERCISE', title, ...x })
const Q = (title, n, x = {}) => ({ type: 'QUIZ', title, questions: n, ...x })
const J = (title, x = {}) => ({ type: 'JAM_SESSION', title, ...x })

export const SON = {
  key: 'son', title: 'Son Cubano Timbal', style: 'Son Cubano', instrument: 'Timbal', icon: 'drum',
  teacher: 'Patricio "el chino" Diaz', initials: 'PD',
  modules: [
    { title: 'Introducción al curso y descripción general', caption: 'Tu espacio para descubrir la música', classes: [
      { title: 'Conoce la plataforma y prepárate para aprender', scene: 'La gran bienvenida', sub: 'Un teatro lleno de nuevos amigos.', items: [V('Nuevo Video', { media: 'none' })] },
    ] },
    { title: 'Curso básico técnico', caption: 'Cada gran ritmo empieza con una buena base', classes: [
      { title: 'Basic Timbales Course', scene: 'La isla del timbal', sub: 'Nuestra aventura musical comienza aquí.', items: [] },
      { title: 'Partes del Timbal, Montaje y Posición de Ejecución', scene: 'El taller musical', sub: 'Cada pieza tiene su lugar.', items: [] },
      { title: 'Afinación del Timbal', scene: 'El jardín de los sonidos', sub: 'Escucha cómo cambia el sonido.', items: [] },
      { title: 'Sonidos Basicos y combinaciones', scene: 'Colores que suenan', sub: 'Descubre y combina los sonidos.', items: [] },
      { title: 'Agarre de Baquetas, Rebote y Técnica Mano a Mano', scene: 'El bosque del rebote', sub: 'Manos relajadas, baquetas que rebotan.', items: [] },
      { title: 'Golpes Simples, Golpes Dobles y Redobles Básicos', scene: 'El tren de los golpes', sub: 'Un golpe, dos golpes: escucha el patrón.', items: [] },
      { title: 'Paradiddles y Rudimentos Fundamentales', scene: 'El laboratorio de patrones', sub: 'Descubre caminos para tus dos manos.', items: [] },
      { title: 'Acentosy Dinámicas', scene: 'El valle de los ecos', sub: 'Suave y fuerte: dale expresión al ritmo.', items: [] },
      { title: 'Independencia y Coordinación de las Manos', scene: 'Los puentes de las manos', sub: 'Dos manos que trabajan en equipo.', items: [] },
      { title: 'esarrollo de Redobles, Resistencia y Control de Velocidad', scene: 'El viaje de las estrellas', sub: 'Paso a paso, con claridad y control.', items: [] },
    ] },
    { title: 'Fundamentos del Timbal en el Son', caption: 'El pulso y las raíces del son', classes: [
      { title: 'Introducción: El Timbal en el Son', scene: 'Un viaje al corazón del son', sub: 'Escucha al maestro y descubre de dónde viene nuestro ritmo.', items: [
        V('El timbal en el Son'), Q('El origen del Son Cubano', 3), Q('La Importancia del Timbal', 4), Q('Sonidos principales de los timbales:', 10), Q('Partes de los timbales', 1),
      ] },
      { title: 'Ritmo Básico del Timbal en el Son', scene: 'El patio del ritmo', sub: 'Observa las manos del maestro y escucha el pulso del son.', items: [
        V('Ritmo Básico en el Son Cubano'), E('Cascara Mano derecha'), E('Cascara - Mano derecha Rapido'), E('Cascara Paso a Paso'), E('Relleno de la Cáscara – Mano Izquierda'), Q('New Quiz', 4), J('Conociendo el Genero'),
      ] },
      { title: 'Variaciones del Ritmo de Cáscara', scene: 'La fiesta de la cáscara', sub: 'Descubre cómo un ritmo puede tomar nuevos caminos.', items: [V('La Cáscara y sus Variaciones'), E('New Exercise')] },
    ] },
    { title: 'Ampliando el Lenguaje Musical', caption: 'Más sonidos, nuevas posibilidades', classes: [] },
    { title: 'Aplicando lo Aprendido', caption: 'Todo lo aprendido, ahora en tus manos', classes: [] },
  ],
}

export const TIMBA = {
  key: 'timba', title: 'Timba Cubana en el Timbal', style: 'Timba', instrument: 'Timbal', icon: 'drum',
  teacher: 'Leo Garcia', initials: 'LG',
  modules: [
    { title: 'Módulo 1', desc: 'Lenguaje de Cáscara', classes: [
      { title: 'Ritmo básico de la cáscara (mano derecha)', items: [V('Nuevo Video', { media: 'soundslice' }), E('Nuevo Ejercicio', { media: 'none' }), E('Nuevo Ejercicio', { media: 'none' }), Q('Nuevo Cuestionario', 0)] },
      { title: 'Ritmo básico de la cáscara (mano izquierda)', items: [V('Nuevo Video', { media: 'soundslice' })] },
      { title: 'Ritmo básico de la cáscara (dos manos)', items: [V('Nuevo Video', { media: 'soundslice' })] },
      { title: 'Variaciones de la cáscara', items: [V('Nuevo Video', { media: 'soundslice' })] },
      { title: 'Introducción al Jam Block en el Timbal', items: [] },
      { title: 'Clave de Son', items: [] },
      { title: 'Introducción al Jam Block con la clave de Guaguancó', items: [] },
      { title: 'Introducción de las campanas al Timbal', items: [] },
      { title: 'Introducción al Platillo en el Timbal', items: [] },
    ] },
    { title: 'Módulo 2', desc: 'Expansión del Set: Campanas, Jam Block y Texturas', classes: [] },
  ],
}

export const BOMBA = {
  key: 'bomba', title: 'Bomba Timbal', style: 'Bomba', instrument: 'Timbal', icon: 'drum',
  teacher: 'Leo Garcia', initials: 'LG',
  modules: [
    { title: 'Módulo 1', classes: [
      { title: 'Lecciones', items: [
        V('Introducción a los Ritmos de Bomba', { media: 'none', minutes: 12 }), V('Patrón Básico de Sicá', { media: 'none', minutes: 15 }), V('Variaciones de Sicá', { media: 'none', minutes: 18 }), V('Patrón Yubá', { media: 'none', minutes: 15 }),
        V('Patrón Cuembé', { media: 'none', minutes: 16 }), V('Patrones de Campana y Cáscara', { media: 'none', minutes: 14 }), V('Práctica con el Conjunto Completo', { media: 'none', minutes: 25 }), V('Tocar con los Bailadores', { media: 'none', minutes: 20 }),
      ] },
    ] },
    { title: 'Módulo 2', classes: [] },
  ],
}

export const CONGA = {
  key: 'conga', title: 'Timba Conga', style: 'Timba', instrument: 'Conga', icon: 'drum',
  teacher: 'Mauricio Upmann', initials: 'MU',
  modules: [
    { title: 'Contenido Principal', classes: [
      { title: 'Lecciones', items: [V('Partes de la Tumbadora y Afinación'), V('Introducción a las Tumbadoras', { media: 'none' }), V('Nuevo Video')] },
    ] },
  ],
}

export const COURSES = [SON, TIMBA, BOMBA, CONGA]

const BASE = { VIDEO: 'Lección', EXERCISE: 'Ejercicio', QUIZ: 'Cuestionario', JAM_SESSION: 'Jam Session' }
const KIND = { VIDEO: 'lesson', EXERCISE: 'exercise', QUIZ: 'quiz', JAM_SESSION: 'jam' }

/** The activity tabs of a class: one per item, in order; a number only when the type repeats
 *  (the app's partLabels rule). Exercise tabs carry the exercise title as a second line, and so
 *  does every tab whose type repeats, so "Cuestionario 3" or "Lección 5" also say what they are. */
export function tabsOf(cls, { done = 0 } = {}) {
  const totals = {}, seen = {}
  for (const it of cls.items) totals[it.type] = (totals[it.type] ?? 0) + 1
  return cls.items.map((it, i) => {
    seen[it.type] = (seen[it.type] ?? 0) + 1
    return { label: totals[it.type] > 1 ? `${BASE[it.type]} ${seen[it.type]}` : BASE[it.type], kind: KIND[it.type], sub: it.type === 'EXERCISE' || totals[it.type] > 1 ? it.title : null, title: it.title, done: i < done }
  })
}

/** Where a class sits: { course, m, c, module, cls, flat } with flat = every class of the course in order. */
export function locate(course, m, c) {
  const flat = course.modules.flatMap((mod, mi) => mod.classes.map((cls, ci) => ({ m: mi, c: ci, cls })))
  return { course, m, c, module: course.modules[m], cls: course.modules[m].classes[c], flat, at: flat.findIndex((x) => x.m === m && x.c === c) }
}

/** Previous / current / next of the course navigation for activity `i` of a class (the app's rule:
 *  inside a class "label · title"; at its edges the neighbouring class; at the ends of the course a fixed text). */
export function navOf(loc, i) {
  const t = tabsOf(loc.cls)
  const name = (k) => `${t[k].label} · ${t[k].title}`
  const prevCls = loc.flat[loc.at - 1]?.cls, nextCls = loc.flat[loc.at + 1]?.cls
  return {
    prev: i > 0 ? name(i - 1) : prevCls ? prevCls.title : 'Inicio del curso',
    current: t.length ? t[i].label : loc.cls.title,
    next: i < t.length - 1 ? name(i + 1) : nextCls ? nextCls.title : 'Fin del curso',
    steps: t.length, step: i,
    prevOff: i === 0 && !prevCls, nextOff: i >= t.length - 1 && !nextCls,
  }
}

// ---- real content used on the boards ----

// Presentation titles of the filmed Son exercises (lib/playsense-studio/exercise-video-guidance.ts).
export const GUIDANCE = {
  'Cascara Mano derecha': { title: 'Cáscara · Mano derecha', tips: ['Mantén el pulso estable', 'Busca un sonido uniforme'] },
  'Cascara - Mano derecha Rapido': { title: 'Cáscara · Mano derecha rápido', tips: ['Movimiento pequeño, mano relajada', 'Conserva la claridad al acelerar'] },
  'Cascara Paso a Paso': { title: 'Cáscara · Paso a paso', intro: 'Escucha, canta cada compás y une el patrón de la cáscara.', tips: [] },
  'Relleno de la Cáscara – Mano Izquierda': { title: 'Relleno de la cáscara · Mano izquierda', tips: ['Escucha dónde entra el relleno', 'Equilibra el sonido de ambas manos'] },
}

// Backing tracks of "Cascara Mano derecha", labels as authored.
export const TRACKS_120 = ['Guiro - 120  BPM', 'Bongo - 120  BPM', 'Conga - 120  BPM', 'Bass - 120  BPM', 'Tres Cubano - 120 BPM_1', 'Piano - 120 BPM']

// The eleven scored windows of the lesson "Ritmo Básico en el Son Cubano", as % of its 7:20
// (the video is trimmed at 440.2 s; windows in seconds: 80.0–97.3, 150.8–166.5, 174.5–191.0, …).
export const RITMO_SECTIONS = [[18.2, 22.1], [34.3, 37.8], [39.6, 43.4], [46.2, 50.7], [50.9, 55.6], [55.7, 59.4], [59.5, 62.9], [76.9, 79.2], [80.6, 84], [84.2, 86.3], [91.3, 93.7]]

// Quiz 3 of "Introducción: El Timbal en el Son": ten "listen and choose" questions, as authored.
export const QUIZ_SONIDOS = [
  { q: 'Que sonido de timbal es este?', options: ['Abierto Timbal Hembra', 'Abanico 7 golpes', 'Rim shot - Macho Timbale'], correct: 0 },
  { q: 'identifica que sonido de Abanico es 5,7,o 9?', options: ['abanico 7 golpes', 'Abanico 9 golpes', 'Abanico 5 golpes'], correct: 0 },
  { q: 'Que campana de timbal estas escuchando?', options: ['Campana de Cha cha cha', 'Contra Campana', 'Jam Block'], correct: 0 },
  { q: 'Que campana de timbal estas escuchando?', options: ['Campana de Mano', 'Campana de Cha Cha Cha', 'Contra Campana'], correct: 2 },
  { q: 'Que sonido de timbal escuchas?', options: ['Platillo', 'Rim shot y platillo', 'Timbal Hembra y Platillo'], correct: 1 },
  { q: 'que sonido escuchas?', options: ['Jam Block', 'Baqueta cruzada', 'sonido de Codo'], correct: 0 },
  { q: 'Que combinacion de sonido escuchas?', options: ['timbal hembra y contra Campana', 'hembra y Macho abiertos', 'timbal hembra y Platillo'], correct: 0 },
  { q: 'Que combinacion escuchas?', options: ['hembra y campana de Mano', 'Timbal Hembra y Macho', 'Rim shot y Platillo'], correct: 0 },
  { q: 'Que sonido escuchas?', options: ['Sonido de Codo', 'presionado', 'Abierto'], correct: 0 },
  { q: 'Que Sonido escuchas?', options: ['Cascara', 'Abanico 7 golpes', 'Presionado'], correct: 0 },
]

// Quiz 4, one "place the pieces" question.
export const QUIZ_PIEZAS = {
  q: 'Ensambla tus timbales y ajústalos de la misma manera que los tiene tu instructor.',
  pieces: ['Soporte para Campanas', 'Timbal Hembra', 'Timbal Macho', 'Jamblock', 'Campana de Cha-Cha', 'Platillo', 'Campana de Mano', 'Contra Campana'],
}

// The basic cáscara, two bars of 4/4 (the score "Ritmo Basico de la Cascara en el Son").
// Each bar: [eighth-slot, duration in eighths]; r = rest.
export const CASCARA = [
  [[0, 2], [2, 2], [4, 1], [5, 2], [7, 1]],
  [[0, 2], [2, 1], [3, 1], [4, 1, 'r'], [5, 2], [7, 1]],
]

// The three scores of class 3.2 as they are stored, bar by bar ('n' = written with a round head).
const [A, B] = CASCARA
const closing = (head) => [[0, 2, head], [2, 2, 'r'], [4, 2, 'r'], [6, 2, 'r']]
// First scored window of the lesson (1:20 to 1:37): the pattern four times and a closing stroke, 9 bars.
// As authored, the fourth stroke of bars 1, 3, 5 and 7 and the closing stroke carry a round head.
const A_ROUND = [[0, 2], [2, 2], [4, 1], [5, 2, 'n'], [7, 1]]
export const SCORE_LECCION = [A_ROUND, B, A_ROUND, B, A_ROUND, B, A_ROUND, B, closing('n')]
// Demonstration of "Cascara Mano derecha" (0:00 to 0:19): a pickup bar, the pattern four times, a closing stroke, 10 bars.
export const SCORE_WATCH = [[[0, 2, 'r'], [2, 2, 'r'], [4, 2, 'r'], [6, 2, 'n']], A, B, A, B, A, B, A, B, closing('n')]
// The graded score of "Cascara Mano derecha": the pattern ten times and a closing stroke, 21 bars at 120 BPM.
export const SCORE_GRADED = [...Array.from({ length: 20 }, (_, i) => (i % 2 ? B : A)), closing()]
