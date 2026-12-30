// @vitest-environment jsdom
import {readFileSync} from 'node:fs'
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {ManualBookPage,type ManualPage} from '../manual-book-page'
import {LessonSoundSettings,useLessonTempo} from '../use-live-sound'

const mode=vi.hoisted(()=>({locale:'es',world:'classic'}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:mode.locale,t:(s:string)=>s})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=>mode.world}))

for(const [world,book] of [['classic','solfeo-course/book-audit/local-solfeo'],['kids','solfeo-infantil-course/books/local-solfeo-kids']]){
 it('folds expression charts and mounts audio only while open in '+world,async()=>{
  Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
  const host=document.createElement('div'),root=createRoot(host)
  mode.world=world
  try{
   for(const [lesson,index,kind] of [[2,0,'accents'],[3,0,'tempo'],[3,1,'agogics'],[3,2,'mixed'],[4,0,'articulation'],[5,0,'character'],[6,0,'ornaments']] as const){
    const page:ManualPage=JSON.parse(readFileSync('local-artifacts/'+book+'-m08-c0'+lesson+'.json','utf8')).pages[index]
    for(const locale of ['es','en']){
     mode.locale=locale
     await act(async()=>root.render(<ManualBookPage page={page} settings={{bpm:100}}/>))
     const details=host.querySelector<HTMLDetailsElement>('details[data-expression-chart="'+kind+'"]')!
     const toggle=details.querySelector('summary')!
     expect(details.open).toBe(false)
     const click=()=>act(async()=>{toggle.click();details.dispatchEvent(new Event('toggle'))})
     await click()
     expect(details.open).toBe(true)
     expect(details.querySelector('header')).toBeNull()
     expect(details.querySelectorAll('tbody tr').length).toBeGreaterThan(1)
     if(kind==='tempo'){
      expect(details.querySelectorAll('[data-tempo-sample]')).toHaveLength(14)
      expect(details.querySelector('button')?.textContent).toContain('30 BPM')
     }
     if(kind==='mixed')expect(details.textContent).toContain('90 BPM')
     if(kind==='articulation'||kind==='ornaments'){
      for(const row of details.querySelectorAll('tbody tr')){
       expect(row.querySelector('.agogicReference')?.textContent).toContain('♩ = 100')
       expect(row.querySelector('.sampleInlineControls')?.textContent).toContain('100 BPM')
      }
     }
     await click()
     expect(details.open).toBe(false)
     expect(details.querySelector('button')).toBeNull()
    }
   }
  }finally{await act(async()=>root.unmount())}
 })
 it('folds the full 7.1 dynamics chart under its translated heading in '+world,async()=>{
  Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
  const page:ManualPage=JSON.parse(readFileSync('local-artifacts/'+book+'-m08-c01.json','utf8')).pages[0]
  const host=document.createElement('div'),root=createRoot(host)
  mode.world=world
  try{
   for(const [locale,title,column] of [['es','Dinámica · Intensidad del sonido','Significado y uso'],['en','Dynamics · Sound intensity','Meaning and use']]){
    mode.locale=locale
    await act(async()=>root.render(<ManualBookPage page={page} settings={{bpm:100}}/>))
    const details=host.querySelector<HTMLDetailsElement>('details[data-visual-table]')!
    const toggle=details.querySelector('summary')!
    expect(toggle.textContent).toBe(title)
    expect(details.open).toBe(false)
    toggle.click()
    expect(details.open).toBe(true)
    expect(details.querySelector('header')).toBeNull()
    expect(details.querySelector('thead')?.textContent).toContain(column)
    expect(details.querySelectorAll('tbody tr')).toHaveLength(17)
    expect(details.querySelectorAll('[data-expression-hairpin]')).toHaveLength(2)
    expect(details.previousElementSibling).toBeTruthy()
    expect(details.nextElementSibling).toBeTruthy()
    toggle.click()
    expect(details.open).toBe(false)
   }
  }finally{await act(async()=>root.unmount())}
 })
}

it('updates the written reference and player together when the toolbar edits one articulation',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 mode.world='classic';mode.locale='es'
 const page:ManualPage=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m08-c04.json','utf8')).pages[0]
 const host=document.createElement('div'),root=createRoot(host)
 let toolbar:ReturnType<typeof useLessonTempo>
 function Preview(){
  toolbar=useLessonTempo('7.4','',()=>{},100)
  return <LessonSoundSettings.Provider value={{lesson:toolbar}}><ManualBookPage page={page} settings={{bpm:100}}/></LessonSoundSettings.Provider>
 }
 try{
  await act(async()=>root.render(<Preview/>))
  const details=host.querySelector<HTMLDetailsElement>('details[data-expression-chart="articulation"]')!
  await act(async()=>{details.open=true;details.dispatchEvent(new Event('toggle'))})
  await act(async()=>{toolbar.select('agogic-0',60,100)})
  await act(async()=>toolbar.edit(84))
  const rows=details.querySelectorAll('tbody tr')
  expect(rows[0].querySelector('.agogicReference')?.textContent).toContain('♩ = 84')
  expect(rows[0].querySelector('.sampleInlineControls')?.textContent).toContain('84 BPM')
  expect(rows[1].querySelector('.agogicReference')?.textContent).toContain('♩ = 100')
 }finally{await act(async()=>root.unmount())}
})
