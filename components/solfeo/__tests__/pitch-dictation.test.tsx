// @vitest-environment jsdom
import React,{act,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {makeDictation} from '@/lib/solfeo/dictation-course'
import {withExamDictation,withPitchDictation} from '@/lib/solfeo/pitch-dictation'
import {StaffNoteInput} from '@/components/class-viewer/lesson-viewer/quiz/staff-note-input'
import {PitchDictationPractice} from '../pitch-dictation'

vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
const play=vi.fn().mockResolvedValue(undefined), stop=vi.fn()
const settings=vi.fn()
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:(options:unknown)=>{
  settings(options)
  return {play,stop,active:null,playing:false}
}}))

Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
afterEach(()=>{vi.clearAllMocks()})

function setup(){
  const host=document.createElement('div'),root=createRoot(host)
  const button=(text:string)=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes(text))!
  const click=(text:string,measure?:number)=>act(()=>{
    const svg=host.querySelector((measure?`[data-dictation-measure="${measure}"] `:'')+`[role="button"][aria-label="${text}"], button[aria-label="${text}"]`)
    if (svg) svg.dispatchEvent(new MouseEvent('click',{bubbles:true}))
    else button(text).click()
  })
  const listen=()=>{
    click('Escuchar dictado')
    const [notes,options]=play.mock.lastCall!
    expect(options.neutral).toBe(true)
    expect(options.excerpt).toBeUndefined()
    act(()=>options.onFirstNote())
    return notes.map((note:{pitch:string})=>note.pitch)
  }
  return {host,root,button,click,listen}
}

it('keeps edits silent, permits replay and requires a model comparison for every practice pair',()=>{
  const {host,root,button,click,listen}=setup()
  const finish=vi.fn()
  try {
    act(()=>root.render(<PitchDictationPractice onComplete={finish}/>))
    click('Comenzar')
    for(const [i,pair] of [['C4','D4'],['G4','A4'],['G4','F4']].entries()){
      expect(host.textContent).toContain(`Dictado musical · ${i+1} / 3`)
      expect(button('Escuchar mis notas').disabled).toBe(true)
      play.mockClear()
      click('Do4')
      click('Re4')
      click('Deshacer')
      expect(button('Escuchar mis notas').disabled).toBe(true)
      click('Rehacer')
      expect(play).not.toHaveBeenCalled()
      expect(button('Comparar con el modelo').disabled).toBe(true)
      for(let n=0;n<4;n++)expect(listen()).toEqual(pair)
      expect(host.querySelector('[aria-label="Modelo del dictado"]')).toBeNull()
      click('Escuchar mis notas')
      expect(play.mock.lastCall![0].map((n:{pitch:string})=>n.pitch)).toEqual(['C4','D4'])
      click('Comparar con el modelo')
      expect(host.querySelectorAll('[aria-label="Modelo del dictado"] [data-rhythm-glyph]')).toHaveLength(2)
      expect(finish).not.toHaveBeenCalled()
      click(i===2?'Continuar al quiz':'Siguiente dictado')
    }
    expect(finish).toHaveBeenCalledOnce()
  } finally {act(()=>root.unmount())}
})

it('keeps the assessment hidden until grading and never restores a listen when editing',()=>{
  const {host,root,click,listen}=setup()
  const question=withPitchDictation([],'local-solfeo-m01-c03',true)[0]
  function Probe({graded}:{graded:boolean}){
    const [answer,change]=useState<unknown>()
    return <StaffNoteInput question={question} isGraded={graded} answer={answer} onChange={change}/>
  }
  try {
    act(()=>root.render(<Probe graded={false}/>))
    expect(host.textContent).toContain('3 de 3')
    for(let n=0;n<3;n++)expect(listen()).toEqual(['G4','B4'])
    click('Re4')
    click('Fa4')
    click('Borrar')
    click('Deshacer')
    expect(play).toHaveBeenCalledTimes(3)
    expect(host.textContent).toContain('0 de 3')
    expect(host.querySelector('[data-listen-example]')).toBeNull()
    expect(host.textContent).not.toContain('Modelo')
    expect(host.querySelectorAll('[data-dictation-staff]')).toHaveLength(1)
    expect(host.querySelector('[aria-label="Compás 1 · Re4 · Fa4"]')).toBeTruthy()
    act(()=>root.render(<Probe graded/>))
    expect(host.textContent).toContain('Modelo · Sol4 · Si4')
    expect(host.querySelector('button')).toBeNull()
  } finally {act(()=>root.unmount())}
})

