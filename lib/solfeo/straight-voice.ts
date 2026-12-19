import {C_MAJOR_OCTAVE,lessonNote} from './notes'
import catalog from './voice-map.json'

type Voice='aurielle'|'liam'
const phrases:Record<string,string>=catalog.phrases
const staircase=Array.from({length:15},(_,i)=>{
  const pitch=C_MAJOR_OCTAVE[Math.min(i,14-i)].name
  return [600*i,600,pitch,pitch==='G4'?1:0].join(',')
}).join(' ')

// Search near the written pitch, never across an octave. Ignore breaths,
// consonants and transients instead of forcing them onto a periodic grid.
function localPeriod(x:Float32Array,center:number,p:number,rate:number,begin:number,end:number){
  const span=Math.ceil(Math.max(rate*.011,p*2.4))
  const from=Math.max(begin,Math.min(Math.round(center-(span+p)/2),end-span-Math.ceil(p*1.4)))
  const stride=Math.max(1,Math.floor(rate/14000))
  const similarity=(lag:number)=>{
    let a=0,b=0,c=0
    for(let i=from;i<from+span;i+=stride){
      const u=x[i],v=x[i+lag]
      a+=u*u;b+=v*v;c+=u*v
    }
    return a<1e-5||b<1e-5?0:c/Math.sqrt(a*b)
  }
  const step=Math.max(1,Math.floor(p/48))
  let best=0,lag=0
  for(let k=Math.round(p*.78);k<=p*1.39;k+=step){
    const q=similarity(k)
    if(q>best){lag=k;best=q}
  }
  if(best<.55)return 0
  const coarse=lag
  for(let k=coarse-step+1;k<coarse+step;k++){
    const q=similarity(k)
    if(q>best){lag=k;best=q}
  }
  if(best<.72)return 0
  const left=similarity(lag-1),right=similarity(lag+1)
  const curvature=2*best-left-right
  return curvature>0?lag+Math.max(-.5,Math.min(.5,(right-left)/(2*curvature))):lag
}

// Only soften pronounced scoops and sustained flat releases. Leave the
// body of every note byte-for-byte intact, including the singer's vibrato.
function tune(x:Float32Array,y:Float32Array,start:number,end:number,p:number,rate:number){
  const length=end-start
  if(length<Math.max(.09*rate,p*8))return
  const attack=Math.round(Math.min(.29*rate,length*.38))
  const release=Math.round(Math.min(.18*rate,length*.2))
  softenEdge(x,y,start,start+attack,p,rate,true)
  if(release>=rate*.07)softenEdge(x,y,end-release,end,p,rate,false)
}

// Pitch synchronous overlap-add. Use the measured period as the baseline
// and ease towards the written pitch only when a deviation persists.
function softenEdge(x:Float32Array,y:Float32Array,start:number,end:number,p:number,rate:number,attack:boolean){
  if(end-start<Math.max(p*6,rate*.032))return
  const hop=Math.round(rate*.008)
  const periods:number[]=[]
  for(let t=start;t<end;t+=hop)periods.push(localPeriod(x,t,p,rate,start,end))
  const targets=periods.map((period,i)=>{
    if(!period)return 0
    const radius=attack?2:5
    const window=periods.slice(Math.max(0,i-radius),i+radius+1).filter(Boolean)
    const drift=window.reduce((sum,n)=>sum+1200*Math.log2(n/p),0)/window.length
    // Positive drift is flat. Never suppress a natural upward release.
    const excess=attack?Math.abs(drift)-34:drift-52
    if(excess<=0||window.length<3)return period
    const progress=i/Math.max(1,periods.length-1)
    const weight=attack?Math.min(1,(1-progress)*4):Math.min(1,progress*2.5)
    const amount=weight*(attack?.8:.6)*Math.min(1,excess/80)
    // Correct the local trend, retaining variations around it.
    return period*2**(-drift*amount/1200)
  })
  if(targets.every((t,i)=>t===periods[i]))return
  const sample=(t:number)=>{
    const i=Math.floor(t)
    return x[i]+(t-i)*(x[i+1]-x[i])
  }
  for(let k=0;k<periods.length;){
    if(!periods[k]){k++;continue}
    const first=k
    while(k<periods.length&&periods[k])k++
    const a=start+first*hop,b=Math.min(end,start+k*hop)
    if(b-a<3*p||targets.slice(first,k).every((t,i)=>t===periods[first+i]))continue
    let current=a,next=a+periods[first],prev=a
    const fade=Math.min(rate*.005,(b-a)/4)
    for(let t=a;t<b;){
      const at=Math.min(k-1,(t-start)/hop),index=Math.floor(at)
      const step=targets[index]+(at-index)*(targets[Math.min(index+1,k-1)]-targets[index])
      const limit=Math.min(b,Math.ceil(t+step))
      while((current+next)/2<t+step){
        current=next
        const pos=Math.min(k-1,(current-start+p/2)/hop),i=Math.floor(pos)
        next+=periods[i]+(pos-i)*(periods[Math.min(i+1,k-1)]-periods[i])
      }
      for(let j=Math.ceil(t);j<limit;j++){
        const u=prev+j-t,v=current+j-t-step
        if(u<start||v<start||u>=end-1||v>=end-1)continue
        const f=(j-t)/step,w=f*f*(3-2*f)
        const value=sample(u)*(1-w)+sample(v)*w
        y[j]=x[j]+(value-x[j])*Math.min(1,(j-a)/fade,(b-1-j)/fade)
      }
      prev=current
      t+=step
    }
  }
}

