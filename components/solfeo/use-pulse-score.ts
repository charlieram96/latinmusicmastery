'use client'
import {useEffect,useState} from 'react'
import {getPulsePracticeScore} from '@/app/actions/solfeo-pulse-practice'
import type {ScoreDocument} from '@/components/playsense-studio/shared/score-model/types'

/** Use the score loaded with the lesson; bound retries and ignore stale responses. */
export function usePulseScore(initialScore:ScoreDocument|null|undefined){
 const [score,setScore]=useState<ScoreDocument|null>(initialScore??null),[error,setError]=useState(initialScore===null)
 const [attempt,setAttempt]=useState(0)
 useEffect(()=>{
  if(attempt===0&&initialScore!==undefined){setScore(initialScore);setError(!initialScore);return}
  let active=true
  setError(false)
  const timer=setTimeout(()=>{if(active){active=false;setError(true)}},15000)
  getPulsePracticeScore().then(s=>{if(active){setScore(s);setError(!s)}}).catch(()=>{if(active)setError(true)}).finally(()=>clearTimeout(timer))
  return()=>{active=false;clearTimeout(timer)}
 },[initialScore,attempt])
 return {score,error,retry:()=>{setError(false);setAttempt(n=>n+1)}}
}
