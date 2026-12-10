// Generates every artboard of the course design refresh into out/project/.
// Each screen is composed from the shared tokens (src/kit.mjs) and course frame (src/frame.mjs),
// so a change to the system is one edit followed by `node build.mjs`.
import fs from 'node:fs'
import path from 'node:path'
import * as C from './src/screens-classic.mjs'
import * as K from './src/screens-kids.mjs'
import * as F from './src/foundations.mjs'
import * as M from './src/mobile.mjs'

const out = path.join(import.meta.dirname, 'out/project')
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

const W = 1440, H = 900, GAP = 80, ROW = 1300
const live = { is_interactive: true }
const rows = [
  { title: 'Classic world · the class, day theme', boards: [
    ['Main.dc.html', 'Lesson · Cover', C.leccionPortada()],
    ['Leccion-pagina.dc.html', 'Lesson · Interactive page', C.leccionPagina()],
    ['Leccion-manual.dc.html', 'Lesson · Manual page with staff', C.leccionManual()],
    ['Ejercicio-rutina.dc.html', 'Exercise · Tracing routine', C.ejercicioRutina()],
    ['Quiz-pregunta.dc.html', 'Quiz · Question', C.quizPregunta(), live],
    ['Quiz-resultados.dc.html', 'Quiz · Results', C.quizResultados()],
  ] },
  { title: 'Classic world · night theme (the app default)', boards: [
    ['Noche-portada.dc.html', 'Night · Lesson cover', C.leccionPortada({ dark: true })],
    ['Noche-pagina.dc.html', 'Night · Interactive page', C.leccionPagina({ dark: true })],
    ['Noche-manual.dc.html', 'Night · Manual page with staff', C.leccionManual({ dark: true })],
    ['Noche-quiz.dc.html', 'Night · Quiz question', C.quizPregunta({ dark: true }), live],
    ['Video-ejercicio.dc.html', 'Night · Video exercise with transport', C.videoWatch()],
  ] },
  { title: 'Kids world · ages 6 to 9, day theme', boards: [
    ['Infantil-mundo.dc.html', 'Kids · Module world', K.mundo()],
    ['Infantil-portada.dc.html', 'Kids · Lesson opening', K.portada()],
    ['Infantil-notas.dc.html', 'Kids · Meet the notes', K.notas()],
    ['Infantil-rutina.dc.html', 'Kids · Tracing routine', K.rutina()],
    ['Infantil-quiz.dc.html', 'Kids · Quiz', K.quiz(), live],
  ] },
  { title: 'Kids world · night theme', boards: [
    ['Infantil-noche-notas.dc.html', 'Kids night · Meet the notes', K.notas({ dark: true })],
    ['Infantil-noche-quiz.dc.html', 'Kids night · Quiz', K.quiz({ dark: true }), live],
  ] },
  { title: 'Phone', boards: [
    ['Movil-leccion.dc.html', 'Phone · Lesson page', M.movilLeccion(), { w: 390, h: 844, fixed: true }],
    ['Movil-infantil.dc.html', 'Phone · Kids lesson', M.movilInfantil(), { w: 390, h: 844, fixed: true }],
  ] },
  { title: 'The system behind the screens', boards: [
    ['Sistema-clasico.dc.html', 'System · Classic world', F.sistemaClasico(), { w: 1440, h: 1340, fixed: true }],
    ['Sistema-infantil.dc.html', 'System · Kids world', F.sistemaInfantil(), { w: 1440, h: 1320, fixed: true }],
  ] },
]

const canvas = { v: 3, createdOnFiles: { v: 1, at: '2026-12-10T12:00:00Z' }, title: 'LMM course design refresh', launch: { view: 'canvas' }, pages: [], boards: {}, order: [], notes: {}, designSystems: [] }
rows.forEach((row, r) => {
  const y = r * ROW
  let x = 0
  canvas.notes['row' + r] = { x: 0, y: y - 260, text: row.title, kind: 'title1', maxW: 3 * W }
  row.boards.forEach(([file, title, html, extra = {}]) => {
    const w = extra.w ?? W, h = extra.h ?? H
    fs.writeFileSync(path.join(out, file), html)
    canvas.boards[file] = { x, y, w, h, title, ...(extra.fixed ? {} : { expand: 'fill' }), ...(extra.is_interactive ? { is_interactive: true } : {}) }
    canvas.order.push(file)
    x += w + GAP
  })
})
fs.writeFileSync(path.join(out, 'canvas.json'), JSON.stringify(canvas, null, 1))
console.log('built', canvas.order.length, 'artboards')
