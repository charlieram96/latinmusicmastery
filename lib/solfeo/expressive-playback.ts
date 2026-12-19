import type {BookAudio} from '@/components/solfeo/use-book-audio'

// Playback levels, not definitions of the markings. Approximately 5–6 dB
// between adjacent teaching levels, with headroom at the top of the piano.
export const dynamics={ppp:.007,pp:.013,p:.024,mp:.048,mf:.096,f:.192,ff:.32,fff:.44}
type Scale=readonly (readonly [number,number])[]
const {ppp,pp,p,mp,mf,f,ff,fff}=dynamics
// The manual, expression studies and repertoire were engraved with different
// gain scales. Keep their original values for performanceKey and vocal lookup.
const study:Scale=[[-21,ppp],[-15,pp],[-10,p],[-5,mp],[0,mf],[6,f],[9,ff],[12,fff]]
const repertoire:Scale=[[.085,p],[.12,mp],[.16,mf],[.21,f]]
const legacy:Scale=[[.035,ppp],[.05,pp],[.075,p],[.12,mp],[.17,mf],[.23,f],[.30,ff],[.36,fff]]

function interpolate(value:number,scale:Scale){
  if(value<=scale[0][0])return scale[0][1]
  for(let i=1;i<scale.length;i++){
    const [b,high]=scale[i]
    if(value>b)continue
    const [a,low]=scale[i-1]
    return low*(high/low)**((value-a)/(b-a))
  }
  return scale[scale.length-1][1]
}

export function dynamicMap(score:BookAudio){
  const levels=new Set(score.events.filter(e=>e.gain>0&&!e.pitch.startsWith('click')).map(e=>Math.round(e.gain*1e6)/1e6))
  if(score.repertoire && levels.has(.085))
    return (gain:number)=>interpolate(gain,repertoire)
  const accents=levels.has(.21) && levels.has(.14)
  const markedStudy=score.dynamicGainCeiling===.6 && (score.readingDurations || levels.has(.044) || levels.has(.14)&&levels.size>1)
  if(markedStudy || (score.dynamicGainCeiling===.3 && accents)){
    return (gain:number)=>gain<=0?0:accents&&gain===.21?f:interpolate(20*Math.log10(gain/.14),study)
  }
  if(levels.has(.075) || (levels.has(.07)&&levels.has(.27)) || (levels.has(.204)&&levels.has(.17))){
    const wedge=levels.has(.07)&&levels.has(.27)
    return (gain:number)=>Math.abs(gain-.204)<.00001?f:wedge && gain!==.075
      ? interpolate(gain,[[.07,p],[.27,f]])
      : interpolate(gain,legacy)
  }
}

export function expressiveScore(source:BookAudio):BookAudio {
  const map=dynamicMap(source)
  if(!map)return source
  return {...source,dynamicGainCeiling:.6,events:source.events.map(e=>
    e.gain<=0||e.pitch.startsWith('click')?e:{
      ...e,gain:map(e.gain),gainAfterAttack:e.gainAfterAttack===undefined?undefined:map(e.gainAfterAttack),
    })}
}

type Sound={start:number;duration:number;gain:number;gainAfterAttack?:number}

// A full sung take may have been normalized independently, or already
// contain a hairpin. Measure each syllable before applying its written level
// so that neither case erases or doubles the intended contrast.
export function recordingLevel(buffer:AudioBuffer,from:number,duration:number,target:number){
  const rate=buffer.sampleRate,first=Math.max(0,Math.round(from*rate))
  const last=Math.min(buffer.length,first+Math.round(Math.min(.6,duration)*rate))
  if(last<=first)return 1
  let energy=0
  for(let c=0;c<buffer.numberOfChannels;c++){
    const data=buffer.getChannelData(c)
    for(let i=first;i<last;i++)energy+=data[i]*data[i]
  }
  const rms=Math.sqrt(energy/((last-first)*buffer.numberOfChannels))
  return Math.min(8,.45*target/Math.max(.004,rms))
}

export function balanceRecording(ctx:BaseAudioContext,buffer:AudioBuffer,events:readonly Sound[]){
  const notes=events.filter(e=>e.gain>0).sort((a,b)=>a.start-b.start)
  if(!notes.length)return buffer
  // A combined polyphonic take cannot be normalized one voice at a time.
  if(notes.some((n,i)=>i>0&&n.start<notes[i-1].start+notes[i-1].duration-.02))return buffer
  const rate=buffer.sampleRate
  const result=ctx.createBuffer(buffer.numberOfChannels,buffer.length,rate)
  const spans=notes.map((note,i)=>{
    const end=notes[i+1]?.start??buffer.duration
    const length=Math.min(end-note.start,note.duration)
    const attack=note.gainAfterAttack===undefined?0:Math.min(.08,length*.3)
    const level=recordingLevel(buffer,note.start+attack,length-attack,note.gainAfterAttack??note.gain)
    return {first:Math.round(note.start*rate),last:Math.round(end*rate),level,
      accent:attack?recordingLevel(buffer,note.start,attack,note.gain):level,attack:Math.round(attack*rate)}
  })
  for(let c=0;c<buffer.numberOfChannels;c++){
    const input=buffer.getChannelData(c),output=result.getChannelData(c)
    let level=spans[0].accent
    const smoothing=1-Math.exp(-1/(rate*.006))
    let cursor=0
    for(const span of spans){
      const end=Math.min(span.last,buffer.length)
      for(;cursor<end;cursor++){
        const target=cursor<span.first+span.attack?span.accent:span.level
        level+=(target-level)*smoothing
        const x=input[cursor]*level
        // Soft knee for occasional consonant peaks, leaving ordinary samples intact.
        output[cursor]=Math.abs(x)<=.78?x:Math.sign(x)*(.78+.14*Math.tanh((Math.abs(x)-.78)/.14))
      }
    }
  }
  return result
}
