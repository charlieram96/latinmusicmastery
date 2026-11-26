import {describe,it,expect,vi,beforeEach} from 'vitest'
const mocks=vi.hoisted(()=>({from:vi.fn(),save:vi.fn(),read:vi.fn()}))
vi.mock('@/lib/supabase/server',()=>({createClient:async()=>({auth:{getUser:async()=>({data:{user:{id:'student-a'}}})},from:mocks.from})}))
vi.mock('@/lib/courses/local-solfeo-draft',()=>({usesLocalSolfeo:async(id:string)=>id.startsWith('local-solfeo-')}))
vi.mock('@/lib/courses/local-solfeo-attempts',()=>({saveLocalSolfeoAttempt:mocks.save,localSolfeoAttempts:mocks.read}))
import {saveAttempt,getBestAttemptAccuracy} from '../play-sense'
beforeEach(()=>vi.clearAllMocks())
describe('local Solfeo results do not query UUID database columns',()=>{
 it('stores a completed local attempt under its authenticated owner',async()=>{
  mocks.save.mockResolvedValue('local-attempt-a')
  const attempt={exerciseId:'local-solfeo-pulse-1',score:90,accuracy:90,perfectCount:20,goodCount:4,okCount:0,missCount:0,extraHits:0,maxCombo:24,maxStreak:24,avgOffsetMs:5,tempoDriftMs:2,durationSeconds:24,events:[]}
  expect(await saveAttempt(attempt)).toBe('local-attempt-a')
  expect(mocks.save).toHaveBeenCalledWith('student-a',attempt)
  expect(mocks.from).not.toHaveBeenCalled()
 })
 it('reads the best local attempt without sending a local id to Supabase',async()=>{
  mocks.read.mockResolvedValue([{accuracy:60},{accuracy:92}])
  expect(await getBestAttemptAccuracy('local-solfeo-pulse-1')).toBe(92)
  expect(mocks.read).toHaveBeenCalledWith('student-a','local-solfeo-pulse-1')
  expect(mocks.from).not.toHaveBeenCalled()
 })
 it('returns no previous result for a first local attempt',async()=>{
  mocks.read.mockResolvedValue([])
  expect(await getBestAttemptAccuracy('local-solfeo-pulse-1')).toBeNull()
  expect(mocks.from).not.toHaveBeenCalled()
 })
})
