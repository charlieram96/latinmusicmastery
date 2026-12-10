// Real course content, taken from the local Solfeo course files and the running app.
export const MODULES = [
  { n: 1, title: 'Elementos de la notación musical', world: 'El jardín de las notas', count: 7 },
  { n: 2, title: 'Pulso, compás y lectura inicial', world: 'El tren del pulso', count: 8 },
  { n: 3, title: 'Alturas, tonos e intervalos', world: 'La montaña de los sonidos', count: 12 },
  { n: 4, title: 'Escalas, tonalidad y arpegios', world: 'La escalera musical', count: 16 },
  { n: 5, title: 'Subdivisión y organización rítmica', world: 'El taller del ritmo', count: 8 },
  { n: 6, title: 'Lectura tonal progresiva', world: 'El viaje de las melodías', count: 32 },
  { n: 7, title: 'Cromatismo y modulación', world: 'El laboratorio de colores', count: 3 },
  { n: 8, title: 'Expresión, articulación y agógica', world: 'El bosque de las emociones', count: 7 },
  { n: 9, title: 'Repeticiones y recorrido musical', world: 'La ruta de las señales', count: 6 },
  { n: 10, title: 'Claves y lectura a dos voces', world: 'El castillo de las llaves', count: 6 },
  { n: 11, title: 'Repertorio progresivo: 40 lecciones de entonación', world: 'El escenario de las canciones', count: 42 },
  { n: 12, title: 'Dictados, integración y evaluación final', world: 'La misión del oído', count: 9 },
]

export const M1 = [
  { id: '1.1', title: 'Origen y nombres de las notas' },
  { id: '1.2', title: 'Pentagrama, líneas y espacios' },
  { id: '1.3', title: 'Clave de Sol y ubicación de las notas' },
  { id: '1.4', title: 'Líneas adicionales y registros' },
  { id: '1.5', title: 'Figuras musicales y silencios' },
  { id: '1.6', title: 'Relaciones de duración' },
  { id: 'Examen', title: 'Examen final', exam: true },
]

// The timbal course of the video exercise (class names from the app fixtures).
export const TIMBAL = [
  { id: '1', title: 'Introducción al curso y a la plataforma' },
  { id: '2', title: 'Ritmo básico de la cáscara (mano derecha)' },
  { id: '3', title: 'Ritmo básico de la cáscara (mano izquierda)' },
  { id: '4', title: 'Ritmo básico de la cáscara (dos manos)' },
  { id: '5', title: 'Variaciones de la cáscara' },
]

export const NOTES = [
  { es: 'Do', en: 'C' }, { es: 'Re', en: 'D' }, { es: 'Mi', en: 'E' }, { es: 'Fa', en: 'F' },
  { es: 'Sol', en: 'G' }, { es: 'La', en: 'A' }, { es: 'Si', en: 'B' }, { es: 'Do', en: 'C' },
]

// The seven note colours of the kids world (app/learning-mode.css), plus their outline tones.
export const NOTE_COLORS = [
  { fill: '#FFA3B0', line: '#C9566A', soft: '#FFE3E8' }, { fill: '#FFCF8F', line: '#C98432', soft: '#FFF0DC' }, { fill: '#FFE887', line: '#B8982A', soft: '#FFF8D9' },
  { fill: '#BCE79C', line: '#5E9A3B', soft: '#E9F8DE' }, { fill: '#8CDDD5', line: '#2F8F86', soft: '#DCF5F2' }, { fill: '#A9CDF8', line: '#4377B8', soft: '#E3EFFD' },
  { fill: '#C8B2EC', line: '#7251B1', soft: '#EEE7FB' },
]

export const QUIZ_11 = [
  { q: '¿Cuál de estas ideas describe la música?', options: ['Solo sonidos fuertes.', 'Solamente palabras escritas.', 'El arte de organizar sonidos y silencios en el tiempo.'], correct: 2, why: 'La música organiza sonidos y silencios en el tiempo para crear y expresar.' },
  { q: '¿De dónde tomó Guido de Arezzo las sílabas Ut, Re, Mi, Fa, Sol y La?', options: ['Del comienzo de seis frases de un himno.', 'De los nombres de seis instrumentos.', 'De los días de la semana.'], correct: 0, why: 'Utilizó el himno Ut queant laxis para ayudar a recordar y entonar los sonidos. Más adelante se difundió Do en lugar de Ut.' },
  { q: 'Escucha los tres sonidos en orden. ¿Cuál es el más agudo?', audio: true, options: ['El primero.', 'El segundo.', 'El tercero.', 'Los tres suenan a la misma altura.'], correct: 1, why: 'El segundo sonido es el más agudo. El primero es el más grave y el tercero queda entre ambos.' },
]

// The kids quiz of class 1.1, "El reto de la mariposa" (components/solfeo-kids/first-garden.tsx).
export const KIDS_QUIZ_11 = [
  { q: '¿Qué nota viene después de Re?', options: ['Mi', 'Sol', 'Do'], correct: 0, why: 'Después de Re viene Mi.', bridge: true },
  { q: '¿Qué letra acompaña a Do?', options: ['A', 'C', 'F'], correct: 1, why: 'Do también se llama C.' },
  { q: 'Al subir, después de Si llega…', options: ['Fa', 'La', 'Do'], correct: 2, why: 'Vuelve Do en un registro más agudo.' },
  { q: '¿Qué nombre antiguo se usaba antes de Do?', options: ['Ut', 'Si', 'Sol'], correct: 0, why: 'Guido usaba Ut; Do llegó después.' },
  { q: '¿Qué cambia entre un sonido corto y uno largo?', options: ['La duración', 'El nombre de Guido', 'La letra de la nota'], correct: 0, why: 'La duración nos dice cuánto dura un sonido.' },
  { q: '¿Qué nos indica un silencio?', options: ['Tocar más fuerte', 'Tiempo sin sonido', 'Cambiar de instrumento'], correct: 1, why: 'El silencio indica tiempo sin sonido de esa voz o instrumento.' },
]
