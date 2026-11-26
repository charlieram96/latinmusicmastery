// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {lessonNote} from '@/lib/solfeo/notes'
import {noteNameRoutines,noteNamesQuiz} from '@/lib/solfeo/note-names-activities'
const sound=vi.hoisted(()=>({active:null,playing:false,stop:vi.fn(),play:vi.fn().mockResolvedValue(undefined)}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>sound}))
vi.mock('@/components/solfeo-kids/first-garden',()=>({GardenFrame:({children}:any)=><div>{children}</div>}))
import {noteNamesPractices} from '../note-names-practice'
it('provides four five-sound routines with individual and sequence listening, no questions or grading',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host),complete=vi.fn()
 for(const [i,Practice] of noteNamesPractices.entries()){
  await act(async()=>root.render(<Practice key={i} onComplete={complete}/>))
  const notes=host.querySelectorAll('button[aria-pressed]');expect(notes).toHaveLength(5)
  await act(async()=>notes[2].dispatchEvent(new MouseEvent('click',{bubbles:true})))
  expect(sound.play).toHaveBeenLastCalledWith([{frequency:lessonNote(noteNameRoutines[i].notes[2]).frequency,beats:1.35,index:2}],{preview:true})
  await act(async()=>[...host.querySelectorAll('button')].find(b=>b.textContent==='Escuchar secuencia')!.click())
  expect(sound.play.mock.lastCall?.[0]).toHaveLength(5)
  expect(host.textContent).not.toMatch(/Pregunta|Comprueba|Escribe|BPM|compás|escala|imita/i)
  expect(complete).toHaveBeenCalledTimes(i)
  await act(async()=>[...host.querySelectorAll('button')].find(b=>b.textContent?.includes(i===3?'Ir al quiz':'Siguiente ejercicio'))!.click())
 }
 await act(async()=>root.unmount())
 expect(complete).toHaveBeenCalledTimes(4)
})
it('uses three localized quiz questions with a local listening prompt and varied correct positions',()=>{
 for(const es of [true,false]){
  const quiz=noteNamesQuiz(es)
  expect(quiz.map(q=>q.question_type)).toEqual(['multiple_choice','multiple_choice','audio_choice'])
  expect(quiz.map(q=>q.correct_answer)).toEqual(['2','0','1'])
  expect(quiz[2].audio_url).toBe('/local-course-assets/solfeo-note-names/three-sounds.wav')
 }
 expect(lessonNote('G4').frequency).toBeGreaterThan(lessonNote('C4').frequency)
 expect(lessonNote('G4').frequency).toBeGreaterThan(lessonNote('E4').frequency)
})
