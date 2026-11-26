import {afterEach,expect,it,vi} from 'vitest'

async function setup(state:string){
 vi.resetModules()
 const param={setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()}
 const ctx={state,currentTime:1,destination:{},resume:vi.fn(async()=>{ctx.currentTime=10;ctx.state='running'}),createOscillator:vi.fn(()=>({frequency:param,connect:vi.fn(),start:vi.fn(),stop:vi.fn()})),createGain:vi.fn(()=>({gain:param,connect:vi.fn()}))}
 const ctor=vi.fn(function(){return ctx})
 vi.stubGlobal('window',{AudioContext:ctor})
 return {ctx,ctor,...await import('../sounds')}
}
afterEach(()=>vi.unstubAllGlobals())
it.each(['suspended','interrupted'])('resumes %s feedback before scheduling on the new clock',async(state)=>{
 const {ctx,playCue,CUES}=await setup(state)
 playCue('ok',true)
 expect(ctx.resume).toHaveBeenCalledTimes(1)
 expect(ctx.createOscillator).not.toHaveBeenCalled()
 await Promise.resolve()
 expect(ctx.createOscillator).toHaveBeenCalledTimes(CUES.ok.length)
 expect(ctx.createOscillator.mock.results[0].value.start).toHaveBeenCalledWith(10.01)
})
it('keeps muted answers silent and recovers a closed context',async()=>{
 const {ctx,ctor,playCue}=await setup('running')
 playCue('ok',false);expect(ctor).not.toHaveBeenCalled()
 playCue('ok',true);expect(ctor).toHaveBeenCalledTimes(1)
 ctx.state='closed';playCue('ok',true);expect(ctor).toHaveBeenCalledTimes(2)
})
it('does not schedule a cue when the browser refuses audio',async()=>{
 const {ctx,playCue}=await setup('suspended')
 ctx.resume.mockRejectedValueOnce(new Error('blocked'))
 playCue('ok',true);await Promise.resolve();await Promise.resolve()
 expect(ctx.createOscillator).not.toHaveBeenCalled()
})