it('offers only the eight pitch positions, supports repeated notes by keyboard and corrects either slot',()=>{
  const {host,root,click}=setup()
  try {
    act(()=>root.render(<PitchDictationPractice onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.querySelector('[data-rhythm-value]')).toBeNull()
    expect(Array.from(host.querySelectorAll('g[role=button] ellipse')).map(n=>n.getAttribute('cy'))).toEqual(['115','108','101','94','87','80','73','66'])
    for(const key of ['Enter',' ']){
      act(()=>{host.querySelector('[aria-label="Do5"]')!.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))})
    }
    expect(host.textContent).toContain('Nota 2 · Do5')
    click('Nota 2')
    click('Do4')
    expect(host.querySelector('[aria-label="Compás 1 · Do5 · Do4"]')).toBeTruthy()
    click('Deshacer')
    expect(host.textContent).toContain('Nota 2 · Do5')
    expect(play).not.toHaveBeenCalled()
  } finally {act(()=>root.unmount())}
})

it('starts a 6/8 exam with one two-beat pickup and hides the model and pitches during the prompt',()=>{
  const {host,root,listen}=setup()
  const question=withExamDictation([],'exam-9',true,9)[0]
  const {plan}=makeDictation(9,0,0,true)
  try{
    act(()=>root.render(<StaffNoteInput question={question} isGraded={false} answer={undefined} onChange={()=>{}}/>))
    expect(host.textContent).toContain('un compás de preparación de 2 pulsos')
    expect(settings).toHaveBeenLastCalledWith({countInBars:1,bpm:plan.bpm,beatsPerBar:2})
    expect(host.querySelectorAll('[data-dictation-staff]')).toHaveLength(1)
    expect(host.querySelectorAll('[data-dictation-measure]')).toHaveLength(plan.bars)
    listen()
    expect(host.querySelector('[aria-label="Modelo del dictado"]')).toBeNull()
    expect(host.querySelector('[aria-pressed=true] ellipse')).toBeNull()
  }finally{act(()=>root.unmount())}
})

it('writes a phrase in D with rests, preserves the other bars when correcting, and plays only on request',()=>{
  const {host,root,click,button}=setup()
  const rounds=[{plan:{key:'D' as const,bars:2,beats:4 as const,rhythm:true,bpm:76},notes:['D4/1','|','F#4/1']}]
  try {
    act(()=>root.render(<PitchDictationPractice rounds={rounds} onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.querySelectorAll('[data-rhythm-value]')).toHaveLength(10)
    expect(host.querySelector('[aria-label="Fa4"]')).toBeNull()
    const sixteenth=host.querySelector<HTMLButtonElement>('button[aria-label="semicorchea"]')!
    expect(sixteenth.disabled).toBe(true)
    click('Fa♯4')
    expect(sixteenth.disabled).toBe(false)
    expect(host.querySelector('[data-dictation-staff] [data-rhythm-glyph]')).toBeNull()
    click('semicorchea')
    click('Silencio de semicorchea')
    click('Sol4')
    click('corchea')
    click('La4')
    click('negra')
    click('Re4')
    click('blanca')
    expect(host.textContent).toContain('Compás 2 / 2')
    click('Re5',2)
    click('redonda')
    click('Compás 1')
    click('1 · Fa♯4 semicorchea')
    click('Mi4')
    click('semicorchea')
    click('Deshacer')
    expect(play).not.toHaveBeenCalled()
    expect(button('Escuchar mis notas').disabled).toBe(false)
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0].map((n:{pitch?:string;beats:number})=>[n.pitch,n.beats])).toEqual([['F#4',.25],[undefined,.25],['G4',.5],['A4',1],['D4',2],['D5',4]])
    expect(play.mock.lastCall![1].neutral).toBe(true)
    click('Rehacer')
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0][0].pitch).toBe('E4')
  } finally {act(()=>root.unmount())}
})