const consonants=new Map<Voice,Float32Array>()
function consonant(voice:Voice){
  let sound=consonants.get(voice)
  if(!sound){
    const bytes=atob(catalog.consonants[voice])
    sound=Float32Array.from({length:bytes.length/2},(_,i)=>{
      const value=bytes.charCodeAt(2*i)+256*bytes.charCodeAt(2*i+1)
      return (value>32767?value-65536:value)/32768
    })
    consonants.set(voice,sound)
  }
  return sound
}

// In a legato phrase /s/ often precedes the beat. Lift that fricative if
// present. At a cut with no lead-in, blend the singer's own /s/ into Sol.
function articulate(data:Float32Array,start:number,end:number,rate:number,voice:Voice){
  const n=Math.min(Math.floor(rate*.055),Math.floor((end-start)*.26))
  if(n<rate*.012)return
  let energy=0,noise=0,pre=0
  for(let i=start;i<start+2*n;i++)energy+=data[i]**2
  const rms=Math.sqrt(energy/(2*n))
  if(rms<.002)return
  const lead=Math.min(start,n)
  for(let i=start-lead;i<start;i++){
    pre+=data[i]**2
    noise+=(data[i+1]-data[i])**2
  }
  if(lead>.6*n&&noise>.19*pre&&pre>lead*.000001){
    const lift=Math.min(1.25,Math.max(1,.38*rms/Math.sqrt(pre/lead)))
    for(let i=0;i<lead;i++){
      const idx=start-lead+i
      data[idx]=Math.max(-.98,Math.min(.98,data[idx]*(1+(lift-1)*Math.min(1,6*i/lead,6*(lead-i)/lead))))
    }
    return
  }
  const s=consonant(voice)
  const gain=Math.min(2.3,rms*.38/(voice==='liam'?.04:.029))
  for(let i=0;i<n;i++){
    const t=i*24000/rate,j=Math.floor(t)
    const sound=s[j]+(t-j)*(s[j+1]-s[j])
    const blend=Math.min(1,10*i/n,3*(n-i)/n)
    data[start+i]=data[start+i]*(1-.83*blend)+gain*sound*blend
  }
}

// Mutate only a freshly decoded take, once, before caching or tempo changes.
export function prepareVoice(buffer:AudioBuffer,url:string){
  const match=url.match(/\/solfeo\/(aurielle|liam)\/([a-f0-9]{16})\.mp3(?:\?|$)/)
  const scale=url.match(/\/solfeo\/lesson-1-1\/[^/]+-(Aurielle|Liam)-100bpm\.mp3(?:\?|$)/)
  const plan=match?phrases[match[2]]:scale?staircase:undefined
  if(!plan||!buffer.getChannelData)return buffer
  const voice=(match??scale)![1].toLowerCase() as Voice
  const rate=buffer.sampleRate
  const events=plan.split(' ').map(row=>{
    const [ms,length,pitch,flag]=row.split(',')
    const start=Math.round(+ms*rate/1000),end=Math.min(buffer.length,Math.round((+ms + +length)*rate/1000))
    return {start,end,flags:Number(flag),period:rate*(voice==='liam'?2:1)/lessonNote(pitch).frequency}
  })
  for(let c=0;c<buffer.numberOfChannels;c++){
    const y=buffer.getChannelData(c),x=y.slice()
    for(const {start,end,flags,period} of events){
      if(!(flags&2))tune(x,y,start,end,period,rate)
    }
    const seen=new Set<number>()
    for(const {start,end,flags} of events){
      if((flags&1)&&!seen.has(start)){
        articulate(y,start,end,rate,voice)
        seen.add(start)
      }
    }
  }
  return buffer
}
