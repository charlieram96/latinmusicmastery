import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import data from '../reading-sing-data.json'
import {readingSingActivities} from '../reading-sing-routines'
import {validateActivities} from '../activity-catalog'
it('provides four complete eight-bar whole-note routines ending on tonic',()=>{
 const a=readingSingActivities();expect(a).toHaveLength(4);validateActivities(a)
 for(const e of data){expect(e.rows).toHaveLength(2);expect(e.pitches).toHaveLength(8);expect(e.pitches.at(-1)).toBe('C4');expect(e.rows.flatMap(r=>r.notes).map(n=>n.pitch)).toEqual(e.pitches);expect(e.rows.flatMap(r=>r.notes).every(n=>n.dur===1)).toBe(true)}
})
it('has six assessable questions and real audio/image assets',()=>{
 const q=JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json','utf8'))['local-solfeo-m02-c04-quiz'];expect(q).toHaveLength(6)
 for(const a of q){expect(a.correct_answer).toBeTruthy();for(const field of ['audio_url','image_url'])if(a[field])expect(readFileSync('public'+a[field]).length).toBeGreaterThan(100)}
})

it('keeps recognition exclusively visual or digital aural, within do through la, with distinct aural targets',()=>{
 const q=JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json','utf8'))['local-solfeo-m02-c04-quiz']
 expect(q.map((v:any)=>v.question_type)).toEqual(['text_answer','audio','text_answer','audio','text_answer','audio'])
 expect(q.filter((v:any)=>v.question_type==='audio').map((v:any)=>v.correct_answer)).toEqual(['la','sol','mi'])
 for(const v of q){
  if(v.question_type==='audio'){expect(v.image_url).toBeNull();expect(v.audio_url).toContain('/listening-');expect(v.question_es).toContain('do como referencia')}
  else {expect(v.audio_url).toBeNull();expect(v.image_url).toContain('/visual-')}
 }
})
