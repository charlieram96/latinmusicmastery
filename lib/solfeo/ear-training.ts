import type { SectionWithClasses } from '@/components/admin/course-studio/types'
import type { AudioChoiceOptions, QuizQuestion } from '@/types/modules'
import { SOLFEO_ID } from './hybrid'
import { lessonNote } from './notes'
import { majorScale } from './key-signature-routines'
import { earText } from './ear-text'
import type {DemoStep} from './aurielle'

export const earId='local-solfeo-kids-m14'
export const isEarTraining=(id:string)=>id===earId||id.startsWith(earId+'-c')
export const chromatic=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
const flats=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
const natural=['C','D','E','F','G','A','B']
const names=['Do','Re','Mi','Fa','Sol','La','Si']
export function earName(pitch:string,es:boolean){
  return (es?names[natural.indexOf(pitch[0])]+pitch.slice(1):pitch).replace('#','♯').replace('b','♭').replace('n','♮')
}
export function pitchAt(midi:number,flat=false){
  return (flat?flats:chromatic)[midi%12]+(Math.floor(midi/12)-1)
}
export function pitchClass(pitch:string){return lessonNote(pitch).midi%12}
export function classNameAt(pc:number,es:boolean){
  const sharp=earName(chromatic[pc],es)
  return chromatic[pc]===flats[pc]?sharp:sharp+' / '+earName(flats[pc],es)
}
export function earSteps(pitches:string[],chord=false,cents=0):DemoStep[]{
  const notes=pitches.map(lessonNote)
  if(chord)return [{index:0,pitches,frequencies:notes.map(n=>n.frequency),beats:2}]
  return notes.map(({frequency},index)=>({index,pitch:pitches[index],frequency:frequency*2**((index?cents:0)/1200),beats:2}))
}
export function shuffled<T>(items:readonly T[]){
  const copy=items.slice()
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
export const earLessons=earText.map(({title,pages},i)=>({
  title,pages:pages.map(p=>p.title),models:pages.map(p=>p.pitches),number:i+1,
}))
export function earSection():SectionWithClasses {
  const fields={description:null,description_es:null,created_at:null,updated_at:null}
  return {...fields,id:earId,course_id:SOLFEO_ID,order_index:11,
    title:'Train your ear · Perfect pitch',title_es:'Entrena tu oído · Oído absoluto',
    classes:earLessons.map(({title,number},i)=>({
      ...fields,id:earId+'-c'+String(number).padStart(2,'0'),section_id:earId,order_index:i,is_free:true,items:[],
      title:title[1],title_es:title[0],
    }))}
}

export function earPool(n:number){
  if(n===4)return ['C','B','C#','D']
  if(n===5)return ['C','G']
  if(n===6)return ['C','E','G']
  if(n===7)return ['C','D','E','F','G']
  if(n===8||n===9)return natural
  if(n>=10&&n<=14)return chromatic.filter(p=>natural.includes(p)||['C#','D#','F#','G#','A#'].indexOf(p)<n-9)
  return chromatic
}
export const chords:Record<number,string[][]>={
  27:['C4 G4','D4 F4','E4 B4','A3 C4','F4 A4','D4 A4','G3 D4','B3 F4'].map(x=>x.split(' ')),
  28:['C4 E4 G4','A3 C4 E4','F3 A3 C4','D4 F4 A4','G3 B3 D4','E4 G4 B4','D4 F#4 A4','C4 Eb4 G4'].map(x=>x.split(' ')),
  29:['G3 B3 D4 F4','B3 D4 F4 G4','D4 F4 G4 B4','F3 G3 B3 D4','C4 E4 G4 B4','D4 F4 A4 C5','A3 C4 E4 G4','C4 Eb4 G4 Bb4'].map(x=>x.split(' ')),
}
export const phrases:Record<number,string[][]>={
  24:['C4 E4','F4 D4','B4 A4 C5','G4 E4 D4','F4 B3 D4 A4','D4 C4 G4 F4','C#4 A4 Bb4','A4 E4 B4 G4'].map(x=>x.split(' ')),
  26:['C4 C#4 D4 E4','Db4 D4 Eb4 E4','F4 Gb4 G4 D4','G4 G#4 A4 F4','Bb4 A4 Ab4 G4','A4 Bb4 B4 C5','E4 Eb4 D4 Db4','C5 B4 Bb4 A4'].map(x=>x.split(' ')),
  30:['C4 E4 G4 A4 G4 E4','G4 B4 D5 C5 B4 G4','F4 A4 C5 Bb4 A4 F4','E4 G#4 B4 A4 G#4 E4','A3 C4 E4 G4 F4 E4','D4 F#4 A4 G4 F#4 D4','Bb3 D4 F4 G4 F4 D4','Eb4 G4 Bb4 Ab4 G4 Eb4'].map(x=>x.split(' ')),
}
export type EarCue={
  pitches:string[]; chord?:boolean; cents?:number; bpm?:number; timbre?:string; gain?:number
  changeTimbre?:boolean;gap?:number; interference?:boolean; target?:number; octave?:boolean
}
export function cueSteps(cue:EarCue){
  const steps=earSteps(cue.pitches,cue.chord,cue.cents)
  if(cue.gap)steps.splice(1,0,{index:-1,beats:cue.gap})
  if(cue.gain)for(const step of steps)step.gain=cue.gain
  return steps
}
export function quizCue(q:QuizQuestion){
  return (q.options as AudioChoiceOptions).earCue!
}
export function relativeMinor(scale:string[]){
  return scale.slice(5,7).map(p=>p.slice(0,-1)+(Number(p.slice(-1))-1)).concat(scale.slice(0,6))
}
// As the pitch set grows, change the sound of the whole quiz, never the
// instrument for just the new note (which would give away the answer).
const quizTimbre:Record<number,string>={
  5:'vibraphone',6:'harp',7:'clarinet',8:'marimba',9:'marimba',10:'violin',11:'oboe',12:'soprano-sax',
  13:'viola',14:'flute',16:'electric',17:'clarinet',18:'grand',19:'random',
  22:'sine',23:'guitar',31:'random',
}
function quizItems(n:number):EarCue[]{
  if(n===32)return [
    ...quizItems(3),...quizItems(18).slice(0,4),...quizItems(19).slice(0,6),
    ...quizItems(21).slice(0,3),...quizItems(26).slice(0,3),...quizItems(30).slice(0,2),
    ...[27,28,29].flatMap(k=>quizItems(k).slice(0,2)),
  ]
  if(chords[n])return chords[n].map(pitches=>({pitches,chord:true}))
  if(phrases[n])return phrases[n].map(pitches=>({pitches,bpm:n===30?135:100}))
  if(n===2)return [
    ...['C5','D#4','F#4','A4'].map(p=>({pitches:[p],timbre:'organ',bpm:75})),
    ...['E4 G4','A4 F4','G4 G4','B4 C5','F4 Eb4'].map(pair=>({pitches:pair.split(' ')})),
  ]
  if(n===1)return ['C4 G4','E4 C4','F#4 F#4','Bb4 A4','D4 Eb4','C5 C5','Db4 C4','G4 Ab4','F4 F4'].map(pair=>({pitches:pair.split(' ')}))
  if(n===21)return [-25,0,25,15,-15,0,0,35,-35].map((cents,i)=>({pitches:Array(2).fill(['A4','E4','D4'][i%3]),cents,timbre:'sine'}))
  if(n===25)return ['C4','F#4','B4','Eb4','A4','D4','Bb4','E4'].map((p,i)=>({pitches:[p,'G4',i%2?pitchAt(lessonNote(p).midi+1):p],gap:3,interference:true}))
  const pool=earPool(n)
  if(n===15)return [majorScale('C',0),relativeMinor(majorScale('E',-3)),relativeMinor(majorScale('F',-1)),majorScale('D',2)].map(pitches=>({pitches}))
  const count=n===19?20:n===31?24:n===4?6:n===5?5:n===18?12:pool.length
  return Array.from({length:count},(_,i)=>{
    const pc=n===4?['C','B','C','C#','C','D'][i]:pool[i%pool.length]
    const octave=n===18?[3,4,5][i%3]:n===17?[3,5][i%2]:[19,31].includes(n)?[4,5,3,4,3][i%5]:n===9||([4,5].includes(n)&&i%3===1)?5:4
    const pitch=n===18?['C','E','G','A'][Math.floor(i/3)]+octave:pc+octave
    return {pitches:[pitch],octave:n===18,
      timbre:n===20?(i%2?'liam':'aurielle'):quizTimbre[n],
      gain:n===31?[.13,.17,.20][i%3]:undefined,bpm:n===31?[75,100,135][i%3]:75}
  })
}
export function earQuestions(id:string,number:number,es:boolean):QuizQuestion[]{
  // Keep authored IDs for saved results, numbering only the surviving rows.
  const seen=new Set<string>()
  return quizItems(number).flatMap<QuizQuestion>((cue,i)=>{
    const key=JSON.stringify(cue)
    if(seen.has(key))return []
    const order_index=seen.size
    seen.add(key)
    const {pitches,cents,chord,interference,octave}=cue
    const pc=pitchClass(pitches[0])
    let choices=earPool(number).map(p=>({id:p,text:classNameAt(pitchClass(p+'4'),es)}))
    let answer=chromatic[pc]
    let question=es?'¿Qué nota escuchas?':'Which note do you hear?'
    const named=(xs:string[])=>xs.map(p=>earName(p,es)).join(' · ')
    const labels=(list:string[])=>list.map((text,k)=>({id:String(k),text}))
    if(number===15&&pitches.length===8||number===28&&i<4){
      const scale=number===15
      choices=labels(es?['Mayor',scale?'Menor natural':'Menor']:['Major',scale?'Natural minor':'Minor'])
      answer=lessonNote(pitches[scale?2:1]).midi-lessonNote(pitches[0]).midi===4?'0':'1'
      question=scale?(es?'¿Qué tipo de escala escuchas?':'What type of scale do you hear?'):(es?'¿Qué tipo de tríada escuchas?':'What type of triad do you hear?')
    }else if(number===29&&i<4){
      choices=labels(es?['Estado fundamental','Primera inversión','Segunda inversión','Tercera inversión']:['Root position','First inversion','Second inversion','Third inversion'])
      answer=String(['G','B','D','F'].indexOf(pitches[0][0]))
      question=es?'Escucha el bajo. ¿En qué posición suena Sol7?':'Listen for the bass. Which position of G7 do you hear?'
    }else if(cents!==undefined||number===1||(number===2&&pitches.length===2)){
      const delta=cents??lessonNote(pitches[1]).midi-lessonNote(pitches[0]).midi
      choices=labels(es?['Más grave','Igual','Más aguda']:['Lower','Same','Higher'])
      answer=String(1+Math.sign(delta))
      question=es?'¿Cómo suena la segunda nota respecto a la primera?':'How does the second pitch compare with the first?'
    }else if(number===4||interference){
      choices=labels(es?['Sí','No']:['Yes','No'])
      answer=(interference?pitches[0]===pitches.at(-1):pc===0)?'0':'1'
      question=interference?(es?'¿Coinciden la primera y la última nota?':'Do the first and last notes match?'):(es?'¿Es Do la nota que escuchas?':'Is the note C?')
    }else if(octave){
      choices=labels([3,4,5].map(o=>earName(pitches[0][0]+o,es)))
      answer=String(Number(pitches[0].slice(-1))-3)
      question=es?'¿Qué nota y octava escuchas?':'Which note and octave do you hear?'
    }else if(pitches.length>1){
      const set=chord?chords[pitches.length+25]:phrases[pitches.length===6?30:number===24?24:26]
      const group=set.filter(xs=>xs.length===pitches.length)
      const options=group.length>=3?group:[...group,[...pitches].reverse()]
      choices=labels(options.map(named))
      answer=String(options.findIndex(xs=>named(xs)===named(pitches)))
      question=chord?(es?'¿Qué notas suenan juntas, de grave a agudo?':'Which notes sound together, lowest to highest?'):(es?'¿En qué orden suenan las notas?':'In which order do the notes sound?')
    }
    const result=choices.find(c=>c.id===answer)!.text
    const correction=cents!==undefined?result+' ('+(cents>0?'+':'')+cents+' cents)':named(pitches)
    return {id:id+'-quiz-q'+(i+1),class_item_id:id+'-quiz',order_index,question_type:'audio_choice',
      options:{optionMode:'text',choices,earPitch:pitches[0],earCue:cue},question,correct_answer:answer,
      explanation:(es?'Modelo de referencia. ':'Reference model. ')+correction+'.',
      question_es:null,explanation_es:null,options_es:null,audio_url:null,image_url:null,created_at:null,updated_at:null}
  })
}
