import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const read=(p:string)=>JSON.parse(readFileSync('local-artifacts/solfeo-course/'+p,'utf8'))
it('moves conducting models, the full routine and four drawing questions to the conducting class',()=>{
 const source=read('book-audit/local-solfeo-m02-c02.json'),target=read('book-audit/local-solfeo-m02-c06.json'),activities=read('activities.json'),questions=read('questions.json')
 expect(source.pages.some((p:any)=>p.blocks.some((b:any)=>b.type.startsWith('meter-conducting')))).toBe(false)
 expect(target.pages.map((p:any)=>p.blocks.find((b:any)=>b.type.startsWith('meter-conducting'))?.type)).toEqual(['meter-conducting-2','meter-conducting-3','meter-conducting-4','meter-conducting-6'])
 expect(activities['local-solfeo-m02-c02-exercise']).toHaveLength(7)
 expect(activities['local-solfeo-m02-c06-exercise'][0].meterMode).toBe('conduct')
 expect(target.includeManualPractice).toBe(true);expect(target.practice).toHaveLength(11)
 expect(questions['local-solfeo-m02-c02-quiz']).toHaveLength(5)
 for(const meter of ['2/4','3/4','4/4','6/8'])expect(questions['local-solfeo-m02-c06-quiz'].some((q:any)=>q.question_es===`Traza la marcación del compás de ${meter}.`)).toBe(true)
})
it('keeps ten conducting questions and one gesture per beat in the reading examples',()=>{
 const book=read('book-audit/local-solfeo-m02-c06.json'),questions=read('questions.json')['local-solfeo-m02-c06-quiz']
 expect(questions).toHaveLength(10)
 expect(questions.filter((q:any)=>q.options?.presentation==='meter-drawing')).toHaveLength(4)
 const guides=book.vectors['86c8b3b786376005'].conductingGuides
 expect(guides).toHaveLength(12)
 expect(guides.slice(0,4).map((g:any)=>g.direction)).toEqual(['down','up','down','up'])
 // Two eighth notes share a gesture centered between their heads.
 const notes=book.vectors['86c8b3b786376005'].notes
 expect(guides[4].x).toBeCloseTo((notes[4].x+notes[5].x)/2)
})
