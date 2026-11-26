// Local, deterministic quiz media. Run: node --experimental-strip-types scripts/solfeo/build-interval-practice-media.mjs
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {lessonNote} from '../../lib/solfeo/notes.ts'
const dir='public/local-course-assets/solfeo/intervalos-33';mkdirSync(dir,{recursive:true})
const clips={
 'second-major':{notes:['D4','E4']},'third-down':{notes:['G4','E4']},'fifth':{notes:['D4','A4']},
 'sixth':{notes:['C5','E4']},'octave':{notes:['F4','F5']},'harmonic':{notes:['F4','A4'],together:true},
}
const manifest={}
for(const [id,{notes,together}] of Object.entries(clips)){
 const sampleRate=24000,duration=together?3.4:6.4,n=Math.ceil(sampleRate*duration),pcm=Buffer.alloc(n*2)
 const freqs=notes.map(p=>lessonNote(p).frequency)
 for(let i=0;i<n;i++){
  const t=i/sampleRate;let sample=0
  freqs.forEach((f,j)=>{const age=t-.15-(together?0:j*3),len=3;if(age>=0&&age<len){const env=Math.min(1,age/.025,(len-age)/.12);sample+=.22/(together?2:1)*env*(Math.sin(2*Math.PI*f*age)+.16*Math.sin(4*Math.PI*f*age))}})
  pcm.writeInt16LE(Math.round(sample*32767),i*2)
 }
 const h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(36+pcm.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(sampleRate,24);h.writeUInt32LE(sampleRate*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40)
 writeFileSync(`${dir}/${id}.wav`,Buffer.concat([h,pcm]));manifest[id]={notes,frequencies:freqs,together:!!together,duration,sampleRate,bpm:80,meter:"4/4",beatsPerNote:4}
}
const clef=readFileSync('components/solfeo/treble-clef-path.ts','utf8').match(/TREBLE_CLEF_PATH='([^']+)'/)[1]
const y=p=>160-('CDEFGAB'.indexOf(p[0])+(Number(p.at(-1))-4)*7)*10
for(const [id,notes] of Object.entries({first:['F4','F#4'],second:['E4','F4'],fourth:['F4','B4'],seventh:['F4','E5']})){
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 240" fill="none" stroke="#232323">'
 for(const yy of [60,80,100,120,140])svg+=`<line x1="25" x2="625" y1="${yy}" y2="${yy}"/>`
 svg+=`<path d="${clef}" transform="translate(-125 -40) scale(.666667)" stroke-width="4"/>`
 svg+='<g stroke="none" fill="#232323" font-family="serif" font-weight="bold" font-size="42" text-anchor="middle"><text x="110" y="96">4</text><text x="110" y="136">4</text></g><line x1="365" x2="365" y1="60" y2="140"/>'
 notes.forEach((p,i)=>{const x=245+i*240,yy=y(p);if(p.includes('#'))svg+=`<text x="${x-38}" y="${yy+10}" stroke="none" fill="#232323" font-size="34">♯</text>`;svg+=`<ellipse cx="${x}" cy="${yy}" rx="13" ry="8" stroke-width="3"/>`})
 svg+='<line x1="618" x2="618" y1="60" y2="140"/><line x1="625" x2="625" y1="60" y2="140" stroke-width="3"/></svg>'
 writeFileSync(`${dir}/${id}.svg`,svg)
}
let piano='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260"><rect width="800" height="260" rx="14" fill="#171717"/>'
const white=['C4','D4','E4','F4','G4','A4','B4','C5'],names=['Do / C','Re / D','Mi / E','Fa / F','Sol / G','La / A','Si / B','Do / C']
white.forEach((p,i)=>{const x=20+i*95;piano+=`<rect x="${x}" y="15" width="95" height="220" rx="5" fill="${['F4','A4'].includes(p)?'#f6b65c':'#fffaf1'}" stroke="#555" stroke-width="2"/><text x="${x+47}" y="210" text-anchor="middle" fill="#232323" font-family="Arial,sans-serif" font-size="17">${names[i]}</text>`})
for(const i of [1,2,4,5,6])piano+=`<rect x="${20+i*95-27}" y="15" width="54" height="135" rx="5" fill="#191c22" stroke="#555" stroke-width="2"/>`
writeFileSync(`${dir}/piano-third.svg`,piano+'</svg>')
writeFileSync(`${dir}/manifest.json`,JSON.stringify(manifest,null,2)+'\n')

writeFileSync('lib/solfeo/interval-audio-manifest.json',JSON.stringify(manifest,null,2)+'\n')
