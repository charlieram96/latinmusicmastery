// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import type {ScoreDocument} from '@/components/playsense-studio/shared/score-model/types'
import {getPulsePracticeScore} from '@/app/actions/solfeo-pulse-practice'
import {usePulseScore} from '../use-pulse-score'
vi.mock('@/app/actions/solfeo-pulse-practice',()=>({getPulsePracticeScore:vi.fn()}))
;(globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT:boolean}).IS_REACT_ACT_ENVIRONMENT=true
let unmount=()=>{}
afterEach(()=>{act(unmount);vi.useRealTimers();vi.resetAllMocks()})
const saved={title:'Saved score',tracks:[]} as unknown as ScoreDocument
function setup(initial:ScoreDocument|null|undefined){
 let value:ReturnType<typeof usePulseScore>
 function Probe(){value=usePulseScore(initial);return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>));unmount=()=>root.unmount()
 return ()=>value!
}
it('opens the server-loaded authored score without another request',()=>{
 const api=setup(saved);expect(api().score).toBe(saved);expect(api().error).toBe(false);expect(getPulsePracticeScore).not.toHaveBeenCalled()
})
it('shows a recoverable error for a missing server score',async()=>{
 const api=setup(null);expect(api().error).toBe(true)
 vi.mocked(getPulsePracticeScore).mockResolvedValue(saved)
 await act(async()=>api().retry());expect(api().score).toBe(saved);expect(api().error).toBe(false)
})
it('ends a stalled request and ignores its late response after a successful retry',async()=>{
 vi.useFakeTimers();let resolve!:(score:ScoreDocument)=>void
 vi.mocked(getPulsePracticeScore).mockImplementationOnce(()=>new Promise(r=>{resolve=r})).mockResolvedValueOnce(saved)
 const api=setup(undefined);act(()=>vi.advanceTimersByTime(15000));expect(api().error).toBe(true)
 await act(async()=>api().retry());expect(api().score).toBe(saved)
 await act(async()=>resolve({...saved,title:'Stale'}));expect(api().score).toBe(saved)
})
