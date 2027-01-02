import s from './solfege-flowers.module.css'

const hexachord = ['Ut', 'Re', 'Mi', 'Fa', 'Sol', 'La']
const centers = [[9,50],[25.4,45],[41.7,40],[58,35.5],[74.5,31],[91,27.5]]

/** The first six flowers stay rooted in the same place when Si appears.
 * Only the last, modern chapter renames Ut. */
export function SolfegeFlowers({step = 0}: {step?: number}) {
  return <div className={s.row} data-syllables={step}>
    <div className={s.six}>
      {hexachord.map((name, i) => <span key={name} style={{left:centers[i][0]+'%', top:centers[i][1]+'%'}}>
        {i === 0 && step === 2 ? 'Do' : name}
      </span>)}
    </div>
    {step > 0 && <div className={s.seventh}><i data-petal-ring="" aria-hidden="true"/><span>Si</span></div>}
  </div>
}
