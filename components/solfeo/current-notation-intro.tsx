'use client'

import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {KnowledgeChestIcon} from '@/components/solfeo-kids/knowledge-chest-icon'
import styles from './rhythm-history.module.css'

export function CurrentNotationIntro(){
 const {locale}=useTranslation(),es=locale==='es'
 const kids=useLearningMode()==='kids'
 const explanation=es
  ?'Estas figuras evolucionaron de la notación mensural; no aparecieron todas a la vez. En la transición hacia la notación moderna, entre los siglos XVI y XVII, se hicieron habituales los valores más pequeños y la organización en compases. La máxima y la longa perdieron uso cotidiano; la breve o cuadrada todavía aparece en algunas partituras. La tabla muestra figuras de la escritura actual, aunque las más breves son poco frecuentes.'
  :'These note values evolved from mensural notation; they did not all appear at once. During the transition to modern notation in the 16th and 17th centuries, smaller note values and organization into bars became customary. Maxima and longa fell out of everyday use; the breve still appears in some scores. The table shows present-day notation, although the shortest values are uncommon.'
 return <div className="mb-6 space-y-3 text-base leading-relaxed">
  {kids?<><p>{es?'¡Las figuras cambiaron con la música! Mira y escucha las que usamos hoy en la tabla de abajo.':'Notes changed along with music! Look at and listen to the ones we use today in the table below.'}</p><details className={styles.chest}><summary><KnowledgeChestIcon/>{es?'El cofre del conocimiento · De antes a hoy':'The knowledge chest · From past to present'}</summary><p>{explanation}</p></details></>:<p>{explanation}</p>}
 </div>
}
