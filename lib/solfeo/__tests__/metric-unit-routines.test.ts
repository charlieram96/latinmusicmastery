import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {metricUnitActivities,unitRoutines,unitValue,completeUnitBar} from '../metric-unit-routines'
import {validateActivities} from '../activity-catalog'
import {gradeQuestion} from '@/lib/quiz/grading'
import {localizeRow} from '@/lib/i18n/localize'
import {drawingAnswer,drawingGuides} from '../rhythm-drawing'
import type {QuizQuestion} from '@/types/modules'
describe('metric-unit practice and quiz',()=>{
 it('places dotted practice between simple triple and compound practice',()=>{const a=metricUnitActivities();validateActivities(a);expect(a).toHaveLength(6);expect(a.slice(1,4).map(x=>x.template)).toEqual(['metric-units','dotted-workshop','compound-workshop']);expect(unitRoutines.filter(r=>r.trace)).toHaveLength(4)})
 it('preserves full-measure equivalences and the simple/compound units',()=>{for(const r of [...unitRoutines.slice(0,4),unitRoutines[7]])for(const row of r.rows)expect(row.reduce((s,n)=>s+unitValue(n),0)).toBe(r.meter[0]*4/r.meter[1]);expect(unitRoutines[6].rows.map(row=>unitValue(row[0]))).toEqual([3,1.5,.5])})
 it('grades six questions in both languages, rejecting missing dots and wrong heads',()=>{const source=JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json','utf8'))['local-solfeo-m02-c03-quiz'] as QuizQuestion[];expect(source).toHaveLength(6);expect(source.filter(q=>q.audio_url)).toHaveLength(0);for(const locale of ['es','en'] as const){const qs=source.map(q=>localizeRow({...q},locale,['question','explanation','options'])!);const answers=['0','1',Object.fromEntries((qs[2].options as any).pairs.map((p:any)=>[p.id,p.right])),'2',drawingAnswer(['head','stem','dot'],false),drawingAnswer(['head','stem','dot'],true)];qs.forEach((q,i)=>expect(gradeQuestion(q,answers[i])).toBe(true));for(const i of [4,5]){expect(gradeQuestion(qs[i],drawingAnswer(['head','stem'],i===5))).toBe(false);expect(gradeQuestion(qs[i],drawingAnswer(['head','stem','dot'],i!==5))).toBe(false)}}expect(drawingGuides(false,undefined,true).some(g=>g.id==='dot')).toBe(true)})
})

it('fills unit demonstrations with exact full-measure durations',()=>{
 for(const [meter,figure,count] of [[[4,4],{denominator:4},4],[[4,4],{denominator:8},8],[[2,4],{denominator:4},2],[[2,4],{denominator:8},4],[[3,4],{denominator:8},6],[[6,8],{denominator:4,dot:true},2]] as const){
 const bar=completeUnitBar([figure],[...meter]);expect(bar).toHaveLength(count);expect(bar.reduce((sum,n)=>sum+unitValue(n),0)).toBe(meter[0]*4/meter[1])
 }
 const combination=[{denominator:2},{denominator:4}];expect(completeUnitBar(combination,[3,4])).toEqual(combination)
})
