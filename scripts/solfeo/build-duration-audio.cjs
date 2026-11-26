// Four count-in clicks, then four quarter-note beats subdivided into sixteenths.
// The shared approved metronome timbre marks the reference beats.
const fs=require('node:fs'),{freq}=require('@tonaljs/note')
const profile=require('../../lib/audio/metronome-profile.json')
const rate=22050,samples=new Float64Array(rate*8.5)
function tone(start,note,length,gain){const hz=freq(note);if(!hz)throw Error(note);for(let i=0;i<length*rate;i++){const at=Math.floor(start*rate)+i;if(at<samples.length)samples[at]+=gain*Math.sin(2*Math.PI*hz*i/rate)*Math.min(1,i/(rate*.005))*Math.max(0,1-i/(length*rate))}}
for(let beat=0;beat<8;beat++)for(let i=0;i<profile.duration*rate;i++){const t=i/rate;const envelope=Math.min(1,t/profile.attack,(profile.duration-t)/(profile.duration-profile.releaseStart));samples[beat*rate+i]+=.45*Math.sin(2*Math.PI*(beat%4===0?profile.accentHz:profile.beatHz)*t)*envelope}
for(let i=0;i<16;i++)tone(4+i*.25,'A5',.14,.35)
const data=Buffer.alloc(44+samples.length*2);data.write('RIFF');data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(samples.length*2,40);samples.forEach((v,i)=>data.writeInt16LE(Math.trunc(Math.max(-1,Math.min(1,v))*32767),44+i*2));fs.writeFileSync('public/local-course-assets/duration-subdivision-16.wav',data)
