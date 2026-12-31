// @vitest-environment jsdom
import React,{act,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {lessonDictations,makeDictation} from '@/lib/solfeo/dictation-course'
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

function toggleVoices(host:HTMLElement){
  const label=Array.from(host.querySelectorAll('label')).find(item=>item.textContent?.includes('Habilitar voz humana'))
  act(()=>label!.querySelector('input')!.click())
}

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
    expect(options.timbre).toBe('piano')
    expect(options.neutral).not.toBe(true)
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
      click('Do4');click('negra')
      click('Re4');click('negra')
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
      expect([...host.querySelectorAll('[data-dictation-staff], h3, [aria-label="Figuras"], [aria-label="Silencios"]')].map(el=>el.getAttribute('aria-label')??el.textContent)).toEqual(['Mi dictado','Modelo original','Modelo del dictado','Figuras','Silencios'])
      click('Ocultar modelo')
      expect(host.querySelector('[aria-label="Modelo del dictado"]')).toBeNull()
      expect(host.querySelectorAll('[aria-label="Mi dictado"] [data-rhythm-glyph]')).toHaveLength(2)
      click('Comparar con el modelo')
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
    click('Re4');click('negra')
    click('Fa4');click('negra')
    click('Borrar')
    click('Deshacer')
    expect(play).toHaveBeenCalledTimes(3)
    expect(host.textContent).toContain('0 de 3')
    expect(host.querySelector('[data-listen-example]')).toBeNull()
    expect(host.textContent).not.toContain('Modelo')
    expect(host.querySelectorAll('[data-dictation-staff]')).toHaveLength(1)
    expect(host.querySelector('[aria-label="Compás 1 · Re4 negra · Fa4 negra"]')).toBeTruthy()
    act(()=>root.render(<Probe graded/>))
    expect(host.querySelector('[aria-label="Modelo del dictado"] [aria-label="Compás 1 · Sol4 negra · Si4 negra"]')).toBeTruthy()
    expect(host.querySelector('[data-dictation-writer]')).toBeNull()
    expect([...host.querySelectorAll('[data-dictation-staff]')].map(el=>el.getAttribute('aria-label'))).toEqual(['Mi dictado','Modelo del dictado'])
    click('Ocultar modelo')
    expect(host.querySelector('[aria-label="Modelo del dictado"]')).toBeNull()
    click('Mostrar modelo')
    expect(host.textContent).toContain('Modelo original')
    toggleVoices(host)
    act(()=>host.querySelector<HTMLInputElement>('input[aria-label="Voz masculina humana"]')!.click())
    click('Escuchar modelo')
    expect(play.mock.lastCall![0].map((n:{pitch:string})=>n.pitch)).toEqual(['G4','B4'])
    expect(play.mock.lastCall![1]).toMatchObject({timbre:'liam',holdNamed:true})
    expect(play.mock.lastCall![1].onFirstNote).toBeUndefined()
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0].map((n:{pitch:string})=>n.pitch)).toEqual(['D4','F4'])
    expect(play.mock.lastCall![1].timbre).toBe('liam')
    expect(play.mock.lastCall![1].neutral).not.toBe(true)
  } finally {act(()=>root.unmount())}
})

