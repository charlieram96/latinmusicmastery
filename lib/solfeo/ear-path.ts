import {chords,chromatic,earPool,earName,relativeMinor,phrases,shuffled,type EarCue} from './ear-training'
import {earRoutines} from './ear-routines'
import {keyRoutineGroups} from './key-signature-routines'
import {lessonNote} from './notes'
import {pickEarTimbre} from './ear-timbres'

type Pair=[string,string]
const stage=(start:number,end:number,title:Pair,goal:Pair)=>({start,end,title,goal})
export const stages=[
  stage(1,3,['Escucha y percepción','Listening and perception'],['Distingue altura, ruido y pulso. Establece tu punto de partida.','Explore pitch, noise and pulse. Establish your baseline.']),
  stage(4,9,['Memoria de las notas','Pitch memory'],['Canta de memoria y reconoce las siete notas naturales.','Sing from memory and name the seven natural notes.']),
  stage(10,16,['Los doce sonidos','All twelve pitches'],['Distingue semitonos, escalas y notas aisladas.','Distinguish semitones, scales and isolated pitches.']),
  stage(17,20,['Registro y timbre','Register and timbre'],['Encuentra la misma nota en voces, instrumentos y sonidos del entorno.','Find the same note across voices, instruments and everyday sounds.']),
  stage(21,23,['Afinación y oído interior','Intonation and inner hearing'],['Imagina el sonido antes de cantarlo y afina con el micrófono.','Imagine the sound before singing and refine your pitch with the microphone.']),
  stage(24,26,['Ritmo, melodía y dictado','Rhythm, melody and dictation'],['Responde con palmas, canta una frase y escríbela.','Clap back a rhythm, sing a phrase and write it down.']),
  stage(27,29,['Armonía y voces','Harmony and parts'],['Separa dos, tres y cuatro voces. Reconoce el bajo y las inversiones.','Separate two, three and four voices. Identify bass notes and inversions.']),
  stage(30,32,['Lectura y aplicación','Reading and application'],['Combina lectura, memoria y reconocimiento en el examen.','Combine reading, recall and identification in the exam.']),
]
function task(group:number,title:Pair,detail:Pair){return {group,title,detail}}
export const families:Pair[]=[['Percepción','Perception'],['Pulso y ritmo','Pulse and rhythm'],['Altura y voz','Pitch and voice'],['Intervalos y escalas','Intervals and scales'],['Melodía','Melody'],['Armonía','Harmony']]
export const skills={
  field:task(0,['Exploración sonora','Sound explorer'],['Escucha la naturaleza. Busca una altura que puedas imitar o descubre un sonido sin nota fija.','Listen to nature. Find a pitch you can imitate or discover a sound with no steady pitch.']),
  motion:task(0,['Dirección del sonido','Pitch direction'],['Dibuja el movimiento con la mano. Canta el segundo sonido y compara.','Trace the motion with your hand. Sing the second pitch and compare.']),
  pulse:task(1,['Pulso invisible','Hidden pulse'],['Marca los cuatro tiempos. Sigue durante el silencio y compara cuando vuelva el clic.','Tap all four beats. Keep going in silence and compare when the click returns.']),
  rhythm:task(1,['Eco rítmico','Clap back'],['Escucha cada compás y responde con palmas o toca el botón durante tu turno.','Listen to each measure and respond by clapping or tapping the pad on your turn.']),
  name:task(2,['Reconocer sin referencia','Name a pitch unaided'],['Escucha, nombra la nota y búscala en el piano silencioso. Compara al final.','Listen, name the note and find it on the silent keyboard. Compare at the end.']),
  recall:task(2,['Cantar de memoria','Sing from memory'],['Imagina la nota escrita y cántala antes de escuchar el modelo. Usa el micrófono si quieres.','Imagine the written note and sing it before hearing the model. The microphone is optional.']),
  tuning:task(2,['Afinación fina','Fine tuning'],['Sostén mentalmente la primera nota. Escucha si la segunda sube, baja o se mantiene.','Hold the first pitch in your mind. Listen for the second to rise, fall or stay the same.']),
  interval:task(3,['Distancia entre notas','Interval identification'],['Canta los extremos y nombra el intervalo. Compara su tamaño con la distancia en semitonos.','Sing both notes and name the interval. Compare its size with the semitone count.']),
  target:task(3,['Entonar un intervalo','Sing an interval'],['Escucha solo la base. Canta la nota indicada por el intervalo y descubre el modelo.','Listen to the starting note only. Sing the requested interval and reveal the model.']),
  signature:task(3,['Dos tonalidades, una armadura','One key signature, two keys'],['Nombra la tonalidad mayor y su relativa menor. Descubre la pareja y escucha ambas escalas.','Name the major key and its relative minor. Reveal the pair and listen to both scales.']),
  scale:task(3,['Reconocer escalas','Scale recognition'],['Distingue la escala mayor, la menor natural y la cromática. Sigue los pasos con la voz.','Distinguish major, natural minor and chromatic scales. Sing along with each step.']),
  echo:task(4,['Eco melódico','Sing back'],['Escucha la frase completa. Repítela de memoria con el mismo pulso y compara con el modelo.','Hear the whole phrase. Sing it back from memory at the same pulse and compare.']),
  read:task(4,['Canto a primera vista','Sight-singing'],['Lee y canta antes de escuchar. Sostén cada blanca dos pulsos. Comprueba la frase completa.','Read and sing before listening. Hold each half note for two beats. Check the entire phrase.']),
  write:task(4,['Dictado melódico','Melodic dictation'],['Tras un compás de Do4, escucha y escribe en silencio. Compara tu versión con el modelo.','After one bar of C4, listen and enter the notes silently. Compare your version with the model.']),
  voices:task(5,['Voces simultáneas','Simultaneous voices'],['Canta primero el bajo y luego la voz superior. Al descubrir el acorde, toca por separado sus notas.','Sing the bass first, then the upper voice. Reveal the chord and play its notes separately.']),
  quality:task(5,['Mayor o menor','Major or minor'],['Escucha la tríada y canta la voz central. Comprueba qué tercera hay desde la fundamental.','Hear the triad and sing the middle voice. Check the third above the root.']),
  inversion:task(5,['Inversiones de séptima','Seventh chord inversions'],['Escucha las distintas posiciones de Sol7. Canta el bajo antes de ver la inversión.','The G dominant seventh changes position. Sing the bass before revealing the inversion.']),
}
export type Skill=keyof typeof skills
export const skillIds=Object.keys(skills) as Skill[]
// Two focused studies and one interactive workshop per lesson. Indices refer to
// the source bank only. Unselected studies never create extra tabs or progress.
export const path:[number,number,Skill][]=[
  [0,4,'field'],[0,3,'motion'],[1,3,'name'],[0,3,'recall'],
  [0,2,'name'],[1,4,'interval'],[0,3,'pulse'],[1,4,'rhythm'],[3,2,'scale'],
  [0,3,'name'],[1,3,'interval'],[2,4,'name'],[0,3,'target'],[2,4,'name'],
  [0,1,'scale'],[1,4,'signature'],[0,3,'target'],[1,4,'name'],[0,2,'field'],[0,1,'recall'],
  [0,4,'tuning'],[0,2,'target'],[1,4,'recall'],[0,4,'echo'],[1,3,'echo'],[0,3,'write'],
  [0,1,'voices'],[2,3,'quality'],[1,2,'inversion'],[0,2,'read'],[1,4,'voices'],
]
export const blindFieldGame=(lesson:number)=>lesson===19
export type Options={level:number;count:number;bpm:number;timbre:string;direction:'up'|'down'|'together'|'mix';octave:number;notes:string[]}
export const defaults:Options={level:0,count:4,bpm:100,timbre:'grand',direction:'up',octave:4,notes:[]}
export function guidedOptions(n:number):Options{
  const level=n<9?0:n<15?1:2
  // Use the new accidentals in lesson 14 and the two vocal models' pitches
  // in lesson 20. The full chromatic sets belong to the diagnostic and recall.
  const notes=n===4?['C']:n===14?chromatic.filter(p=>p.includes('#')):
    n===20?['C','D','D#','F','F#','G','A','A#']:earPool(n)
  return {...defaults,level,notes,octave:n===18||n===4?0:4,
    direction:n>=15?'mix':'up',timbre:n===19||n===31?'random':'grand'}
}
export const noteSet=(level:number)=>earPool([6,9,15][level])
export type Challenge=EarCue&{answer?:Pair;hint?:Pair;signature?:number;relative?:string[]}
const intervals:Pair[]=[
  ['Unísono','Unison'],['Segunda menor','Minor second'],['Segunda mayor','Major second'],['Tercera menor','Minor third'],['Tercera mayor','Major third'],['Cuarta justa','Perfect fourth'],['Quinta disminuida','Diminished fifth'],['Quinta justa','Perfect fifth'],['Sexta menor','Minor sixth'],['Sexta mayor','Major sixth'],['Séptima menor','Minor seventh'],['Séptima mayor','Major seventh'],['Octava justa','Perfect octave'],
]
function intervalModels(options:Options,n?:number):Challenge[]{
  if(n===17)return earRoutines[16].slice(0,2).flatMap(r=>r.cues).map(c=>({
    pitches:c.pitches,hint:intervals[12],answer:['Octava justa · 12 ST','Perfect octave · 12 ST'] as Pair,
  }))
  const spans=n===6?[4,7,12]:[[4,5,7,12],[2,3,4,5,7,9,12],intervals.map((_,i)=>i)][options.level]
  return spans.flatMap(i=>{
    const upper=['C4','Db4','D4','Eb4','E4','F4','Gb4','G4','Ab4','A4','Bb4','B4','C5'][i]
    const dirs=options.direction==='mix'?['up','down','together']:[options.direction]
    return dirs.map(d=>({pitches:d==='down'?[upper,'C4']:['C4',upper],chord:d==='together'&&i!==0,
      hint:intervals[i],answer:[intervals[i][0]+' · '+i+' ST',intervals[i][1]+' · '+i+' ST'] as Pair}))
  })
}
function scaleModels(level:number,n?:number):Challenge[]{
  const rows:Challenge[]=[]
  const keys=[...keyRoutineGroups['sharps-a'],...keyRoutineGroups['flats-a'].slice(1)]
  for(const key of keys.slice(0,n===9?1:[2,4,7][level])){
    rows.push({pitches:key.notes,answer:key.title})
    const relative=relativeMinor(key.notes)
    rows.push({pitches:relative,answer:[earName(relative[0].slice(0,-1),true)+' menor natural',earName(relative[0].slice(0,-1),false)+' natural minor']})
  }
  if(level>0&&n!==9)for(const r of earRoutines[14].slice(0,2))for(const c of r.cues)if(c.pitches.length===13)rows.push({...c,answer:['Cromática','Chromatic']})
  return rows
}
export function buildRoundPool(id:Skill,options:Options,n?:number):Challenge[]{
  const {notes,level,octave}=options
  switch(id){
    case 'field':case 'pulse':case 'rhythm':return []
    case 'name':case 'recall':return (notes.length?notes:noteSet(level)).flatMap(p=>(octave?[octave]:[3,4,5]).map(o=>({pitches:[p+o]})))
    case 'motion':return earRoutines[1][1].cues.map(c=>{
      const d=Math.sign(lessonNote(c.pitches[1]).midi-lessonNote(c.pitches[0]).midi)
      return {...c,answer:([['Desciende','Descending'],['Igual','Same pitch'],['Asciende','Ascending']] as Pair[])[d+1]}
    })
    case 'tuning':return earRoutines[20].slice(0,4).flatMap(r=>r.cues).filter(c=>c.cents!==undefined&&(!c.cents||Math.abs(c.cents)>=[25,15,0][level]))
    case 'interval':return intervalModels(options,n)
    case 'target':return intervalModels({...options,direction:options.direction==='together'?'up':options.direction},n).filter(c=>!c.chord)
    case 'signature':{
      const pairs=scaleModels(level,n).filter(c=>c.pitches.length===8)
      return pairs.flatMap((c,i)=>i%2?[]:[{...c,relative:pairs[i+1].pitches,signature:c.pitches.slice(0,7).reduce((s,p)=>s+Number(p.includes('#'))-Number(p.includes('b')),0),
        answer:[c.answer![0]+' · '+pairs[i+1].answer![0],c.answer![1]+' · '+pairs[i+1].answer![1]] as Pair}])
    }
    case 'scale':return scaleModels(level,n)
    case 'echo':case 'read':case 'write':
      // In the delayed recall lesson, hold the opening pitch in memory
      // during a complete silent bar before singing back the whole motif.
      if(n===25&&id==='echo')return ['D4 A4 D4','G4 C4 F4','B4 F#4 B4','E4 G4 F#4']
        .map(model=>({pitches:model.split(' '),gap:2}))
      if(n===26&&id==='write')return earRoutines[25][4].cues
      return [...phrases[24],...phrases[26],...phrases[30]]
      .filter(ps=>ps.length<=[3,4,6][level]&&(id!=='write'||ps.every(p=>{const m=lessonNote(p).midi;return m>=60&&m<=72})))
      .map(pitches=>({pitches}))
    case 'voices':return chords[n===27?27:27+level].map(pitches=>({pitches,chord:true}))
    case 'quality':return chords[28].map(pitches=>({pitches,chord:true,answer:lessonNote(pitches[1]).midi-lessonNote(pitches[0]).midi===4?['Mayor','Major']:['Menor','Minor']}))
    case 'inversion':return chords[29].slice(0,4).map((pitches,i)=>({pitches,chord:true,answer:([['Estado fundamental','Root position'],['Primera inversión','First inversion'],['Segunda inversión','Second inversion'],['Tercera inversión','Third inversion']] as Pair[])[i]}))
  }
}
export function drawRounds(id:Skill,options:Options,n?:number){
  const models=buildRoundPool(id,options,n)
  const pool=[...new Map(models.map(model=>[JSON.stringify(model),model])).values()]
  // A course task ends when its distinct models run out. Free workshops
  // still honor the number of rounds explicitly requested by the student.
  const count=n?Math.min(options.count,pool.length):options.count
  let order=shuffled(pool)
  let previous:Challenge|undefined
  const rounds:Challenge[]=[]
  while(pool.length&&rounds.length<count){
    if(!order.length){
      order=shuffled(pool)
      if(order.length>1&&order[0]===previous)order.push(order.shift()!)
    }
    const model=order.shift()!
    previous=model
    const timbre=options.timbre==='random'?pickEarTimbre([...model.pitches,...(model.relative??[])].map(p=>lessonNote(p).midi),rounds.at(-1)?.timbre):options.timbre
    rounds.push({...model,timbre})
  }
  return rounds
}
