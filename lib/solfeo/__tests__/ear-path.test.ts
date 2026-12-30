import {describe,expect,it} from 'vitest'
import {blindFieldGame,buildRoundPool,defaults,drawRounds,guidedOptions,path,skillIds,skills,stages} from '../ear-path'
import {earRoutines} from '../ear-routines'
import {earQuestions,quizCue} from '../ear-training'
import {lessonNote} from '../notes'
import {earTimbres} from '../ear-timbres'

const midi=(p:string)=>lessonNote(p).midi
describe('Listening studio',()=>{
  it('covers 31 classes and a final in sequence, exposing three distinct practices per class',()=>{
    expect(stages).toHaveLength(8)
    expect(stages.flatMap(s=>Array.from({length:s.end-s.start+1},(_,i)=>s.start+i))).toEqual(Array.from({length:32},(_,i)=>i+1))
    expect(path).toHaveLength(31)
    expect(new Set(path.map(row=>row[2]))).toEqual(new Set(skillIds))
    path.forEach(([a,b,id],i)=>{
      expect(a).not.toBe(b)
      for(const ix of [a,b])expect(earRoutines[i][ix].cues.length).toBeGreaterThan(0)
      expect([...skills[id].detail,...skills[id].title].every(Boolean)).toBe(true)
      if(['pulse','field','rhythm'].includes(id))return
      const rounds=drawRounds(id,guidedOptions(i+1),i+1)
      const smallerPools:Record<number,number>={4:3,5:2,6:3,9:2,26:3}
      expect(rounds).toHaveLength(smallerPools[i+1]??4)
      expect(new Set(rounds.map(r=>JSON.stringify(r))).size).toBe(rounds.length)
    })
  })
  it('uses distinct routines for the same task across all guided lessons',()=>{
    const unique=new Set<string>()
    path.forEach(([a,b,skill],i)=>{
      for(const n of [a,b]){
        const {title,detail,...task}=earRoutines[i][n]
        expect(new Set(task.cues.map(c=>JSON.stringify(c))).size,title[0]).toBe(task.cues.length)
        unique.add(JSON.stringify(task))
      }
      const models=skill==='field'?blindFieldGame(i+1):buildRoundPool(skill,guidedOptions(i+1),i+1)
      unique.add(JSON.stringify([skill,models]))
    })
    expect(unique.size).toBe(93)
  })
  it('provides playable prompts and valid register choices at every level',()=>{
    for(const id of skillIds)for(const level of [0,1,2]){
      if(['field','pulse','rhythm'].includes(id))continue
      const options={...defaults,level,timbre:'random',count:16,octave:0}
      const rounds=drawRounds(id,options)
      expect(rounds,id).toHaveLength(16)
      for(const c of rounds){
        const t=earTimbres.find(t=>t.id===c.timbre)!
        const tones=[...c.pitches,...(c.relative??[])].map(midi)
        expect(tones.every(m=>m>=t.min&&m<=t.max)).toBe(true)
        if(id==='write')expect(tones.every(m=>m>=60&&m<=72)).toBe(true)
      }
    }
  })
  it('pairs relative keys and preserves direction and distance',()=>{
    const signatures=buildRoundPool('signature',{...defaults,level:2})
    expect(signatures.map(c=>c.signature)).toEqual([0,1,2,3,-1,-2,-3])
    for(const c of signatures){
      const pitches=c.relative!.map(midi)
      expect(pitches.map(p=>p-pitches[0])).toEqual([0,2,3,5,7,8,10,12])
      expect(midi(c.pitches[0])-pitches[0]).toBe(3)
    }
    expect(buildRoundPool('scale',guidedOptions(9),9).every(c=>c.pitches.length===8)).toBe(true)
    for(const direction of ['up','down'] as const){
      buildRoundPool('target',{...defaults,direction,level:2}).forEach((c,i)=>{
        expect(midi(c.pitches[1])-midi(c.pitches[0])).toBe(direction==='up'||!i?i:-i)
      })
    }
  })
  it('varies assessment by skill, with identical grading in both languages',()=>{
    expect(earQuestions('x',2,true).map(q=>quizCue(q).pitches.length)).toEqual([1,1,1,1,2,2,2,2,2])
    for(const es of [true,false])for(const [n,answers] of [[15,'0110'],[28,'0101'],[29,'0123']] as const){
      expect(earQuestions('x',n,es).slice(0,4).map(q=>q.correct_answer).join('')).toBe(answers)
    }
  })
})
