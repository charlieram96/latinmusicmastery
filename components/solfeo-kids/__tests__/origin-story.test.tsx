// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import source from '@/lib/solfeo/module-one-book.json'
vi.mock('@/components/solfeo/use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s})}))
vi.mock('../first-garden',()=>({GardenFrame:({children}:any)=><section>{children}</section>}))
vi.mock('../answer-reaction',()=>({KidsCorcheita:()=> <svg aria-label="Corcheita"/>}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
const play=vi.hoisted(()=>vi.fn())
vi.mock('@/components/solfeo/use-note-demonstration',()=>({useNoteDemonstration:()=>({play,active:null})}))
import {lessonNote} from '@/lib/solfeo/notes'
import {OriginStory,originStoryScenes} from '../origin-story'
it('keeps all seven canonical paragraphs, matched scenes, Corcheita and reversible navigation',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const page=source.lessons[0].pages.find(p=>p.blocks.some(b=>'kind' in b&&b.kind==='neumes'))!
 const scenes=originStoryScenes(page)
 expect(scenes.map(s=>s.text)).toEqual(page.blocks.filter(b=>b.type!=='h').map(b=>'text' in b?b.text:undefined))
 expect(scenes).toHaveLength(7)
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<OriginStory page={page}/>))
 const button=(label:string)=>[...host.querySelectorAll('button')].find(b=>b.textContent===label)!
 expect(button('Anterior').disabled).toBe(true)
 for(let i=0;i<scenes.length;i++){
  const paragraph=host.querySelector('[role="region"] p')!
  expect(paragraph.innerHTML).toBe(scenes[i].text.replaceAll('<br/>','<br>'))
  expect(host.querySelector('[aria-label="Corcheita"]')).not.toBeNull()
  expect(host.querySelector('svg desc')?.textContent).toBeTruthy()
  expect(!!button('Ver los signos y símbolos')).toBe(i===1)
  if(i===1){
   await act(async()=>button('Ver los signos y símbolos').click())
   const dialog=document.querySelector<HTMLElement>('[role="dialog"]')!
   const enlarge=[...dialog.querySelectorAll('button')].find(b=>b.textContent==='Ampliar los signos')!
   await act(async()=>enlarge.click())
   expect(dialog.querySelector('[role="region"] img')).not.toBeNull()
   expect(dialog.textContent).not.toContain('La memoria')
   await act(async()=>dialog.querySelector<HTMLButtonElement>('[aria-label="Cerrar el libro"]')!.click())
   expect(host.querySelector('[role="region"] p')).toBe(paragraph)
  }
  if(i<scenes.length-1)await act(async()=>button('Continuar').click())
 }
 expect(button('Continuar').disabled).toBe(true)
 expect(host.textContent).toContain('¡Historia completa!')
 await act(async()=>button('Anterior').click())
 expect(host.querySelector('[role="region"] p')!.innerHTML).toBe(scenes[5].text)
 const cards=host.querySelectorAll('[role="button"]')
 expect(cards).toHaveLength(3)
 for(const [i,notes] of [['C4'],['C4','E4','G4'],['C4','Eb4','G4']].entries()){
  await act(async()=>cards[i].dispatchEvent(new MouseEvent('click',{bubbles:true})))
  expect(play).toHaveBeenLastCalledWith([{pitches:notes,frequencies:notes.map(n=>lessonNote(n).frequency),beats:1.5,index:i}],{preview:true})
 }
 await act(async()=>root.unmount())
})
