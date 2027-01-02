'use client'

import {useTranslation} from '@/components/language-provider'
import {useContext as useReaderContext} from 'react'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import styles from './pitch-dictation.module.css'

export function DictationGuide({pitchOnly=false}:{pitchOnly?:boolean}) {
  const es=useTranslation().locale==='es'
  const drag=!!useReaderContext(IllustratedReader)&&!pitchOnly
  const steps=es?[
    ['Notas', drag?'Arrastra la figura hasta la línea o el espacio que escuchaste. También puedes tocar la ficha y después el pentagrama. Con el teclado, selecciona la ficha, enfoca el compás y usa ↑ o ↓ y Enter.':'Toca una nota gris en el compás y luego su duración en «Figuras». Para escribir otra, repite los dos pasos.'],
    ['Altura', 'Selecciona la nota escrita. Cada toque en ↑ o ↓, en pantalla o en el teclado, la mueve un semitono. Usa ♯ para sostenido, ♭ para bemol y ♮ para becuadro.'],
    ['Puntillo', drag?'Activa «Puntillo» antes de arrastrar la figura. Para cambiarlo, selecciona la nota, cambia el puntillo y vuelve a tocar su figura.':'Toca la nota gris, activa «Puntillo» y luego toca la figura. Por ejemplo, una negra con puntillo dura tres corcheas. Si la nota ya está escrita, selecciónala, cambia «Puntillo» y vuelve a tocar su figura para confirmar.'],
    ['Silencios', drag?'Arrastra un silencio al compás. Su posición vertical es automática.':'Toca el número del compás y elige la duración en «Silencios». No hace falta elegir una nota. Para un silencio con puntillo, activa «Puntillo» antes de elegir su duración.'],
    ['Ligadura de prolongación', 'Escribe dos notas seguidas de igual altura y octava, sin silencio entre ellas. Toca solo la segunda en el pentagrama y pulsa «Ligar a la anterior». El arco une sus duraciones en un solo sonido, incluso entre compases. Para separarlas, selecciona la segunda y pulsa «Quitar ligadura».'],
    ['Barras de unión', 'Activa «Barras de unión». Se agrupan automáticamente las corcheas y semicorcheas seguidas de cada pulso. Pueden ser más de dos, por ejemplo cuatro semicorcheas en un pulso de 2/4 o tres corcheas en un pulso de 6/8. Desactiva el botón para ver los corchetes individuales.'],
    ['Correcciones', 'Selecciona una figura y pulsa «Eliminar» para quitar solo esa figura. «Borrar» vacía el dictado. «Deshacer» recupera el paso anterior.'],
  ]:[
    ['Notes', drag?'Drag a note to a line or space, or tap a tile and then the staff. With the keyboard, choose the tile, focus the measure, then use ↑ or ↓ and Enter.':'Tap a gray note in the measure, then choose its duration under Notes. Repeat both steps for the next note.'],
    ['Pitch', 'Select a written note. Each press of ↑ or ↓ on screen or on your keyboard moves it by one semitone. Use ♯ for sharp, ♭ for flat and ♮ for natural.'],
    ['Dot', drag?'Turn on Dot before dragging a note. To change it, select the note, toggle Dot and tap its value again.':'Tap a gray note, turn on Dot, then choose the note value. A dotted quarter lasts three eighth notes. To edit a written note, select it, toggle Dot and tap its note value again to confirm.'],
    ['Rests', drag?'Drag a rest to the measure. Its vertical position is automatic.':'Tap the measure number and select a value under Rests. You do not need to select a pitch. For a dotted rest, turn on Dot before selecting its value.'],
    ['Tie', 'Write two consecutive notes of the same pitch and octave without a rest between them. Select only the second on the staff and tap “Tie to previous”. The arc joins their durations into a single sound, even across a barline. To separate them, select the second and tap “Remove tie”.'],
    ['Beams', 'Turn on Beams to automatically group consecutive eighth and sixteenth notes within each beat. A group can include more than two notes, such as four sixteenths in one beat of 2/4 or three eighths in one beat of 6/8. Turn Beams off to show individual flags.'],
    ['Corrections', 'Select a symbol and tap Delete to remove it. Clear empties the entire dictation. Undo restores your previous step.'],
  ]
  return <details className={styles.guide}>
    <summary>{es?'Cómo escribir el dictado paso a paso':'How to write your dictation step by step'}</summary>
    <p>{es?'No necesitas pulsar Shift ni seleccionar dos notas a la vez.':'You do not need to hold Shift or select two notes at once.'}</p>
    {pitchOnly&&<p>{es?'Aquí solo se escriben alturas. Toca el piano para colocar una blanca por compás. Los pasos de ritmo se aplican en los dictados con figuras.':'Here you enter only pitches. Tap the piano to place one half note per measure. Rhythm steps apply to dictations with note values.'}</p>}
    <ol>{steps.map(([name,description])=><li key={name}><strong>{name}. </strong>{description}</li>)}</ol>
  </details>
}
