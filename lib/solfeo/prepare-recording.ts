// Keep the course timing map out of the initial page and piano playback.
export async function prepareRecording(buffer:AudioBuffer,url:string){
  if(!/\/solfeo\/(aurielle|liam|lesson-1-1)\//.test(url)||!buffer.getChannelData)return buffer
  const {prepareVoice}=await import('./straight-voice')
  return prepareVoice(buffer,url)
}

// The introductory scale uses an HTML audio element for its media clock.
// Give that player a lossless, in-memory copy with the very same frame count.
export async function prepareScale(url:string,signal:AbortSignal){
  const response=await fetch(url,{signal})
  if(!response.ok)throw Error('Scale unavailable')
  const ctx=new OfflineAudioContext(1,1,44100)
  const buffer=await prepareRecording(await ctx.decodeAudioData(await response.arrayBuffer()),url)
  const {length,numberOfChannels:channels,sampleRate:rate}=buffer
  const size=length*channels*2
  const wav=new DataView(new ArrayBuffer(44+size))
  const tag=(at:number,text:string)=>{for(let i=0;i<text.length;i++)wav.setUint8(at+i,text.charCodeAt(i))}
  tag(0,'RIFF');wav.setUint32(4,36+size,true);tag(8,'WAVEfmt ')
  wav.setUint32(16,16,true);wav.setUint16(20,1,true);wav.setUint16(22,channels,true)
  wav.setUint32(24,rate,true);wav.setUint32(28,rate*channels*2,true)
  wav.setUint16(32,channels*2,true);wav.setUint16(34,16,true)
  tag(36,'data');wav.setUint32(40,size,true)
  for(let c=0;c<channels;c++){
    const data=buffer.getChannelData(c)
    for(let i=0;i<length;i++)wav.setInt16(44+2*(channels*i+c),32767*Math.max(-1,Math.min(1,data[i])),true)
  }
  return new Blob([wav.buffer],{type:'audio/wav'})
}