it('offers only the eight pitch positions, supports repeated notes by keyboard and corrects either slot',()=>{
  const {host,root,click}=setup()
  try {
    act(()=>root.render(<PitchDictationPractice onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.querySelectorAll('[data-rhythm-value]')).toHaveLength(10)
    expect(host.textContent).not.toMatch(/Nota [12]/)
    expect(Array.from(host.querySelectorAll('g[role=button] ellipse')).map(n=>n.getAttribute('cy'))).toEqual(['115','108','101','94','87','80','73','66'])
    for(const key of ['Enter',' ']){
      act(()=>{host.querySelector('[aria-label="Do5"]')!.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))})
      click('negra')
    }
    expect(host.querySelector('[aria-label="2 · Do5 negra"]')).toBeTruthy()
    click('2 · Do5 negra')
    click('Do4');click('negra')
    expect(host.querySelector('[aria-label="Compás 1 · Do5 negra · Do4 negra"]')).toBeTruthy()
    click('Deshacer')
    expect(host.querySelector('[aria-label="2 · Do5 negra"]')).toBeTruthy()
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
    expect(settings).toHaveBeenLastCalledWith({countInBars:1,bpm:100,beatsPerBar:2,volume:.7,subdivide:false})
    act(()=>host.querySelector<HTMLInputElement>('[data-subdivision] input')!.click())
    expect(settings).toHaveBeenLastCalledWith(expect.objectContaining({subdivide:true,beatsPerBar:2,bpm:100}))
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
    expect(play.mock.lastCall![1].timbre).toBe('piano')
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

it('plays the entire lesson excerpt and a single bar on piano without exposing the answers',()=>{
  const {host,root,click,listen}=setup()
  // Use an explicit three-bar excerpt so moving lessons cannot change this writing test.
  const dictation={plan:{key:'C' as const,beats:4 as const,bars:3,rhythm:true,bpm:75},notes:['G4/1','|','A4/1','|','B4/1']}
  try {
    act(()=>root.render(<PitchDictationPractice rounds={[dictation]} onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.textContent).toContain('Escucha el piano')
    expect(host.querySelectorAll('[data-dictation-staff]')).toHaveLength(1)
    expect(host.querySelectorAll('[data-dictation-measure]')).toHaveLength(3)
    expect(host.querySelectorAll('[aria-label="Notas disponibles"]')).toHaveLength(3)
    expect(listen()).toEqual(['G4','A4','B4'])
    expect(host.querySelectorAll('[aria-pressed=true] ellipse')).toHaveLength(0)
    click('Compás 2')
    click('Escuchar compás 2')
    expect(play.mock.lastCall![0]).toMatchObject([{pitch:'A4',beats:4}])
    expect(play.mock.lastCall![1].timbre).toBe('piano')
    expect(play.mock.lastCall![1].excerpt).toBeUndefined()
    click('Do4',3)
    click('redonda')
    click('Re4',1)
    click('redonda')
    click('Silencio de redonda')
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0].map((n:{pitch?:string})=>n.pitch)).toEqual(['D4',undefined,'C4'])
    expect(play.mock.lastCall![1].timbre).toBe('piano')
    click('Comparar con el modelo')
    expect(host.querySelectorAll('[aria-label="Modelo del dictado"] [data-dictation-measure]')).toHaveLength(3)
    expect(host.querySelectorAll('[aria-label="Notas disponibles"]')).toHaveLength(0)
  }finally{act(()=>root.unmount())}
})

it('keeps the same toolbar, pitch grid and written answer when returning to a one-bar dictation',()=>{
  const {host,root,click,listen}=setup()
  const rounds=[0,1,2].map(i=>makeDictation(1,5,i))
  try {
    act(()=>root.render(<PitchDictationPractice rounds={rounds} onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.querySelectorAll('[data-dictation-measure]')).toHaveLength(1)
    expect(host.querySelectorAll('[data-rhythm-value]')).toHaveLength(10)
    expect(host.querySelector('[aria-label="Ligadura de prolongación"]')).toBeTruthy()
    expect(host.querySelector('[data-book-controls] [aria-label="Ajustes del metrónomo"]')).toBeTruthy()
    expect(host.querySelector('[data-book-controls] [aria-label="Ajustes de narración"]')).toBeTruthy()
    expect(listen()).toEqual(['C4'])
    click('Do4');click('blanca');click('Ligadura de prolongación');click('blanca')
    expect(host.querySelector('[data-tie="within-bar"]')).toBeTruthy()
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0]).toMatchObject([{pitch:'C4',beats:4,tiedHeads:[{index:1,offset:2}]}])
    click('Comparar con el modelo');click('Siguiente dictado')
    expect(listen()).toEqual(['G4'])
    click('Página anterior')
    expect(host.querySelector('[data-tie="within-bar"]')).toBeTruthy()
    expect(host.textContent).toContain('Página 1 / 3')
  } finally {act(()=>root.unmount())}
})

