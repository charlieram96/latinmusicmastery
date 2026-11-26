import {writeFileSync} from 'node:fs'
import {lessonNote} from '../../lib/solfeo/notes.ts'
const sampleRate=22050,bpm=80,seconds=4*60/bpm
for(const [name,pitches] of Object.entries({rise:['F4','F#4'],fall:['B4','Bb4'],same:['F##4','G4']})){
 const count=Math.round(seconds*sampleRate),data=Buffer.alloc(44+count*2)
 data.write('RIFF');data.writeUInt32LE(36+count*2,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(sampleRate,24);data.writeUInt32LE(sampleRate*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(count*2,40)
 const frequencies=pitches.map(p=>lessonNote(p).frequency)
 for(let i=0;i<count;i++){const time=i/sampleRate,index=Math.min(1,Math.floor(time/(seconds/2))),local=time-index*seconds/2,length=seconds/2-.08,env=Math.max(0,Math.min(1,local/.02,(length-local)/.08));data.writeInt16LE(Math.round(Math.sin(2*Math.PI*frequencies[index]*local)*env*6500),44+2*i)}
 writeFileSync(`public/local-course-assets/solfeo/armaduras-32/${name}.wav`,data)
}
