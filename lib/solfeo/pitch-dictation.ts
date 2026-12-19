import type {DemoStep} from './aurielle'
import type {QuizQuestion} from '@/types/modules'
import {isDictationPitch,soundingName} from './dictation-pitch'
import {lessonNote} from './notes'
import {dictationPitches,capacity,meterName,pulseSize,firstPlan, makeDictation, scales, type Dictation, type DictationPlan} from './dictation-course'

export {dictationPitches, practicePairs} from './dictation-course'
export const dictationLimit = 3
// A pitch alone is one beat in the introductory exercises. Later, "F#4/8"
// denotes an eighth note, "R/4" a quarter rest and "|" a measure boundary.
export type DictationAnswer = { pitches: string[]; listens: number }
export const values = [1,2,4,8,16]
const spanish: Record<string,string> = {C:'Do', D:'Re', E:'Mi', F:'Fa', G:'Sol', A:'La', B:'Si'}

export function pitchLabel(pitch: string, es: boolean) {
  const name = es ? spanish[pitch[0]]+pitch.slice(1) : pitch
  return name.replace('#','♯').replace('b','♭').replace('n','♮')
}

export function keyLabel(key: DictationPlan['key'], es: boolean) {
  return es ? spanish[key]+' mayor' : key+' major'
}

export function valueLabel(value:number, rest:boolean, es:boolean) {
  const i=values.indexOf(value)
  if (es) return (rest?'Silencio de ':'')+['redonda','blanca','negra','corchea','semicorchea'][i]
  return ['Whole','Half','Quarter','Eighth','Sixteenth'][i]+(rest?' rest':' note')
}

export function dictationLabel(pitches: readonly string[], es: boolean) {
  return measures(pitches).map(bar=>bar.map(token=>{
    const [name,value]=token.split('/')
    if (!value) return pitchLabel(name,es)
    return (name==='R'?'':pitchLabel(name,es)+' ')+valueLabel(parseInt(value),name==='R',es)
      +(value.includes('.')?(es?' con puntillo':' (dotted)'):'')+(value.endsWith('~')?(es?' ligada':' (tied)'):'')
  }).join(' · ')).join(' | ')
}

export function measures(tokens: readonly string[]) {
  const bars:string[][]=[[]]
  for(const token of tokens) {
    if(token==='|') bars.push([])
    else bars[bars.length-1].push(token)
  }
  return bars
}

export function noteBeats(token:string) {
  return (token.includes('.')?6:4)/parseInt(token.split('/')[1]??'4')
}
export function beatsUsed(bar: readonly string[]) {
  return bar.reduce((sum,token)=>sum+noteBeats(token),0)
}

export function audioSteps(tokens:readonly string[],plan:DictationPlan=firstPlan) {
  const steps:DemoStep[]=[]
  tokens.filter(token=>token!=='|').forEach((token,index)=>{
    const pitch=soundingName(token.split('/')[0]), beats=noteBeats(token)/pulseSize(plan)
    const previous=steps.at(-1)
    if (token.endsWith('~') && previous?.pitch===pitch) {
      // One attack over the tie, with a visual change on each written figure.
      previous.tiedHeads??=[]
      previous.tiedHeads.push({index,offset:previous.beats})
      previous.beats+=beats
    }
    else steps.push(pitch==='R' ? {index,beats} : {index,beats,pitch,frequency:lessonNote(pitch).frequency})
  })
  return steps
}

// A tie belongs to the continuing note. A barline is not a gap, but an
// incomplete measure or a rest cannot be tied through.
export function precedingPitch(bars:string[][],bar:number,slot:number,plan:DictationPlan) {
  const before=bars[bar-1]
  const previous=slot>0?bars[bar][slot-1]:before && beatsUsed(before)===capacity(plan)?before.at(-1):undefined
  return previous?.startsWith('R/')?undefined:previous?.split('/')[0]
}

export function repairTies(bars:string[][],plan:DictationPlan) {
  return bars.map((bar,i)=>bar.map((token,j)=>
    token.endsWith('~') && soundingName(token.split('/')[0])!==soundingName(precedingPitch(bars,i,j,plan)??'')?token.slice(0,-1):token))
}

function validTies(bars:string[][],plan:DictationPlan) {
  return bars.every((bar,i)=>bar.every((token,j)=>!token.endsWith('~') ||
    soundingName(token.split('/')[0])===soundingName(precedingPitch(bars,i,j,plan)??'')))
}

