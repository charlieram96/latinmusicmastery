import {staffSize} from '@/lib/solfeo/staff-display'
import { useBookTranslation } from './use-book-translation'
import surface from './notation-surface.module.css'
import styles from './repeat-sign-guide.module.css'

type Sign = 'start' | 'end' | 1 | 2 | 3

function SignDetail({ sign }: { sign: Sign }) {
  const ending = typeof sign === 'number'
  return <svg viewBox="0 0 160 120" aria-hidden="true" className={styles.symbol}>
    {[48, 62, 76, 90, 104].map(y =>
      <path key={y} d={`M8 ${y}h144`} stroke="currentColor" opacity=".55" />
    )}
    {ending ? <g fill="currentColor">
      <path d="M26 40V9H145" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <text x="36" y="37" fontSize="27" fontWeight="600">{sign}.</text>
    </g> : <g transform={sign === 'end' ? 'translate(160 0) scale(-1 1)' : undefined} fill="currentColor">
      <rect x="63" y="48" width="8" height="56" />
      <rect x="77" y="48" width="2.5" height="56" />
      <circle cx="90" cy="69" r="4.3" /><circle cx="90" cy="83" r="4.3" />
    </g>}
  </svg>
}

export function RepeatSignGuide() {
  const { es } = useBookTranslation()
  const rows: [Sign, string, string][] = [
    ['start', es ? 'Inicio de repetición' : 'Start repeat', es ? 'Los puntos quedan a la derecha. Aquí empieza la música que volverás a tocar.' : 'The dots are on the right. The music you will play again starts here.'],
    ['end', es ? 'Fin de repetición' : 'End repeat', es ? 'Los puntos quedan a la izquierda. Al llegar aquí por primera vez, regresa al inicio de la repetición.' : 'The dots are on the left. The first time you reach this barline, return to the start of the repeat.'],
    [1, es ? 'Primera casilla' : 'First ending', es ? 'En la primera pasada, toca los compases bajo el corchete 1. Al llegar a la barra de repetición, vuelve.' : 'On the first pass, play the measures under bracket 1. Return when you reach the repeat barline.'],
    [2, es ? 'Segunda casilla' : 'Second ending', es ? 'En la segunda pasada, salta la primera casilla y toca el final marcado con el 2.' : 'On the second pass, skip the first ending and play the ending marked 2.'],
    [3, es ? 'Tercera casilla' : 'Third ending', es ? 'En la tercera pasada, entra en el final marcado con el 3. Si la casilla anterior dice «1, 2.», sirve para las dos primeras pasadas.' : 'On the third pass, take ending 3. If the preceding ending is marked “1, 2.”, use it on both earlier passes.'],
  ]
  return <div className={styles.guide}>
    {[rows.slice(0, 2), rows.slice(2)].map((group, i) =>
      <section key={i}><h3>{i === 0 ? (es ? 'Las barras delimitan el fragmento' : 'Barlines mark the passage') : (es ? 'Las casillas indican qué final tocar' : 'Numbered brackets show which ending to play')}</h3>
        <dl className={styles.grid}>{group.map(([sign, name, description]) =>
          <div key={sign} className={styles.card}><dt>
            <span className={`${styles.plate} ${surface.surface}`}><SignDetail sign={sign} /></span>
            <strong>{name}</strong></dt><dd>{description}</dd></div>
        )}</dl>
      </section>
    )}
    <figure className={styles.example}>
      <h3>{es ? 'Un mismo final para tres pasadas' : 'One ending for three passes'}</h3>
      <svg className={surface.surface} viewBox="0 0 430 130" role="img" aria-label={es ? 'Dos casillas consecutivas: 1, 2, 3 y 4' : 'Two consecutive endings: 1, 2, 3 and 4'}>
        {[55, 69, 83, 97, 111].map(y => <path key={y} d={`M12 ${y}h405`} stroke="currentColor" opacity=".55" />)}
        <path d="M35 40V10H231V40 M242 40V10H405" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <g fill="currentColor" fontSize="24" fontWeight="600"><text x="44" y="37">1, 2, 3.</text><text x="251" y="37">4.</text></g>
        <g fill="currentColor"><rect x="221" y="55" width="2" height="56"/><rect x="228" y="55" width="6" height="56"/><circle cx="212" cy="76" r="3"/><circle cx="212" cy="90" r="3"/></g>
      </svg>
      <figcaption>{es ? 'En las pasadas primera, segunda y tercera, toca el final bajo «1, 2, 3.» y vuelve al inicio de la repetición. En la cuarta, toca el tramo común, salta ese final y pasa directamente a «4.».' : 'On the first, second and third passes, play the ending under “1, 2, 3.” and return to the start of the repeat. On the fourth pass, play the common passage, skip that ending and go straight to “4.”.'}</figcaption>
    </figure>
    <figure className={styles.example}>
      <h3>{es ? 'Tacet · Lectura de ocho compases' : 'Tacet · Eight-bar reading'}</h3>
      <p>{es ? 'Tacet indica que se guarda silencio durante el tramo señalado. En esta introducción se repiten ocho compases. La línea sobre los cuatro primeros indica hasta dónde llega el silencio en la primera pasada.' : 'Tacet indicates silence for the indicated passage. This eight-bar phrase repeats. The line above the first four bars shows where to remain silent on the first pass.'}</p>
      <div data-staff-viewport className={styles.staffScroll} role="region" tabIndex={0} aria-label={es ? 'Lectura de ocho compases' : 'Eight-bar reading example'}>
        <svg data-standard-staff style={staffSize(920,1100)} className={surface.surface} viewBox="0 0 920 155" role="img" aria-label={es ? 'Primera pasada: tacet del 1 al 4. Segunda pasada: leer del 1 al 8.' : 'First pass: rest in bars 1–4. Second pass: read bars 1–8.'}>
          {[64, 76, 88, 100, 112].map(y => <path key={y} d={`M10 ${y}H904`} stroke="currentColor" strokeWidth="1"/>)}
          <g fontFamily="Bravura" fontSize="48" fill="currentColor">
            <text x="14" y="100">{'\uE050'}</text>
            <text x="54" y="76">{'\uE084'}</text><text x="54" y="100">{'\uE084'}</text>
          </g>
          <g fill="currentColor">
            <rect x="82" y="64" width="6" height="48"/><rect x="92" y="64" width="2" height="48"/>
            <circle cx="100" cy="82" r="3"/><circle cx="100" cy="94" r="3"/>
            <rect x="898" y="64" width="6" height="48"/><rect x="891" y="64" width="2" height="48"/>
            <circle cx="884" cy="82" r="3"/><circle cx="884" cy="94" r="3"/>
          </g>
          <text x="102" y="30" fill="currentColor" fontSize="21" fontStyle="italic">{es ? 'Tacet la 1.ª vez' : 'Tacet the first time'}</text>
          <path d="M300 24H502" stroke="var(--notation-accent)" strokeWidth="2" strokeDasharray="7 5"/>
          <path d="M502 24V47" stroke="var(--notation-accent)" strokeWidth="2"/>
          {[112, 106, 100, 94, 88, 94, 100, 112].map((y, i) => {
            const center = 152 + i * 100
            return <g key={i} fill="currentColor">
              <text x={center} y={y} fontFamily="Bravura" fontSize="48" textAnchor="middle">{'\uE0A2'}</text>
              <text x={center} y="144" textAnchor="middle" fontSize="16">{i + 1}</text>
              {i < 7 && <path d={`M${center + 50} 64v48`} stroke="currentColor"/>}
            </g>
          })}
        </svg>
      </div>
      <figcaption>{es ? 'Primera pasada: cuenta los compases 1–4 en silencio y lee del 5 al 8. Al repetir, entra desde la primera nota y lee los ocho compases completos.' : 'First pass: count bars 1–4 silently and read bars 5–8. On the repeat, enter on the first note and read all eight bars.'}</figcaption>
    </figure>
  </div>
}
