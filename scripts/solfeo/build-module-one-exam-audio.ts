import fs from 'node:fs'
import {lessonNote} from '../../lib/solfeo/notes'
import {METRONOME_CLICK,metronomeSample} from '../../lib/audio/metronome-click'
const rate=22050
function build(file:string,seconds:number,events:{start:number;note:string;click?:boolean;accent?:boolean;duration:number;gain:number}[]){
 const samples=new Float64Array(Math.ceil(rate*seconds))
 for(const e of events){const hz=lessonNote(e.note).frequency;for(let i=0;i<e.duration*rate;i++){const at=Math.floor(e.start*rate)+i;if(at>=samples.length)break;const envelope=Math.min(1,i/(rate*.01),(e.duration*rate-i)/(rate*.035));samples[at]+=e.gain*(e.click?metronomeSample(i/rate,e.accent):Math.sin(2*Math.PI*hz*i/rate)*envelope)}}
 const wav=Buffer.alloc(44+samples.length*2);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(samples.length*2,40);samples.forEach((v,i)=>wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2));fs.writeFileSync('public/local-course-assets/'+file,wav)
}
build('module-one-exam-do-fa.wav',4,[{start:.3,note:'C4',duration:1,gain:.4},{start:2,note:'F4',duration:1.2,gain:.4}])
build('module-one-exam-meter.wav',8.5,[...Array.from({length:8},(_,i)=>({start:i,note:'C4',click:true,accent:i%4===0,duration:METRONOME_CLICK.duration,gain:.5})),...Array.from({length:2},(_,i)=>({start:4+i*2,note:'C5',duration:1.9,gain:.3}))])
