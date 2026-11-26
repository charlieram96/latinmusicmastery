import {expect,it} from 'vitest'
import {quizClickGrid,quizClickSettings} from '../audio-metronome'
it('uses authored beats without adding clicks in a reference gap',()=>{
 const beats=[0,2/3,4/3,2, 8/3+.65,10/3+.65,4+.65,14/3+.65]
 expect(quizClickGrid(6.6334,90,beats)).toEqual(beats)
 expect(quizClickSettings({metronome:{bpm:90,beatTimes:beats}})).toEqual({bpm:90,beatTimes:beats})
})
it('provides a bounded steady grid for other recognition clips',()=>{
 expect(quizClickGrid(2,60)).toEqual([0,1])
 expect(quizClickGrid(NaN,90)).toEqual([])
 expect(quizClickGrid(2,90,[NaN,-1,3,1,0])).toEqual([0,1])
})
