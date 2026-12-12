import fs from 'node:fs'
import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {performanceKey,sungEvents} from '../../../lib/solfeo/aurielle'
import {bookAudioSections} from '../../../lib/solfeo/book-audio-timeline'
import {readingTempo,withReadingTempo} from '../../../lib/solfeo/reading-tempo'
import {lessonNote} from '../../../lib/solfeo/notes'
import {repeatRouteAudio, type RepeatRoute} from '../../../lib/solfeo/repeat-routes'

const root='local-artifacts/solfeo-course'
const out=root+'/Aurielle'
fs.mkdirSync(out,{recursive:true})
const read=(path:string)=>JSON.parse(fs.readFileSync(path,'utf8'))
const outline=read('local-artifacts/solfeo-infantil-course/structure.json')
const active=new Set(read(root+'/structure.json').sections.map((s:{id:string})=>s.id))
const names: Record<string,string>={C:'do',D:'re',E:'mi',F:'fa',G:'sol',A:'la',B:'si'}
type Location={module:number;lesson:number;activity:string;page:number;title:string;id:string;number?:number;src?:string}
const entries:unknown[]=[]
const counts=new Map<string,number>()
const pending:string[]=[]
function add(loc:Location, score:BookAudio, neutral=false){
  const notes=sungEvents(score)
  if (!notes.length) return
  const key=performanceKey(score,neutral)
  const group=[loc.module,loc.lesson,loc.activity,loc.number,loc.page].join('/')
  const example=1+(counts.get(group)??0)
  counts.set(group,example)
  try{
    const events=notes.map(e=>{
      const note=lessonNote(e.pitch)
      if(Math.abs(note.frequency-e.frequency)>.6)throw Error('Pitch mismatch '+e.pitch+' '+e.frequency)
      return {midi:note.midi,lyric:neutral?'la':names[note.name[0]],start:e.start,duration:e.duration,gain:e.gain}
    })
    entries.push({...loc,example,key,bpm:score.bpm,duration:score.duration,events})
  }catch(e){pending.push(loc.id+' '+key+' '+String(e))}
}
import {jumpScore} from '../../../lib/solfeo/jump-score'
import {clefPerformance} from '../../../lib/solfeo/clef-performance'
import {INTERVAL_PRACTICE} from '../../../lib/solfeo/interval-practice'
import {INTERVAL_FAMILIES} from '../../../lib/solfeo/interval-examples'
import {keyRoutineGroups,majorScaleDirections} from '../../../lib/solfeo/key-signature-routines'
import {CLEF_NOTE_JOURNEYS} from '../../../lib/solfeo/clef-note-journeys'
import {demonstrationScore} from '../../../lib/solfeo/aurielle'
import sing from '../../../lib/solfeo/reading-sing-data.json'

function tune(loc:Location,pitches:readonly string[],beats:number|number[],bpm:number){
  add(loc,demonstrationScore(pitches.map((pitch,index)=>({pitch,index,beats:typeof beats==='number'?beats:beats[index],frequency:pitch==='-'?undefined:lessonNote(pitch).frequency})),bpm))
}
function examples(loc:Location,type:string,kind:string){
  if(type==='jump-example')add(loc,jumpScore(kind).audio)
  if(type==='applied-clefs'&&kind!=='middle-c-positions'){
    const ref=kind.startsWith('reference')
    const k=ref?'C3':kind
    const model=clefPerformance(k,-1,ref)
    add(loc,demonstrationScore(model.events,96))
    if(model.clefs.length>1)model.clefs.forEach((_,i)=>add({...loc,title:loc.title+' voz '+(i+1)},demonstrationScore(clefPerformance(k,i).events,96)))
  }
  if(type==='interval-family'||type==='interval-practice'){
    const practice=type==='interval-practice'
    const models=practice?INTERVAL_PRACTICE[Number(kind)].items:INTERVAL_FAMILIES[kind==='first-only'?'firsts':kind]
    for(const x of models){
      if(kind==='first-only'&&x.id!=='A1')continue
      const pitches=[x.lower??'C4',x.upper],bpm=practice?80:100
      tune({...loc,title:x.es+' ascendente'},pitches,4,bpm)
      tune({...loc,title:x.es+' descendente'},[...pitches].reverse(),4,bpm)
      add({...loc,title:x.es+' armónico'},demonstrationScore([{index:2,pitches,frequencies:pitches.map(p=>lessonNote(p).frequency),beats:4}],bpm))
    }
  }
  if(type==='key-routines')for(const r of keyRoutineGroups[kind]){
    const scale=r.notes.length===8
    tune({...loc,title:r.title[0]},scale?majorScaleDirections(r.notes).flatMap(d=>d.pitches):r.notes,scale?1:r.notes.length===3?[2,2,4]:2,80)
  }
  if(type==='meter-equivalent')tune(loc,'C4 D4 E4 D4 E4 F4 G4 E4 F4 E4 D4 G4 C4'.split(' '),[...Array(12).fill(1),4],120)
  if(type==='metric-unit-example'){
    for(const beats of kind==='dots'?[[3,1],[2,1.5,.5]]:kind==='measure'?[[4]]:kind==='beat'?[Array(4).fill(1)]:[Array(8).fill(.5)])tune(loc,beats.map(()=>'G4'),beats,60)
  }
  if(type==='measure-shorthand')for(const pattern of kind==='rests'?['0--1----2','0------2']:['01223','012310103','013201323'])tune(loc,[...pattern].map(n=>['E4','F4','G4','A4'][Number(n)]??'-'),4,96)
  if(type==='octave-comparison')tune(loc,kind==='low'?['E3','F3','G3','E3']:['D6','E6','F6','D6'],4,75)
}
const activities=read(root+'/activities.json')

