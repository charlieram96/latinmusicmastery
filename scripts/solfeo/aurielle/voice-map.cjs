// Rebuild after releasing new licensed course performances. No private project
// files are shipped. Timings are in milliseconds on the original recording.
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const {get} = require('@tonaljs/note')
const catalog = [
  ...require('../../../local-artifacts/solfeo-course/Aurielle/catalog.json'),
  ...require('../../../local-artifacts/solfeo-infantil-course/Favoritas/catalog.json'),
]
const phrases = {}
for(const {key, events} of catalog){
  const ordered = [...events].sort((a,b)=>a.start-b.start)
  let end = 0
  phrases[key] = ordered.map(({start,duration,pitch,lyric,midi,endFrequency},i)=>{
    if(get(pitch.replace(/n(?=-?\d+$)/,'')).midi!==midi) throw Error(key+' '+pitch)
    const overlap = start<end-.002 || ordered[i+1]?.start<start+duration-.002
    end = Math.max(end,start+duration)
    // Never infer the syllable from the pitch. Dictation uses "la" even on G.
    const flag = (lyric==='sol'?1:0) | (overlap||endFrequency?2:0)
    return [Math.round(start*1000),Math.round(duration*1000),pitch,flag].join(',')
  }).join(' ')
}
const consonants = {}
for(const singer of ['Aurielle','Liam']){
  // The unvoiced /s/ just before the ascending Sol in the full 100 BPM scale.
  const file = 'public/local-course-assets/solfeo/lesson-1-1/M01-L1.1-Clase-P04-Ej01-Escala-de-Do-mayor-'+singer+'-100bpm.mp3'
  const pcm = execFileSync('ffmpeg',['-loglevel','error','-i',file,'-ss','2.305','-t','0.065','-ac','1','-ar','24000','-f','s16le','pipe:1'])
  if(pcm.length!==3120)throw Error(file)
  consonants[singer.toLowerCase()] = pcm.toString('base64')
}
fs.writeFileSync('lib/solfeo/voice-map.json',JSON.stringify({phrases,consonants},null,2)+'\n')