it('ties identical notes across a barline, toggles beams silently and restores neighboring ties on undo',()=>{
  const {root,click,host,button}=setup()
  const rounds=[{plan:{key:'C' as const,bars:2,beats:2 as const,rhythm:true,bpm:75},notes:['C4/2','|','C4/2~']}]
  try {
    act(()=>root.render(<PitchDictationPractice rounds={rounds} onComplete={()=>{}}/>))
    click('Comenzar')
    expect(button('Ligadura de prolongación').disabled).toBe(true)
    click('Do4',1);click('blanca')
    click('Ligadura de prolongación');click('corchea')
    expect(host.querySelector('[data-tie="cross-bar"]')).toBeTruthy()
    click('Sol4',2);click('semicorchea')
    click('Fa4',2);click('semicorchea')
    click('Silencio de negra')
    expect(host.querySelectorAll('[data-note-beam]')).toHaveLength(2)
    click('Barras de unión')
    expect(host.querySelectorAll('[data-note-beam]')).toHaveLength(0)
    expect(host.querySelectorAll('[data-dictation-staff] [data-rhythm-glyph="note-4"]')).toHaveLength(2)
    click('Barras de unión')
    click('1 · Do4 blanca');click('Mi4',1);click('blanca')
    expect(host.querySelector('[data-tie]')).toBeNull()
    click('Deshacer')
    expect(host.querySelector('[data-tie="cross-bar"]')).toBeTruthy()
    expect(play).not.toHaveBeenCalled()
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0]).toMatchObject([{beats:2.5,pitch:'C4',tiedHeads:[{offset:2,index:1}]},{beats:.25,pitch:'G4'},{beats:.25,pitch:'F4'},{beats:1}])
  }finally{act(()=>root.unmount())}
})

it('retunes a written dotted note with keys and touch controls without losing selection or changing a rest',()=>{
  const {host,root,click}=setup()
  const selected=()=>host.querySelector('[data-dictation-measure] [aria-pressed=true][aria-label^="1 · "]')!
  const key=(key:string)=>act(()=>{selected().dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))})
  try{
    act(()=>root.render(<PitchDictationPractice onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.textContent).toContain('en la pantalla o en el teclado')
    expect(host.querySelector('[data-listen-example]')?.textContent).toMatch(/Do mayor · 2\/4 · [\d.]+ BPM/)
    expect(host.querySelector('[data-listen-example]')?.parentElement?.querySelector('input[type=checkbox]')).toBeNull()
    expect(host.querySelector('[data-listen-example]')?.parentElement?.nextElementSibling?.textContent).toBe('Activar metrónomo')
    expect(host.querySelector('[data-book-controls] [aria-label="Ajustes del metrónomo"]')).toBeTruthy()
    click('Si4');click('Puntillo');click('negra');click('Silencio de corchea')
    click('1 · Si4 negra con puntillo')
    key('ArrowUp')
    expect(selected().getAttribute('aria-label')).toContain('Do5 negra con puntillo')
    key('ArrowDown')
    click('Bajar un semitono')
    expect(selected().querySelector('[data-accidental=b]')).toBeTruthy()
    click('Subir un semitono')
    click('Sostenido')
    expect(selected().getAttribute('aria-label')).toContain('Si♯4')
    click('Bemol');click('Becuadro')
    expect(selected().getAttribute('aria-label')).toContain('Si♮4')
    click('Deshacer')
    expect(host.querySelector('[aria-label="1 · Si♭4 negra con puntillo"]')).toBeTruthy()
    click('Rehacer')
    expect(host.querySelector('[aria-label="1 · Si♮4 negra con puntillo"]')).toBeTruthy()
    click('2 · Silencio de corchea')
    expect(host.querySelector('button[aria-label="Subir un semitono"]:disabled')).toBeTruthy()
    expect(play).not.toHaveBeenCalled()
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0]).toMatchObject([{pitch:'B4',beats:1.5},{beats:.5}])
  }finally{act(()=>root.unmount())}
})