for (const [mi,m] of outline.sections.entries()){
  if(!active.has(m.id.replace('-kids',''))) continue
  for(const [li,c] of m.classes.entries()){
    const id=c.id.replace('-kids','')
    const base={module:mi+1,lesson:li+1,id,activity:'Clase',page:1,title:c.title_es}
    for(const [j,a] of (activities[id+'-exercise']??[]).entries()){
      const practice={...base,activity:'Ejercicio',number:j+1,title:a.title_es}
      if(a.template==='note-names')tune(practice,a.notes,1.35,60)
      if(a.template==='staff'){
        tune(practice,['E4','G4','B4','D5','F5'],1,100)
        tune(practice,['F4','A4','C5','E5'],1,100)
      }
    }
    if(mi===0){
      if(li===2)for(const row of CLEF_NOTE_JOURNEYS)tune({...base,page:4,title:row.es},row.notes.map(n=>n[0]),1.5,100)
      continue
    }
    if(mi===1&&li===4)sing.forEach((item,number)=>add({...base,activity:'Ejercicio',number:number+1},{bpm:90,duration:32*60/90,events:item.pitches.map((pitch,i)=>({pitch,frequency:lessonNote(pitch).frequency,start:i*4*60/90,duration:4*60/90,gain:.17,visualIndex:i}))}))
    const b=read(root+'/book-audit/'+id+'.json')
    for(const [activity,pages] of [['Clase',b.pages],['Ejercicio',b.practice]] as const){
      for(const [i,page] of pages.entries()){
        const loc={module:mi+1,lesson:li+1,id,activity,page:i+1+Number(activity==='Clase'&&mi!==9),number:activity==='Ejercicio'?i+1:undefined,title:page.title||c.title_es}
        for(const block of page.blocks){
          examples(loc,block.type,block.kind)
          if(block.type==='repeat-route')add(loc,repeatRouteAudio(block.kind as RepeatRoute))
          const v=b.vectors[block.vector]
          if(!v?.audio){
            if(v?.notes?.length)tune(loc,v.notes.map((n:{pitch:string})=>n.pitch==='rest'?'-':n.pitch),
              v.notes.map((n:{beats?:number;dur:number})=>n.beats??4/n.dur),readingTempo(v.notes))
            continue
          }
          const audio=withReadingTempo(v.audio,v.notes)
          const sections=bookAudioSections(audio,block.vector)
          for(const [j,section] of sections.entries()){
            const score=sections.length>1&&!v.repertoire&&!v.continuousScale?withReadingTempo(section,v.notes.filter((_:unknown,k:number)=>section.events.some(e=>e.visualIndex===k))):section
            add({...loc,title:v.examples?.[j]?.title||loc.title},score)
          }
        }
      }
    }
  }
}
for(const row of read(out+'/prompts.json')){
  const {notes,duration,...loc}=row
  add(loc,{duration,bpm:loc.bpm,events:notes.map(([start,duration,pitch,gain]:[number,number,string,number],visualIndex:number)=>
    ({start,duration,pitch,gain,visualIndex,frequency:lessonNote(pitch).frequency}))},true)
}
fs.writeFileSync(out+'/catalog.json',JSON.stringify(entries))
fs.writeFileSync(out+'/pending.txt',pending.join('\n'))
console.log(entries.length,'locations,',pending.length,'pending',pending.slice(0,5))
