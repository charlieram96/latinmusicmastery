// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import source from '@/lib/solfeo/module-one-book.json'
vi.mock('@/components/solfeo/use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s})}))
vi.mock('../first-garden',()=>({GardenFrame:({children,withControls}:React.ComponentProps<typeof import('../first-garden').GardenFrame>)=><section>{children}{withControls?.(null)}</section>}))
vi.mock('../answer-reaction',()=>({KidsCorcheita:()=> <svg aria-label="Corcheita"/>}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
const play=vi.hoisted(()=>vi.fn())
vi.mock('@/components/solfeo/use-note-demonstration',()=>({useNoteDemonstration:()=>({play,active:null})}))
import {lessonNote} from '@/lib/solfeo/notes'
import {OriginStory,originStoryScenes} from '../origin-story'
it('keeps all seven canonical paragraphs, matched scenes, Corcheita and reversible navigation',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const pause=vi.spyOn(HTMLMediaElement.prototype,"pause").mockImplementation(()=>{})
 const page=source.lessons[0].pages.find(p=>p.blocks.some(b=>'kind' in b&&b.kind==='neumes'))!
 const scenes=originStoryScenes(page)
 expect(scenes.map(s=>s.text)).toEqual(page.blocks.filter(b=>b.type!=='h').map(b=>'text' in b?b.text:undefined))
 expect(scenes).toHaveLength(7)
 const host=document.createElement('div'),root=createRoot(host)
 const advance=vi.fn()
 await act(async()=>root.render(<OriginStory page={page} onNextPage={advance}/>))
 const button=(label:string)=>[...host.querySelectorAll('button')].find(b=>b.textContent===label)!
 expect(button('Anterior').disabled).toBe(true)
 for(let i=0;i<scenes.length;i++){
  const paragraph=host.querySelector('[role="region"] p')!
  expect(paragraph.innerHTML.replace(/<\/?strong[^>]*>/g,'')).toBe(scenes[i].text.replaceAll('<br/>','<br>'))
  if(i===3)expect(host.querySelector('[aria-label="Corcheita"]')).not.toBeNull()
  expect(host.querySelector('svg desc')?.textContent).toBeTruthy()
  expect(!!button('Ver los signos y símbolos')).toBe(i===1)
  const art=host.querySelector('[data-story-scene] image')!
  expect(art.getAttribute('href')).toBe('/solfeo-kids/worlds/'+['canto','pergamino','guido','53','notas-colgantes','cestas-acordes','piedras-pulso-fondo'][i]+'.webp')
  if(i===1){
   await act(async()=>button('Ver documento').click())
   expect(host.querySelector('[data-story-scene] image')).toBe(art)
   expect(host.querySelector('[data-document=true] image[href^="/local-course-assets/"]')).not.toBeNull()
   await act(async()=>button('Ver ilustración').click())
   await act(async()=>button('Ver los signos y símbolos').click())
   const dialog=document.querySelector<HTMLElement>('[role="dialog"]')!
   const enlarge=[...dialog.querySelectorAll('button')].find(b=>b.textContent==='Ampliar los signos')!
   await act(async()=>enlarge.click())
   expect(dialog.querySelector('[role="region"] img')).not.toBeNull()
   expect(dialog.textContent).not.toContain('La memoria')
   await act(async()=>dialog.querySelector<HTMLButtonElement>('[aria-label="Cerrar el libro"]')!.click())
   expect(host.querySelector('[role="region"] p')).toBe(paragraph)
  }
  if(i===2){
   expect(host.querySelector('[data-syllables]')?.textContent).toBe('UtReMiFaSolLa')
   await act(async()=>button('Ver en 3D').click())
   expect(host.querySelector('[data-document=true] img')?.getAttribute('src')).toBe('/solfeo-kids/worlds/guido-teodaldo.webp')
   expect(host.textContent).toContain('Recreación 3D')
   await act(async()=>button('Ver original').click())
   const original=document.querySelector<HTMLElement>('[role=dialog]')!
   expect(original.querySelector('img')?.getAttribute('src')).toBe('/local-course-assets/guido-e-teodaldo.jpg')
   expect(original.textContent).toContain('Biblioteca Nacional de Austria')
   await act(async()=>original.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})))
   await act(async()=>button('Volver al relato').click())
   expect(host.querySelector('[data-document=true]')).toBeNull()
  }
  if(i===3){
   await act(async()=>button('Ver documento').click())
   const score=host.querySelector<HTMLImageElement>('[data-document=true] img[src*=hymnus]')!
   expect(score.getAttribute('src')).toBe('/local-course-assets/hymnus-ut-queant-laxis-tetragram.png')
   expect([score.width,score.height]).toEqual([1225,684])
   await act(async()=>button('Ver ilustración').click())
  }
  if(i===4){
   const chimes=host.querySelectorAll<HTMLButtonElement>('[data-story-scene] button')
   expect(chimes).toHaveLength(7)
   for(const [index,pitch] of ['C4','D4','E4','F4','G4','A4','B4'].entries()){
    await act(async()=>chimes[index].click())
    expect(play).toHaveBeenLastCalledWith([{pitch,frequency:lessonNote(pitch).frequency,beats:1,index}],{preview:true})
   }
  }
  if(i===6){
   expect([...host.querySelectorAll('[data-story-scene] strong')].map(e=>e.textContent)).toEqual(['4 pulsos','2 pulsos','1 pulso','1 pulso'])
   expect(advance).not.toHaveBeenCalled()
   expect(button('Continuar').disabled).toBe(false)
   const stones=host.querySelectorAll<HTMLButtonElement>('[data-story-scene] button')
   expect(stones).toHaveLength(4)
   for(const index of [2,2,1,0,3]){
    const beats=[4,2,1,1][index]
    await act(async()=>stones[index].click())
    expect(host.querySelector('[data-landing]')?.getAttribute('data-landing')).toBe(String(index))
    const step=index===3?{index,beats}:{index,beats,pitch:'C4',frequency:lessonNote('C4').frequency}
    expect(play).toHaveBeenLastCalledWith([step],{preview:'pulse',holdNamed:true})
   }
  }
  if(i<scenes.length-1)await act(async()=>button('Continuar').click())
 }
 await act(async()=>button('Continuar').click())
 expect(advance).toHaveBeenCalledOnce()
 await act(async()=>root.render(<OriginStory page={page}/>))
 expect(button('Continuar').disabled).toBe(true)
 expect(host.textContent).toContain('¡Historia completa!')
 await act(async()=>button('Anterior').click())
 expect(host.querySelector('[role="region"] p')!.innerHTML).toBe(scenes[5].text)
 const cards=host.querySelectorAll('[data-story-scene] button')
 expect(cards).toHaveLength(3)
 for(const [i,notes] of [['C4'],['C4','E4','G4'],['C4','Eb4','G4']].entries()){
  await act(async()=>cards[i].dispatchEvent(new MouseEvent('click',{bubbles:true})))
  expect(play).toHaveBeenLastCalledWith([{pitches:notes,frequencies:notes.map(n=>lessonNote(n).frequency),beats:1.5,index:i}],{preview:true})
 }
 await act(async()=>root.unmount())
 pause.mockRestore()
})