it.each([false,true])('preserves both tied heads in the shared quiz and exam input, exam=%s',exam=>{
  const {host,root,click}=setup()
  const q=exam?withExamDictation([],'exam-9',true,9)[0]:withPitchDictation([],'lesson',true)[0]
  function Probe(){
    const [value,setValue]=useState<unknown>()
    return <StaffNoteInput question={q} answer={value} isGraded={false} onChange={setValue}/>
  }
  try{
    act(()=>root.render(<Probe/>))
    expect(host.querySelectorAll('details ol li')).toHaveLength(7)
    expect(host.textContent).toContain('No necesitas pulsar Shift')
    click('Re4',1);click('corchea');click('Ligadura de prolongación');click('corchea')
    click('2 · Re4 corchea ligada',1);click('Bemol')
    expect(host.querySelector('[aria-label="Compás 1 · Re♭4 corchea · Re♭4 corchea ligada"]')).toBeTruthy()
    expect(host.querySelectorAll('[data-accidental=b]')).toHaveLength(1)
    click('Deshacer')
    expect(host.querySelector('[aria-label="Compás 1 · Re4 corchea · Re4 corchea ligada"]')).toBeTruthy()
  }finally{act(()=>root.unmount())}
})

it('explains tying before and after writing, then lets the student detach the selected note',()=>{
  const {host,root,click}=setup()
  try{
    act(()=>root.render(<PitchDictationPractice onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.textContent).toContain('Toca la segunda en el pentagrama')
    click('Do4');click('negra')
    expect(host.textContent).toContain('Para prolongar Do4')
    click('Ligadura de prolongación')
    expect(host.textContent).toContain('Elige la duración de la segunda nota')
    click('negra')
    click('2 · Do4 negra ligada')
    click('Quitar ligadura')
    expect(host.querySelector('[data-tie]')).toBeNull()
    expect(host.textContent).toContain('Pulsa «Ligar a la anterior»')
    click('Subir un semitono')
    expect(host.textContent).toContain('La nota anterior es Do4')
    click('Bajar un semitono')
    click('Ligar a la anterior')
    expect(host.querySelector('[data-tie]')).toBeTruthy()
    expect(host.textContent).toContain('El arco une las dos notas')
    click('Escuchar mis notas')
    expect(play.mock.lastCall![0]).toMatchObject([{pitch:'C4',beats:2,tiedHeads:[{index:1,offset:1}]}])
  }finally{act(()=>root.unmount())}
})

it('follows the shared guide for dots, rests and four beamed sixteenths without Shift',()=>{
  const {host,root,click}=setup()
  try{
    act(()=>root.render(<PitchDictationPractice onComplete={()=>{}}/>))
    click('Comenzar')
    expect(host.querySelectorAll('details ol li')).toHaveLength(7)
    click('Do4');click('Puntillo')
    expect(host.textContent).toContain('Puntillo activo')
    click('corchea');click('Compás 1');click('Silencio de semicorchea')
    for(const pitch of ['Do4','Re4','Mi4','Fa4']){click(pitch);click('semicorchea')}
    expect(host.querySelectorAll('[data-note-beam]')).toHaveLength(3)
    click('Barras de unión')
    expect(host.querySelectorAll('[data-note-beam]')).toHaveLength(0)
    expect(host.querySelector('[aria-label="1 · Do4 corchea con puntillo"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="2 · Silencio de semicorchea"]')).toBeTruthy()
  }finally{act(()=>root.unmount())}
})

it('starts on piano, uses a neutral vowel by opt-in and sings names only during review',()=>{
  const {host,root,click,listen}=setup()
  const female=()=>host.querySelector<HTMLInputElement>('input[aria-label="Voz femenina humana"]')
  try{
    act(()=>root.render(<PitchDictationPractice onComplete={()=>{}}/>))
    click('Comenzar')
    listen()
    expect(female()!.disabled).toBe(true)
    click('Do4');click('negra')
    expect(female()!.disabled).toBe(true)
    click('Sol4');click('negra')
    expect(female()!.disabled).toBe(true)
    toggleVoices(host)
    act(()=>female()!.click())
    click('Escuchar dictado')
    expect(play.mock.lastCall![1]).toMatchObject({timbre:'aurielle',neutral:true,holdNamed:false})
    click('Comparar con el modelo')
    click('Escuchar modelo')
    expect(play.mock.lastCall![1]).toMatchObject({timbre:'aurielle',holdNamed:true})
    expect(play.mock.lastCall![1].neutral).not.toBe(true)
    click('Escuchar mis notas')
    expect(play.mock.lastCall![1].timbre).toBe('aurielle')
    click('Ocultar modelo')
    toggleVoices(host)
    expect(female()!.disabled).toBe(true)
    listen()
    click('Comparar con el modelo')
    expect(host.querySelector<HTMLInputElement>('input[aria-label="Piano"]')!.checked).toBe(true)
    click('Deshacer')
    expect(female()!.disabled).toBe(true)
    listen()
  }finally{act(()=>root.unmount())}
})

it('requires opt-in to play a final exam answer with a singer',()=>{
  const {host,root,click}=setup()
  const q=withExamDictation([],'exam-9',true,9)[0]
  const answer={pitches:q.correct_answer!.split(' '),listens:3}
  const change=vi.fn()
  const render=(graded:boolean)=>act(()=>root.render(<StaffNoteInput question={q} isGraded={graded} answer={answer} onChange={change}/>))
  try{
    render(false)
    expect(host.querySelector<HTMLInputElement>('input[aria-label="Voz masculina humana"]')!.disabled).toBe(true)
    render(true)
    expect([...host.querySelectorAll('[data-dictation-staff]')].map(el=>el.getAttribute('aria-label'))).toEqual(['Mi dictado','Modelo del dictado'])
    click('Ocultar modelo')
    expect(host.querySelectorAll('[data-dictation-staff]')).toHaveLength(1)
    click('Mostrar modelo')
    expect(host.textContent).toContain('Modelo original')
    toggleVoices(host)
    act(()=>host.querySelector<HTMLInputElement>('input[aria-label="Voz masculina humana"]')!.click())
    click('Escuchar modelo')
    expect(play.mock.lastCall![1]).toMatchObject({timbre:'liam',holdNamed:true})
    expect(play.mock.lastCall![1].onFirstNote).toBeUndefined()
    expect(change).not.toHaveBeenCalled()
  }finally{act(()=>root.unmount())}
})

it('uses the written target for the default tempo in both practice and graded dictation',()=>{
  const {root,click}=setup()
  const dictation={plan:{key:'C' as const,bars:1,beats:2 as const,rhythm:true,bpm:60},
    notes:[...Array(8).fill('C4/32'),'E4/4']}
  try{
    act(()=>root.render(<PitchDictationPractice rounds={[dictation]} onComplete={()=>{}}/>))
    click('Comenzar')
    expect(settings).toHaveBeenLastCalledWith(expect.objectContaining({bpm:80,countInBars:1}))
    const question=withPitchDictation([],'graded',true,dictation)[0]
    act(()=>root.render(<StaffNoteInput question={question} isGraded={false} answer={undefined} onChange={()=>{}}/>))
    expect(settings).toHaveBeenLastCalledWith(expect.objectContaining({bpm:80,countInBars:1}))
  }finally{act(()=>root.unmount())}
})

it('displays one final dictation per lesson page and restores notes after the farewell',()=>{
  const {host,root,click}=setup()
  const rounds=lessonDictations(10,61)!
  const renderPage=(page:number)=>act(()=>root.render(<PitchDictationPractice
    rounds={rounds} hasQuiz={false} onComplete={vi.fn()}
    lessonPages={{page,controls:<nav>Página {page+1} / 11</nav>,farewell:<p>Despedida</p>}}/>))
  const written=()=>host.querySelector('[aria-label="Mi dictado"] [aria-label="Compás 1 · Sol4 negra"]')
  try {
    renderPage(0)
    click('Sol4',1)
    click('negra')
    expect(written()).toBeTruthy()
    for(let page=1;page<10;page++){
      renderPage(page)
      expect(host.querySelectorAll('[data-pitch-dictation]')).toHaveLength(1)
      expect(host.querySelectorAll('nav')).toHaveLength(1)
      expect(host.textContent).toContain('Página '+(page+1)+' / 11')
      expect(written()).toBeNull()
    }
    renderPage(10)
    expect(host.textContent).toBe('Despedida')
    renderPage(0)
    expect(written()).toBeTruthy()
  } finally {act(()=>root.unmount())}
})