// A sustained note may have more than one correct spelling. Compare attack
// points and lengths exactly in sixteenth units instead of floating 6/8 pulses.
export function matchesDictation(written:readonly string[],model:readonly string[]) {
  function attacks(tokens:readonly string[]){
    const events:{pitch:string;units:number}[]=[]
    for(const token of tokens){
      if(token==='|')continue
      const pitch=soundingName(token.split('/')[0]),units=noteBeats(token)*4
      const last=events.at(-1)
      if(last && token.endsWith('~') && last.pitch===pitch)last.units+=units
      else events.push({pitch,units})
    }
    return events
  }
  const a=attacks(written), b=attacks(model)
  return a.length===b.length && a.every((event,i)=>event.pitch===b[i].pitch && event.units===b[i].units)
}

export function questionPlan(question:QuizQuestion): DictationPlan {
  return (question.options as {plan?:DictationPlan}|null)?.plan ?? firstPlan
}

export function readDictation(value: unknown, plan:DictationPlan=firstPlan): DictationAnswer {
  const answer = value as Partial<DictationAnswer> | undefined
  const empty = {pitches: [], listens: 0}
  if (!answer || typeof answer.listens !== 'number' || answer.listens < 0 || !Number.isInteger(answer.listens) ||
      !Array.isArray(answer.pitches) || answer.pitches.length>plan.bars*(capacity(plan)*4+1)-1) return empty
  // Previously saved introductory answers stored bare pitches (one quarter each).
  const scale=plan.introductory||!plan.rhythm?dictationPitches:scales[plan.key]
  const pitches:string[]=[]
  for (const raw of answer.pitches) {
    if(typeof raw!=='string') return empty
    if(raw==='|'){pitches.push(raw);continue}
    const token=(plan.introductory||!plan.rhythm)&&scale.includes(raw)?raw+'/4':raw
    const [pitch]=token.split('/')
    if (!/^[^/]+\/(?:(?:1|2|4|8)\.?|16)~?$/.test(token) || (pitch!=='R' && !isDictationPitch(pitch))) return empty
    pitches.push(token)
  }
  const bars=measures(pitches)
  if (bars.length>plan.bars || bars.some(bar=>beatsUsed(bar)>capacity(plan)) || !validTies(bars,plan)) return empty
  return {pitches, listens:answer.listens}
}

export function filledDictation(pitches: readonly string[],plan: DictationPlan) {
  const bars=measures(pitches)
  return bars.length===plan.bars && bars.every(bar=>beatsUsed(bar)===capacity(plan)) && validTies(bars,plan)
}

export function completeDictation(value: unknown, plan:DictationPlan=firstPlan) {
  const {pitches, listens} = readDictation(value,plan)
  return listens > 0 && listens <= dictationLimit && filledDictation(pitches,plan)
}

export function withPitchDictation(questions: QuizQuestion[], classId: string, es: boolean, dictation:Dictation=makeDictation(1,3,3)): QuizQuestion[] {
  const id = classId + '-quiz-dictation'
  const existing = questions.filter(q => q.id !== id)
  const {plan,notes} = dictation
  const {bars,beats,key,rhythm}=plan
  const question_es = rhythm
    ? `Dictado musical en ${keyLabel(key,true)}. Escucha ${bars===1?'el compás 1':'los compases 1 a '+bars} en ${meterName(plan)}, con ${beats===2?'dos':beats===3?'tres':'cuatro'} pulsos por compás. Escribe las notas con su duración y los silencios que escuches.`
    : 'Dictado musical. Escucha el primer compás de 2/4, con dos pulsos. Coloca las dos notas en orden, una por pulso.'
  const question_en = rhythm
    ? `Music dictation in ${keyLabel(key,false)}. Listen to ${bars===1?'measure 1':'measures 1 to '+bars} in ${meterName(plan)} with ${beats} beats per measure. Write the pitches, note values and rests you hear.`
    : 'Music dictation. Listen to the first measure of 2/4, with two beats. Place the two notes in order, one per beat.'
  const explanation_es = rhythm?'Compara cada compás con el modelo. Revisa primero el pulso y los silencios y después las alturas.':'Comprueba si la segunda nota sube, baja o repite la primera.'
  return [...existing, {
    id, class_item_id: classId + '-quiz',
    order_index: existing.reduce((max, q) => Math.max(max,q.order_index), -1) + 1,
    question_type: 'audio', options: {presentation:'pitch-dictation',plan}, options_es: null,
    question_es, question: es ? question_es : question_en,
    explanation_es, explanation: es ? explanation_es : rhythm?'Check the beats and rests in each measure, then compare the pitches.':'Check whether the second note moves up, down or repeats the first.',
    correct_answer: notes.join(' '), audio_url: null, image_url: null, created_at: null, updated_at: null
  }]
}

export function withExamDictation(questions: QuizQuestion[], classId:string, es:boolean, module:number) {
  return withPitchDictation(questions,classId,es,makeDictation(module,12,3,true))
}