it('opens all six bars at once, lets a student start in the last bar, and counts dotted quarters in 6/8',()=>{
  const {host,root,click,button}=setup()
  const rounds=[{plan:{key:'G' as const,bars:6,beats:2 as const,compound:true,rhythm:true,advanced:true,bpm:60},
    notes:Array(6).fill('G4/4. G4/4.').join(' | ').split(' ')}]
  try{
    act(()=>root.render(<PitchDictationPractice rounds={rounds} onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.querySelectorAll('[data-dictation-measure]')).toHaveLength(6)
    const staff=host.querySelector('[data-dictation-staff]')!
    expect(staff.querySelectorAll('line')).toHaveLength(5)
    expect(staff.querySelectorAll('[aria-label="Sol4"]')).toHaveLength(6)
    expect(staff.textContent?.split('\uE050')).toHaveLength(2)
    expect(staff.textContent?.split('\uE262')).toHaveLength(2)
    for(let n=0;n<2;n++){
      click('Sol4',6)
      click('Puntillo')
      click('negra')
    }
    click('2 · Sol4 negra con puntillo')
    click('Ligar a la anterior')
    expect(host.querySelector('[data-dictation-measure="6"]')?.textContent).toBeDefined()
    expect(host.querySelector('[aria-label*="puntillo ligada"]')).toBeTruthy()
    click('Deshacer')
    expect(host.querySelector('[aria-label*="puntillo ligada"]')).toBeNull()
    click('Rehacer')
    for(let i=1;i<=5;i++){
      click('Re4',i)
      click('Puntillo')
      click('blanca')
    }
    expect(play).not.toHaveBeenCalled()
    expect(button('Escuchar mis notas').disabled).toBe(false)
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0].map((n:{beats:number})=>n.beats)).toEqual([2,2,2,2,2,2])
  } finally {act(()=>root.unmount())}
})

it('plays the entire lesson excerpt and a single bar on la without exposing the answers',()=>{
  const {host,root,click,listen}=setup()
  const dictation=makeDictation(4,1,0)
  try {
    act(()=>root.render(<PitchDictationPractice rounds={[dictation]} onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.textContent).toContain('sílaba «la»')
    expect(host.querySelectorAll('[data-dictation-staff]')).toHaveLength(1)
    expect(host.querySelectorAll('[data-dictation-measure]')).toHaveLength(3)
    expect(host.querySelectorAll('[aria-label="Notas disponibles"]')).toHaveLength(3)
    expect(listen()).toEqual(['G4','A4','B4'])
    expect(host.querySelectorAll('[aria-pressed=true] ellipse')).toHaveLength(0)
    click('Compás 2')
    click('Escuchar compás 2')
    expect(play.mock.lastCall![0]).toMatchObject([{pitch:'A4',beats:4}])
    expect(play.mock.lastCall![1].neutral).toBe(true)
    expect(play.mock.lastCall![1].excerpt).toBeUndefined()
    click('Do4',3)
    click('redonda')
    click('Re4',1)
    click('redonda')
    click('Silencio de redonda')
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0].map((n:{pitch?:string})=>n.pitch)).toEqual(['D4',undefined,'C4'])
    expect(play.mock.lastCall![1].neutral).toBe(true)
    click('Comparar con el modelo')
    expect(host.querySelectorAll('[aria-label="Modelo del dictado"] [data-dictation-measure]')).toHaveLength(3)
    expect(host.querySelectorAll('[aria-label="Notas disponibles"]')).toHaveLength(0)
  }finally{act(()=>root.unmount())}
})
