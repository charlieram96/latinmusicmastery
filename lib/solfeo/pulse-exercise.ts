import type {ScoreDocument} from '@/components/playsense-studio/shared/score-model/types'
import {scoreToExerciseDefinition} from '@/lib/play-sense/score-to-exercise'
import type {ExerciseDefinition} from '@/lib/play-sense/types'

/** Retain the full score clock; grade only the six measures after the reference. */
export function pulseExercise(score:ScoreDocument,es=true):ExerciseDefinition{
 const exercise=scoreToExerciseDefinition(score,{id:'local-solfeo-pulse-1',difficulty:'beginner',title:es?'Conserva el pulso · Palmadas':'Keep the beat · Clapping'})
 return {...exercise,instrument:'clave',loopCount:1,
  description:es?'Escucha los compases 1 y 2. Da una palmada por negra del compás 3 al 8. Los compases 3 al 7 son silenciosos; el clic vuelve en el compás 8 para comparar tu pulso.':'Listen to measures 1 and 2. Clap each quarter note in measures 3–8. Measures 3–7 are silent; the click returns in measure 8 to check your internal pulse.',
  events:exercise.events.filter(e=>e.measure>2).map(e=>{
   const {expectedPitch,expectedNoteName,chordId,surface,...timing}=e
   void expectedPitch;void expectedNoteName;void chordId;void surface
   // Percussive onset grading: the written G4 is a rhythmic reference, never a sung target.
   return {...timing,instrument:'clave',technique:'tip',accent:false}
  })}
}
export function pulseReferenceSeconds(exercise:ExerciseDefinition){return exercise.grid?.measureStartSec[2]??8*60/exercise.bpm}

export function pulseReturnSeconds(exercise:ExerciseDefinition){return exercise.grid?.measureStartSec[7]??28*60/exercise.bpm}
