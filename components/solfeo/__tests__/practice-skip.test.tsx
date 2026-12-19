// @vitest-environment jsdom
import React,{act,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {PracticeCompletionButton,PracticeSkipContext,usePracticeRounds} from '../practice-completion-button'

const settings=vi.hoisted(()=>({es:true,kids:false}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=>settings.kids?'kids':'classic'}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:settings.es})}))

it.each([true,false])('keeps the reminder, skips one round at a time and only credits a full attempt (Spanish %s)',es=>{
 settings.es=es
 settings.kids=!es
 vi.stubGlobal('React',React)
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const host=document.createElement('div')
 document.body.append(host)
 const root=createRoot(host),complete=vi.fn(),navigate=vi.fn()
 function Rounds({ready}:{ready:boolean}){
   const [round,setRound]=useState(1)
   const {skip,advance}=usePracticeRounds(round<4?()=>setRound(round+1):undefined,complete)
   return <PracticeCompletionButton disabled={!ready} onSkip={skip} onClick={advance}>Next {round}</PracticeCompletionButton>
 }
 const render=(ready:boolean,key=1)=>act(()=>root.render(<PracticeSkipContext.Provider value={navigate}><Rounds key={key} ready={ready}/></PracticeSkipContext.Provider>))
 const click=(label:string)=>act(()=>Array.from(document.querySelectorAll('button')).find(el=>el.textContent===label)!.click())
 try{
   render(false)
   click('Next 1')
   expect(document.querySelector('[role=dialog]')?.textContent).toContain(es?'Completa toda la rutina':'Complete the whole routine')
   click(es?'Seguir practicando':'Keep practising')
   expect(host.textContent).toBe('Next 1')
   for(let i=1;i<=3;i++){
     click('Next '+i)
     click(es?'Pasar por alto':'Skip anyway')
     expect(host.textContent).toBe('Next '+(i+1))
     expect(navigate).not.toHaveBeenCalled()
   }
   render(true)
   click('Next 4')
   expect(navigate).toHaveBeenCalledTimes(1)
   expect(complete).not.toHaveBeenCalled()
   render(true,2)
   for(let i=1;i<=4;i++)click('Next '+i)
   expect(complete).toHaveBeenCalledTimes(1)
   render(false,3)
   for(let i=1;i<=4;i++){
     click('Next '+i)
     click(es?'Pasar por alto':'Skip anyway')
   }
   expect(navigate).toHaveBeenCalledTimes(2)
   expect(complete).toHaveBeenCalledTimes(1)
 }finally{
   act(()=>root.unmount())
   host.remove()
   vi.unstubAllGlobals()
 }
})
