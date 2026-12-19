import {lessonNote} from './notes'

// Salamander Grand Piano, Alexander Holm (see public/audio/solfeo-grand/CREDITS.txt).
// Minor-third sampling keeps all 88 keys within one semitone of a recorded key.
const roots = ['A0', ...Array.from({length:7}, (_,i) =>
  ['C','D#','F#','A'].map(p => p+(i+1))).flat(), 'C8'].map(lessonNote)
type Root = typeof roots[number]
type Sample = {buffer:AudioBuffer; level:number}
type Bank = Map<Root,Sample>
const cache = new Map<Root,Promise<Sample>>()

function nearest(hz:number) {
  const index = Math.round(4*Math.log2(hz/roots[0].frequency))
  return roots[Math.max(0,Math.min(roots.length-1,index))]
}

async function load(ctx:BaseAudioContext, root:Root):Promise<Sample> {
  const response = await fetch('/audio/solfeo-grand/'+root.name.replace('#','s')+'.mp3', {
    cache:'force-cache', signal:AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('Piano sample unavailable')
  const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
  // Balance the attack across registers without compressing the recorded decay.
  const frames = Math.min(buffer.length,Math.round(buffer.sampleRate*.45))
  let energy=0, peak=0
  for (let c=0;c<buffer.numberOfChannels;c++) {
    const data=buffer.getChannelData(c)
    for (let i=0;i<frames;i++) {
      energy+=data[i]*data[i]
      peak=Math.max(peak,Math.abs(data[i]))
    }
  }
  if (!peak) throw new Error('Empty piano sample')
  const rms=Math.sqrt(energy/(frames*buffer.numberOfChannels))
  return {buffer,level:Math.min(8,2.2/peak,.51/rms)}
}

// Decode before setting the playback clock. Share in-flight requests, and keep
// only recent keys resident between phrases on memory-constrained devices.
export async function preparePiano(ctx:BaseAudioContext, frequencies:number[]):Promise<Bank> {
  const bank:Bank=new Map()
  if (typeof AudioBuffer==='undefined' || !ctx.decodeAudioData || !ctx.createBufferSource) return bank
  const needed=new Set(frequencies.filter(hz=>hz>0 && Number.isFinite(hz)).map(nearest))
  await Promise.all([...needed].map(async root=>{
    const request=cache.get(root)??load(ctx,root)
    cache.delete(root)
    cache.set(root,request)
    if (cache.size>12) cache.delete(cache.keys().next().value!)
    try {bank.set(root,await request)}
    catch {if(cache.get(root)===request)cache.delete(root)}
  }))
  return bank
}

// Leave gain automation, muting, the transport clock and cancellation to the caller.
export function pianoKey(ctx:BaseAudioContext, bank:Bank|undefined, hz:number, at:number, length:number, endHz?:number) {
  const root=nearest(hz)
  const sample=bank?.get(root)
  if (!sample) return null
  const node=ctx.createBufferSource()
  node.buffer=sample.buffer
  node.playbackRate.setValueAtTime(hz/root.frequency,at)
  if (endHz && endHz>0) node.playbackRate.exponentialRampToValueAtTime(endHz/root.frequency,at+length)
  return {node,level:sample.level}
}
