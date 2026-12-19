import {expect,it} from 'vitest'
import {lessonNote} from '../notes'
import {assessmentClip} from '../assessment-score'
import {activeAssessmentNotes} from '../assessment-heads'
import {namedScore} from '../named-assessment'
import {performanceUrl} from '../vocal-playback'
import {auditionCue} from '../vocal-audition'
import recordings from '../aurielle-recordings.json'
import map from '../voice-map.json'

const first='/local-course-assets/solfeo/reading-expression/expression-1-1.svg'
it('uses the named lesson performance for 7.1 in both registers, with a silent count-in display',()=>{
  const score=namedScore(first)!
  expect(score.events.map(e=>e.pitch)).toEqual('G4 A4 B4 A4 G4 E4 F4 E4 D4 A4 C4'.split(' '))
  for(const singer of ['aurielle','liam'] as const)
    expect(performanceUrl(score,singer)).toContain('/'+singer+'/21b2cbd14a3aa199.mp3')
  expect(activeAssessmentNotes(first,-1)).toEqual([])
  expect(activeAssessmentNotes(first,0)).toEqual([{pitch:'G4',head:0}])
  expect(activeAssessmentNotes(first,.78)).toEqual([])
  expect(activeAssessmentNotes(first,.8)).toEqual([{pitch:'A4',head:1}])
  expect(activeAssessmentNotes(first,12.8)).toEqual([])
})
it('provides every quiz recording with named syllables in both voices without changing its timing',()=>{
  const neutral=new Set(Object.values<string>(recordings.quiz))
  for(const src of Object.keys(recordings.quiz)){
    const score=namedScore(src)!
    const [seconds,notes]=assessmentClip(src)!
    expect(score.duration).toBe(seconds)
    expect(score.events.map(e=>[e.pitch,e.start,e.duration,e.gain])).toEqual(notes)
    for(const singer of ['aurielle','liam'] as const){
      const url=performanceUrl(score,singer)
      if(url){
        expect(neutral.has(url.split('/').pop()!.split('.')[0])).toBe(false)
        continue
      }
      for(const event of score.events){
        const cue=auditionCue(event,false,undefined,singer)
        const key=cue.url.split('/').pop()!.split('.')[0]
        expect(cue.url).toContain('/'+singer+'/')
        expect(neutral.has(key)).toBe(false)
        const entries=map.phrases[key as keyof typeof map.phrases].split(' ').map(s=>s.split(','))
        const written=entries.find(([t,,pitch])=>Math.abs(+t/1000-cue.from)<.04&&pitch[0]===event.pitch[0])
        expect(written).toBeDefined()
        expect(lessonNote(written![2]).frequency*cue.rate).toBeCloseTo(event.frequency,4)
      }
    }
  }
})
it('follows ties without reattacking and groups three ornament sounds on a single head',()=>{
  const root='/local-course-assets/solfeo/'
  const tie=root+'puntillo-practice/tie.svg'
  expect(activeAssessmentNotes(tie,2)).toEqual([{head:1,pitch:'G4'}])
  expect(activeAssessmentNotes(tie,4)).toEqual([{head:2,pitch:'G4'}])
  const turn=root+'reading-expression/expression-6-4.svg'
  expect([0,.21,.41,.8].map(t=>activeAssessmentNotes(turn,t)[0]?.head)).toEqual([0,0,0,1])
})
