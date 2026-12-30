import manifest from '@/lib/release/manifest.json'
import {describe,expect,it} from 'vitest'
import {cueSteps,earLessons,earQuestions,earSection,earSteps,shuffled,quizCue,pitchClass} from '../ear-training'
import {earRoutines} from '../ear-routines'
import {earTimbres} from '../ear-timbres'
import {gradeQuestionScore} from '@/lib/quiz/grading'
import {auditionCue} from '../vocal-audition'
import {demonstrationScore} from '../aurielle'
import {hasVocalLesson} from '../vocal-playback'
import {lessonNote} from '../notes'

describe('ear training',()=>{
  it('keeps the bilingual lesson, routine and assessment sequences aligned',()=>{
    expect(earSection().classes).toHaveLength(32)
    expect(earRoutines).toHaveLength(31)
    for(const lesson of earLessons){
      expect(lesson.pages).toHaveLength(2)
      expect(lesson.models.every(m=>m.length>0)).toBe(true)
      const activities=earRoutines[lesson.number-1]??[]
      expect(activities).toHaveLength(lesson.number===32?0:5)
      for(const a of activities){
        expect([...a.title,...a.detail].every(Boolean)).toBe(true)
        expect(a.cues.length).toBeGreaterThan(0)
        for(const cue of a.cues){
          expect(cueSteps(cue).filter(s=>s.index>=0)).toHaveLength(cue.chord?1:cue.pitches.length)
          if(a.write)expect(cue.pitches.every(p=>[60,61,62,63,64,65,66,67,68,69,70,71,72].includes(lessonNote(p).midi))).toBe(true)
          if(a.mic)expect(cue.pitches).toHaveLength(1)
          if(cue.timbre&&!['liam','aurielle','random'].includes(cue.timbre))
            expect(earTimbres.some(t=>t.id===cue.timbre)).toBe(true)
        }
      }
    }
  })
  it('does not reuse the same listening question across guided quizzes in either language',()=>{
    for(const es of [true,false]){
      const rows=earSection().classes.slice(0,31).flatMap(({id},i)=>earQuestions(id,i+1,es))
      const keys=rows.map(q=>JSON.stringify([q.question,quizCue(q),q.correct_answer]))
      expect(new Set(keys).size).toBe(rows.length)
    }
  })
  it('grades a unique correct choice in each quiz and in the final exam',()=>{
    for(const es of [true,false])earSection().classes.forEach(({id},i)=>{
      expect(hasVocalLesson(id)).toBe(true)
      const questions=earQuestions(id,i+1,es)
      const reduced:Record<number,number>={4:5,5:4,6:3,7:5,8:7,9:7,15:4,19:17,31:20}
      if(reduced[i+1])expect(questions).toHaveLength(reduced[i+1])
      else expect(questions.length).toBeGreaterThanOrEqual(8)
      expect(new Set(questions.map(q=>JSON.stringify(quizCue(q)))).size).toBe(questions.length)
      expect(questions.map(q=>q.order_index)).toEqual(questions.map((_,j)=>j))
      if(i===2)expect(new Set(questions.map(q=>pitchClass(quizCue(q).pitches[0]))).size).toBe(12)
      if(i===31)expect(questions).toHaveLength(36)
      expect(shuffled(questions).map(q=>q.id).sort()).toEqual(questions.map(q=>q.id).sort())
      questions.forEach(q=>{
        const {choices}=q.options as {choices:{id:string;text:string}[]}
        expect(new Set(choices.map(c=>c.text)).size).toBe(choices.length)
        expect(choices.length).toBeLessThanOrEqual(12)
        expect(choices.filter(c=>c.id===q.correct_answer)).toHaveLength(1)
        for(const c of choices)expect(gradeQuestionScore(q,c.id)).toBe(Number(c.id===q.correct_answer))
        if(i>=26&&i<=28)expect(cueSteps(quizCue(q))[0].frequencies).toHaveLength(i-24)
      })
    })
  })
  it('has both neutral vocal sources for all written pitches and fills one 2/4 bar per tone',()=>{
    const pitches=new Set([...earLessons.flatMap(l=>l.models.flat()),
      ...earRoutines.flat().flatMap(a=>a.cues.flatMap(c=>c.pitches)),
      ...earSection().classes.flatMap(({id},i)=>earQuestions(id,i+1,true).flatMap(q=>quizCue(q).pitches))])
    for(const pitch of pitches){
      const score=demonstrationScore(earSteps([pitch]),75)
      expect(score.duration).toBeCloseTo(1.6)
      for(const singer of ['aurielle','liam'] as const){
        const cue=auditionCue(score.events[0],true,undefined,singer)
        expect(cue.rate).toBeGreaterThan(0)
        expect(Object.hasOwn(manifest.files,'public'+cue.url.split('?')[0]),cue.url).toBe(true)
      }
    }
  })
})
