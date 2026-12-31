import {describe, expect, it} from 'vitest'
import {gradeQuestionScore,hasAnswer} from '@/lib/quiz/grading'
import {userAnswerLabel} from '@/lib/quiz/labels'
import {vocalUrl} from '../vocal-playback'
import {auditionCue} from '../vocal-audition'
import {demonstrationScore} from '../aurielle'
import {lessonNote} from '../notes'
import recordings from '../aurielle-recordings.json'
import catalog from '../dictation-excerpts.json'
import {capacity,lessonDictations, makeDictation, scales} from '../dictation-course'
import {audioSteps, beatsUsed, completeDictation, dictationLabel, measures, withExamDictation, withPitchDictation} from '../pitch-dictation'

describe('Progressive dictations in the displayed course order',()=>{
  it('uses the rhythm editor from the first whole note, then adds pitches and keys',()=>{
    expect(lessonDictations(1,2)).toBeNull()
    for(const lesson of [3,4,5]){
      for(const {plan,notes} of lessonDictations(1,lesson)!){
        expect(plan.rhythm).toBe(true)
        expect(plan.bars).toBe(1)
        expect(notes).toHaveLength(plan.beats===4?1:2)
      }
    }
    expect(lessonDictations(1,5)!.map(r=>r.notes)).toEqual([['C4/1'],['G4/1'],['A4/4','B4/4'],['B4/4','A4/4']])
    expect(makeDictation(1,6,0).plan.rhythm).toBe(true)
    expect([2,3,4].map(n=>makeDictation(4,n,0).plan.key)).toEqual(['C','G','D'])
    expect([1,21,41,60].map(n=>makeDictation(10,n,2).plan.bars)).toEqual([4,6,6,6])
    expect(audioSteps(['F#4/8','R/16','C#5/16'])).toEqual([
      {index:0,pitch:'F#4',beats:.5,frequency:expect.closeTo(369.994,2)},
      {index:1,beats:.25},
      {index:2,pitch:'C#5',beats:.25,frequency:expect.closeTo(554.365,2)},
    ])
  })

  it('moves the ten distinct advanced practice excerpts to the end of the 60 studies',()=>{
    for(let n=1;n<=60;n++)expect(lessonDictations(10,n)).toBeNull()
    const finale=lessonDictations(10,61)!
    expect(finale).toHaveLength(10)
    expect(new Set(finale.map(d=>d.plan.excerpt!.source)).size).toBe(10)
    expect(new Set(finale.map(d=>d.plan.key))).toEqual(new Set(['C','G','D']))
    expect(new Set(finale.map(d=>d.plan.compound?'6/8':d.plan.beats+'/4'))).toEqual(new Set(['2/4','3/4','4/4','6/8']))
    const used=new Set<string>()
    const practice=Array.from({length:60},(_,i)=>catalog[('10.'+(i+1)) as keyof typeof catalog].slice(0,3)).flat()
    for(const {notes,plan} of finale){
      expect(plan.excerpt!.source).toMatch(/^10\./)
      expect(practice.some(entry=>entry.music===notes.join(' ')&&entry.take===plan.excerpt!.take)).toBe(true)
      expect(plan.bars).toBeGreaterThanOrEqual(4)
      expect(completeDictation({pitches:notes,listens:1},plan)).toBe(true)
      expect(audioSteps(notes,plan).reduce((total,step)=>total+step.beats,0)).toBeCloseTo(plan.bars*plan.beats)
      const bars=measures(notes)
      for(const bar of bars){
        expect(beatsUsed(bar)).toBe(capacity(plan))
        expect(used.has(bar.join(' '))).toBe(false)
      }
      for(const bar of bars)used.add(bar.join(' '))
    }
  })

  it('never repeats a melody and gives at least 80% of dictations their own rhythm',()=>{
    const melodies=new Set<string>()
    const patterns=new Map<string,number>()
    for(const [dest,rows] of Object.entries(catalog)){
      const [m,l]=dest.split('.')
      for(const [i,row] of rows.entries()){
        const {notes,plan}=makeDictation(+m,+l,i,l==='exam')
        expect(plan.excerpt?.take).toBe(row.take)
        const steps=audioSteps(notes,plan)
        // Count attacks, not tied continuations. Ignore tempo and spelling.
        const melody=steps.flatMap(step=>step.pitch?[lessonNote(step.pitch).midi]:[]).join(',')
        expect(melodies.has(melody),dest+' #'+i+' '+melody).toBe(false)
        melodies.add(melody)
        const pattern:number[]=[]
        for(const step of steps){
          const units=Math.round(step.beats*(plan.compound?6:4))
          if(!step.pitch && (pattern.at(-1)??0)<0) pattern[pattern.length-1]-=units
          else pattern.push(step.pitch?units:-units)
        }
        const key=pattern.join(',')
        patterns.set(key,(patterns.get(key)??0)+1)
      }
    }
    expect(melodies.size).toBe(488)
    expect([...patterns.values()].filter(n=>n===1).length).toBeGreaterThanOrEqual(Math.ceil(melodies.size*.8))
  })

  it('checks three training rounds per lesson and the assessment wherever there is a quiz',()=>{
    let total=0
    for(const [m,count] of [6,6,11,16,8,2,6,4,3].entries()) {
      for(let n=1;n<=count;n++){
        const rounds=lessonDictations(m+1,n)
        if(!rounds) continue
        total++
        const id=(m+1)+'.'+n
        expect(new Set(rounds.map(r=>r.notes.join(' '))).size,id).toBe(id==='3.3'?3:4)
        if(id==='3.11'){
          expect(rounds.slice(0,3).map(r=>r.plan.bars)).toEqual([4,4,4])
          expect(rounds.slice(0,3).every(r=>r.plan.excerpt?.source==='3.11')).toBe(true)
          expect(rounds[3].plan.excerpt?.take).toBe('5e1554a6ad015672')
        }
        for (const {plan,notes} of rounds){
          const bars=measures(notes)
          expect(bars,id).toHaveLength(plan.bars)
          expect(plan.bars).toBeLessThanOrEqual(6)
          expect(bars.map(beatsUsed),id).toEqual(bars.map(()=>capacity(plan)))
          expect(completeDictation({pitches:notes,listens:1},plan),id).toBe(true)
          const audio=audioSteps(notes,plan)
          expect(audio.reduce((a,b)=>a+b.beats,0)).toBeCloseTo(plan.bars*plan.beats)
          expect(audio.every(step=>!step.pitch||scales[plan.key].includes(step.pitch))).toBe(true)
          if (m<3) expect(plan.key).toBe('C')
        }
        if(id==='3.3')continue
        const {plan,notes}=rounds[3]
        const [q]=withPitchDictation([],id,true,rounds[3])
        const answer={pitches:notes,listens:2}
        expect(gradeQuestionScore(q,answer),id).toBe(1)
        expect(userAnswerLabel(q,answer)).toBe(dictationLabel(notes,true))
        expect(hasAnswer(q,{...answer,pitches:notes.slice(0,-1)})).toBe(false)
        expect(hasAnswer(q,{...answer,listens:0})).toBe(false)
        if (plan.rhythm) expect(gradeQuestionScore(q,{...answer,pitches:notes.map(t=>t.replace(/^[^/]+\//,'R/'))})).toBe(0)
      }
    }
    expect(total).toBe(60)
  })

  it('points to the current pages of the original seventh and octave recordings',()=>{
    expect(makeDictation(3,10,1).plan.excerpt).toMatchObject({source:'3.11',page:3,example:3})
    expect(makeDictation(3,10,3).plan.excerpt).toMatchObject({source:'3.10',page:3,example:2})
    expect(makeDictation(3,10,0).plan.excerpt).toMatchObject({source:'3.10',exercise:2})
  })

  it('only uses available lesson recordings, with complete excerpts inside the recording',()=>{
    const meters=new Set<string>()
    for(const [dest,rounds] of Object.entries(catalog)){
      const [m,l]=dest.split('.')
      for(const row of rounds){
        const [a,b]=row.source.split('.')
        expect(+a<+m || (+a===+m && (l==='exam'||+b<=+l)),dest).toBe(true)
        expect(row.offset).toBeGreaterThanOrEqual(0)
        const length=(row.meter==='6/8'?2:+row.meter[0])*60/row.bpm*row.music.split('|').length
        expect(row.offset+length).toBeLessThanOrEqual(row.seconds+.001)
        for(const singer of ['aurielle','liam'] as const)expect(vocalUrl(row.take,singer)).toBeTruthy()
        meters.add(row.meter)
      }
    }
    expect(meters).toEqual(new Set(['2/4','3/4','4/4','6/8']))
  })

  it('keeps all nine exam dictations gradable and rejects invalid lengths and off-key notes',()=>{
    for(let m=1;m<=9;m++){
      const [q]=withExamDictation([],'exam-'+m,false,m)
      const pitches=q.correct_answer!.split(' ')
      expect(gradeQuestionScore(q,{listens:3,pitches})).toBe(1)
      for (const token of ['R/32','C#3/2','G9/8','R/0','R/1/2','C4']) {
        expect(hasAnswer(q,{listens:1,pitches:[token,...pitches.slice(1)]})).toBe(false)
      }
    }
  })

  it('has a matching neutral syllable in both voices for every pitch in the course',()=>{
    const checked=new Set<string>()
    for(const [id,rounds] of Object.entries(catalog)){
      const [m,n]=id.split('.')
      for(const version of rounds.keys()){
        const {notes,plan}=makeDictation(+m,+n,version,n==='exam')
        const score=demonstrationScore(audioSteps(notes,plan),plan.bpm)
        expect(score.duration,id).toBeCloseTo(plan.bars*plan.beats*60/plan.bpm)
        for(const event of score.events){
          if(checked.has(event.pitch))continue
          checked.add(event.pitch)
          const key='la/'+lessonNote(event.pitch).midi
          const [take]=recordings.cues[key as keyof typeof recordings.cues]
          for(const singer of ['aurielle','liam'] as const){
            const cue=auditionCue(event,true,undefined,singer)
            expect(cue.url).toBe(vocalUrl(String(take),singer))
            expect(cue.rate).toBe(1)
          }
        }
      }
    }
    expect([...checked]).toEqual(expect.arrayContaining(['F#4','C#5','C4']))
  })
})
