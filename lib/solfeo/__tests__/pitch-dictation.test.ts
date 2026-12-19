import {writtenAccidentals,retuneNote,semitone} from '../dictation-pitch'
import {lessonNote} from '../notes'
import {matchesDictation,readDictation,audioSteps} from '../pitch-dictation'
import {describe, expect, it} from 'vitest'
import {initQuizState, percentScore, quizReducer} from '@/lib/quiz/engine'
import {gradeQuestionScore, hasAnswer} from '@/lib/quiz/grading'
import {fullCorrectLabel, userAnswerLabel} from '@/lib/quiz/labels'
import {moduleOneQuiz} from '../module-one-assessment'
import {practicePairs, withPitchDictation} from '../pitch-dictation'

describe('Treble clef dictation', () => {
  const classId = 'local-solfeo-m01-c03'
  const base = moduleOneQuiz(3)
  const questions = withPitchDictation(base,classId,true)
  const question = questions.at(-1)!
  const correct = {pitches:['G4','B4'], listens:1}

  it('preserves the original questions and adds one new pair at the end', () => {
    expect(questions.length).toBe(base.length+1)
    expect(questions.slice(0,-1)).toEqual(base)
    expect(withPitchDictation(questions,classId,true)).toEqual(questions)
    expect(question.order_index).toBeGreaterThan(base.at(-1)!.order_index)
    expect(question.question_type).toBe('audio')
    expect(practicePairs).toHaveLength(3)
    expect(practicePairs).not.toContainEqual(correct.pitches)
  })

  it('requires a listen and two valid ordered pitches without awarding partial credit', () => {
    for (const invalid of [undefined, 'D4 F4', {...correct,listens:0}, {...correct,listens:4},
      {pitches:['D4'],listens:1}, {pitches:['D4','F5'],listens:1}]) {
      expect(hasAnswer(question,invalid)).toBe(false)
      expect(gradeQuestionScore(question,invalid)).toBe(0)
    }
    const reversed = {pitches:['B4','G4'], listens:2}
    expect(hasAnswer(question,reversed)).toBe(true)
    expect(gradeQuestionScore(question,reversed)).toBe(0)
    expect(userAnswerLabel(question,reversed)).toBe('Si4 negra · Sol4 negra')
    expect(fullCorrectLabel(question)).toBe('Sol4 negra · Si4 negra')
    expect(fullCorrectLabel(withPitchDictation(base,classId,false).at(-1)!)).toBe('G4 Quarter note · B4 Quarter note')
    expect(gradeQuestionScore(question,{...correct,listens:3})).toBe(1)
  })

  it('uses the same weight and reset as the other quiz items', () => {
    const reduce = quizReducer(questions)
    const id = question.id
    const state = reduce(initQuizState(questions),{type:'set',id,value:correct})
    const graded = reduce(state,{type:'check',id})
    expect(percentScore(questions,graded.graded)).toBe(Math.round(100/questions.length))
    expect(reduce(graded,{type:'reset'}).answers[id]).toBeUndefined()
  })
})

it('distinguishes sustained notes from reattacks and accepts an equivalent tied spelling',()=>{
  const [q]=withPitchDictation([],'rhythm',true,{plan:{bars:2,beats:2,bpm:72,rhythm:true,key:'C'},notes:['C4/2','|','C4/2~']})
  const written={pitches:['C4/4','C4/4~','|','C4/2~'],listens:1}
  expect(gradeQuestionScore(q,written)).toBe(1)
  expect(gradeQuestionScore(q,{...written,pitches:['C4/2','|','C4/2']})).toBe(0)
  expect(hasAnswer(q,{...written,pitches:['D4/2','|','C4/2~']})).toBe(false)
  expect(hasAnswer(q,{...written,pitches:['R/2','|','R/2~']})).toBe(false)
})

it('moves exactly one semitone across registers, including chromatic spellings',()=>{
  for(const key of ['C','G','D'] as const){
    for(const direction of [1,-1] as const){
      let pitch=direction===1?'Ab3':'C#6'
      for(let step=0;step<29;step++){
        const next=semitone(pitch,direction,key)!
        expect(lessonNote(next).midi).toBe(lessonNote(pitch).midi+direction)
        pitch=next
      }
    }
  }
  expect(semitone('G4',-1,'G')).toBe('F#4')
  expect(semitone('D5',-1,'D')).toBe('C#5')
  expect(semitone('C4',-1,'C')).toBe('B3')
  expect(semitone('B4',1,'C')).toBe('C5')
})

it('cancels accidentals within one octave and measure, preserving explicit naturals',()=>{
  expect(writtenAccidentals(['F#4/8','F4/8','F#5/8','F#4/8','Fn4/8','Fn4/8'],'G'))
    .toEqual([undefined,'n',undefined,'#','n','n'])
  expect(writtenAccidentals(['Bb4/8','B4/8','C#4/8','C4/8'],'C')).toEqual(['b','n','#','n'])
  const answer={pitches:['Gn4/4','B4/4'],listens:1}
  expect(readDictation(answer)).toEqual(answer)
  expect(matchesDictation(answer.pitches,['G4/4','B4/4'])).toBe(true)
  expect(audioSteps(['Bb4/4'])[0].frequency).toBeCloseTo(466.16,1)
  expect(retuneNote([['C4/2.','A4/4'],['A4/8~','A4/8~','A4/4']],1,0,'Ab4'))
    .toEqual(['C4/2.','Ab4/4','|','Ab4/8~','Ab4/8~','A4/4'])
})
