// @vitest-environment jsdom
import React, {act, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {expect, it, vi} from 'vitest'
import {KidsQuiz} from '@/components/class-viewer/lesson-viewer/quiz/kids-quiz'
import {useQuizEngine} from '@/hooks/use-quiz-engine'
import {noteNamesQuiz} from '@/lib/solfeo/note-names-activities'

vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'en',t:(key:string)=>key})}))
vi.mock('@/hooks/use-quiz-prefs',()=>({useQuizPrefs:()=>[{sound:false},vi.fn()]}))
vi.mock('@/lib/quiz/sounds',()=>({playCue:vi.fn()}))
vi.mock('@/components/solfeo-kids/use-celebration-sound',()=>({useOutcomeSound:vi.fn(),useCelebrationSound:vi.fn()}))
vi.mock('@/components/solfeo/use-note-demonstration',()=>({useNoteDemonstration:()=>({stop:vi.fn()})}))

it('keeps a corrected answer separate from first-attempt credit and resets on replay',()=>{
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true})
  window.matchMedia=vi.fn().mockReturnValue({matches:false})
  const host=document.createElement('div'),root=createRoot(host)
  const questions=noteNamesQuiz(false).slice(0,1)
  const finish=vi.fn()
  function Round(){
    const engine=useQuizEngine(questions)
    const [finished,setFinished]=useState(false)
    return <KidsQuiz engine={engine} questions={questions} finished={finished} nextHref="/next"
      onFinish={score=>{finish(score);setFinished(true)}} onRestart={()=>{engine.reset();setFinished(false)}}/>
  }
  const click=(part:string)=>act(()=>[...host.querySelectorAll('button')].find(b=>b.textContent?.includes(part))!.click())
  const choose=(number:number)=>act(()=>host.querySelectorAll<HTMLButtonElement>('[role=radio]')[number].click())
  try {
    act(()=>root.render(<Round/>))
    click('Pause animations')
    expect(host.querySelector('[data-paused=true]')).toBeTruthy()
    choose(0)
    expect(host.querySelector('[data-kids-reaction]')).toBeNull()
    click('This is my answer')
    expect(host.querySelector('[data-kids-reaction=wrong] [data-tears]')).toBeTruthy()
    expect(host.textContent).toContain('Owl has a clue')
    choose(2)
    click('This is my answer')
    expect(host.querySelector('[data-kids-reaction=correct]')).toBeTruthy()
    click('See my final evaluation')
    expect(finish).toHaveBeenCalledWith(0)
    expect(host.querySelector('[data-passed=false]')).toBeTruthy()
    expect(host.querySelector('a[href="/next"]')).toBeTruthy()
    click('Play again')
    choose(2)
    click('This is my answer')
    click('See my final evaluation')
    expect(finish).toHaveBeenLastCalledWith(100)
    expect(host.querySelector('[data-passed=true]')).toBeTruthy()
  } finally { act(()=>root.unmount()) }
})
