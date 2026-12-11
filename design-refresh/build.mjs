// Generates every artboard of the course design refresh into out/project/.
// Each screen is composed from the shared tokens (src/kit.mjs) and course frame (src/frame.mjs),
// so a change to the system is one edit followed by `node build.mjs`.
// `node build.mjs classic` (or kids, menu, phone, system) builds only the rows whose key matches.
import fs from 'node:fs'
import path from 'node:path'

const only = process.argv.slice(2)
const want = (key) => !only.length || only.some((k) => key.startsWith(k))

// LMM_OUT=out-x builds into another folder (and preview/serve.mjs reads it), so two people can build at once.
const out = path.join(import.meta.dirname, process.env.LMM_OUT || 'out', 'project')
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

const W = 1440, H = 900, GAP = 80, TITLE = 260, ROW_GAP = 420
const live = { is_interactive: true }
const sheet = (w, h) => ({ w, h, fixed: true })

const rows = []
if (want('classic')) {
  const C = await import('./src/screens-classic.mjs')
  // The filmed exercise is the real one of Son Cubano Timbal, class 3.3.
  const { sonEfectos, sonLeccion, sonTurno } = await import('./src/screens-son.mjs')
  const set = (dark, f, t) => [
    [f[0], `${t}Lesson · Cover`, C.leccionPortada({ dark })],
    [f[1], `${t}Lesson · Interactive page`, C.leccionPagina({ dark })],
    [f[2], `${t}Lesson · Manual page with staff`, C.leccionManual({ dark })],
    [f[3], `${t}Exercise · Tracing routine`, C.ejercicioRutina({ dark })],
    [f[4], `${t}Quiz · Question`, C.quizPregunta({ dark }), live],
    [f[5], `${t}Quiz · Results`, C.quizResultados({ dark })],
    [f[6], `${t}Exercise · Video with effects and transport`, sonEfectos({ dark })],
  ]
  rows.push({ key: 'classic-night', title: 'Classic world · night, the app default', boards: set(true, ['Main', 'Leccion-pagina', 'Leccion-manual', 'Ejercicio-rutina', 'Quiz-pregunta', 'Quiz-resultados', 'Video-ejercicio'], '') })
  rows.push({ key: 'classic-day', title: 'Classic world · day', boards: [
    ...set(false, ['Dia-portada', 'Dia-pagina', 'Dia-manual', 'Dia-rutina', 'Dia-quiz', 'Dia-resultados', 'Dia-video'], 'Day · '),
    ['Dia-son-leccion', 'Day · Son Cubano · Lesson with synchronized score', sonLeccion({ dark: false })],
    ['Dia-son-turno', 'Day · Son Cubano · Your turn with PlaySense', sonTurno({ dark: false })],
  ] })
}
if (want('kids')) {
  const K = await import('./src/screens-kids.mjs')
  const set = (dark, p, t) => [
    [`${p}bienvenida`, `${t}Course welcome`, K.bienvenida({ dark })],
    [`${p}portada`, `${t}Lesson opening`, K.portada({ dark })],
    [`${p}notas`, `${t}Lesson · Meet the notes`, K.notas({ dark })],
    [`${p}rutina`, `${t}Exercise · Tracing routine`, K.rutina({ dark })],
    [`${p}quiz`, `${t}Quiz · The butterfly challenge`, K.quiz({ dark }), live],
    [`${p}evaluacion`, `${t}Quiz · Final evaluation`, K.evaluacion({ dark })],
  ]
  rows.push({ key: 'kids-day', title: 'Kids world · ages 6 to 9, day', boards: set(false, 'Infantil-', 'Kids · ') })
  rows.push({ key: 'kids-night', title: 'Kids world · night', boards: set(true, 'Infantil-noche-', 'Kids night · ') })
}
// The instrument courses of the database: each module lists its own rows, so a row and its
// screens live in one file. rows({ live, sheet }) returns [{ key, title, boards }].
for (const [key, file] of [['son', 'screens-son.mjs'], ['cursos', 'screens-cursos.mjs'], ['aula', 'screens-aula.mjs']]) {
  if (!want(key) || !fs.existsSync(path.join(import.meta.dirname, 'src', file))) continue
  rows.push(...(await import('./src/' + file)).rows({ live, sheet }))
}
if (want('menu') || want('phone') || want('system')) {
  const F = await import('./src/foundations.mjs')
  const M = await import('./src/mobile.mjs')
  const MC = await import('./src/mobile-cursos.mjs')
  // One title per row of several artboards: the class-menu sheet sits with the system sheets.
  const { menuCursos, MENU_CURSOS } = await import('./src/screens-cursos.mjs')
  const SH = await import('./src/sheets.mjs')
  if (want('menu') || want('system')) rows.push({ key: 'system', title: 'Coverage of the real courses, the class menu and the system behind the screens', boards: [
    ['Cobertura', 'Coverage · Every class and the board that draws it', SH.cobertura(), sheet(SH.COBERTURA.w, SH.COBERTURA.h)],
    ['Menu-cursos', 'Class menu · every real course', menuCursos(), sheet(MENU_CURSOS.w, MENU_CURSOS.h)],
    ['Menu-clases', 'Class menu · every state', F.menuClases(), sheet(1640, 1200)],
    ['Sistema-clasico', 'System · Classic world', F.sistemaClasico(), sheet(1440, 1440)],
    ['Sistema-infantil', 'System · Kids world', F.sistemaInfantil(), sheet(1440, 1440)],
  ] })
  if (want('phone')) rows.push({ key: 'phone', title: 'Phone', boards: [
    ['Movil-leccion', 'Phone · Lesson page', M.movilLeccion(), sheet(390, 844)],
    ['Movil-menu', 'Phone · Class menu', M.movilMenu(), sheet(390, 844)],
    ['Movil-infantil', 'Phone · Kids lesson', M.movilInfantil(), sheet(390, 844)],
    ['Movil-son-leccion', 'Phone · Son Cubano · Video lesson with score', MC.movilSonLeccion(), sheet(390, 844)],
    ['Movil-son-turno', 'Phone · Son Cubano · Your turn', MC.movilSonTurno(), sheet(390, 844)],
    ['Movil-son-quiz', 'Phone · Son Cubano · Listening quiz', MC.movilSonQuiz(), { ...sheet(390, 844), ...live }],
    ['Movil-aula', 'Phone · Kids · Son Cubano · Lesson in the classroom', MC.movilAula(), sheet(390, 844)],
  ] })
}

const canvas = { v: 3, createdOnFiles: { v: 1, at: '2026-12-10T12:00:00Z' }, title: 'LMM course design refresh', launch: { view: 'canvas' }, pages: [], boards: {}, order: [], notes: {}, designSystems: [] }
let y = 0
rows.forEach((row, r) => {
  let x = 0, tall = 0
  canvas.notes['row' + r] = { x: 0, y: y - TITLE, text: row.title, kind: 'title1', maxW: 3 * W }
  row.boards.forEach(([name, title, html, extra = {}]) => {
    const file = name + '.dc.html'
    const w = extra.w ?? W, h = extra.h ?? H
    fs.writeFileSync(path.join(out, file), html)
    canvas.boards[file] = { x, y, w, h, title, ...(extra.fixed ? {} : { expand: 'fill' }), ...(extra.is_interactive ? { is_interactive: true } : {}) }
    canvas.order.push(file)
    x += w + GAP
    tall = Math.max(tall, h)
  })
  y += tall + ROW_GAP
})
fs.writeFileSync(path.join(out, 'canvas.json'), JSON.stringify(canvas, null, 1))
console.log('built', canvas.order.length, 'artboards:', rows.map((r) => r.key).join(', '))
