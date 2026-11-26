// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {KidsQuiz} from '../kids-quiz'
import {useQuizEngine} from '@/hooks/use-quiz-engine'
import {noteNamesQuiz} from '@/lib/solfeo/note-names-activities'
import {playCue} from '@/lib/quiz/sounds'
vi.mock('@/lib/quiz/sounds',()=>({playCue:vi.fn()}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es',t:(s:string)=>s})}))
vi.mock('@/hooks/use-quiz-prefs',()=>({useQuizPrefs:()=>React.useState({sound:true})}))
vi.mock('@/components/solfeo/use-note-demonstration',()=>({useNoteDemonstration:()=>({stop:vi.fn(),play:vi.fn()})}))
vi.mock('@/components/solfeo-kids/use-celebration-sound',()=>({useOutcomeSound:vi.fn(),useCelebrationSound:vi.fn()}))
vi.mock('@/components/learning-mode/timbalito',()=>({useTimbalito:()=>false,Timbalito:()=>null}))
vi.mock('../use-answer-labels',()=>({useAnswerLabels:()=>({bannerCorrect:'Correcto'})}))
it('plays the full fanfare on a correct answer and lets the learner preview or mute it',()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 window.matchMedia=vi.fn().mockReturnValue({matches:false})
 const questions=noteNamesQuiz(true)
 function App(){const engine=useQuizEngine(questions);return <KidsQuiz questions={questions} engine={engine} finished={false} onFinish={()=>{}} onRestart={()=>{}}/>}
 const host=document.createElement('div'),root=createRoot(host)
 const click=(selector:string)=>act(()=>{(host.querySelector(selector) as HTMLElement).click()})
 act(()=>root.render(<App/>))
 click('[aria-label="Sonido de celebración activado"]')
 expect(playCue).not.toHaveBeenCalled()
 click('[aria-label="Sonido de celebración desactivado"]')
 expect(playCue).toHaveBeenLastCalledWith('fanfare',true)
 vi.mocked(playCue).mockClear()
 click('[role="radio"]:nth-child(3)')
 const check=[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('Esta es mi respuesta'))!
 act(()=>check.click())
 expect(playCue).toHaveBeenCalledExactlyOnceWith('fanfare',true)
 expect(host.textContent).toContain('¡Lo descubriste!')
 act(()=>root.unmount())
})
