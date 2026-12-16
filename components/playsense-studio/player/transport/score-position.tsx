import { useMemo } from 'react'
import type { ScoreDocument } from '../../shared/score-model/types'
import {beatLengthInQN, qnToMs, walkMeasures} from '@/lib/playsense-studio/time-mapping'

/** Read only the notation cursor. Never infer a bar from time in the video intro. */
export function ScorePosition({score, track, cursorMs, visible, es}: {
  score:ScoreDocument; track:number; cursorMs:number; visible:boolean; es:boolean
}) {
  const measures = useMemo(()=>score.tracks[track] ? Array.from(walkMeasures(score.tracks[track],score)) : [],[score,track])
  if (!measures.length || measures[0].measure.senzaMisura) return null
  let low=0, high=measures.length
  while (high-low>1) {
    const mid=(low+high)>>1
    if (measures[mid].state.cumulativeMs<=cursorMs) low=mid
    else high=mid
  }
  const {state,measure}=measures[low]
  const interval=qnToMs(beatLengthInQN(state.timeSignature),state.tempo)
  const beat=Math.floor((cursorMs-state.cumulativeMs)/interval)+1
  const show=visible && cursorMs>=0 && !measure.senzaMisura && beat>0 && beat<=state.timeSignature[0]
  return <div className="cf-position" aria-live="off">
    <span><small>{es?'Compás':'Bar'}</small>{show?low+1:'–'} / {measures.length}</span>
    <span><small>{es?'Tiempo':'Beat'}</small>{show?beat:'–'}</span>
  </div>
}
