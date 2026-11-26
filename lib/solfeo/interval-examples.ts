import {lessonNote} from './notes'
export type IntervalExample={id:string;es:string;en:string;upper:string;lower?:string;semitones:number;number:number}
export const INTERVAL_FAMILIES:Record<string,IntervalExample[]>={
 firsts:[{id:'A1',es:'Primera aumentada',en:'Augmented prime',upper:'C#4',semitones:1,number:1}],
 seconds:[{id:'m2',es:'Segunda menor',en:'Minor second',upper:'Db4',semitones:1,number:2},{id:'M2',es:'Segunda mayor',en:'Major second',upper:'D4',semitones:2,number:2}],
 thirds:[{id:'m3',es:'Tercera menor',en:'Minor third',upper:'Eb4',semitones:3,number:3},{id:'M3',es:'Tercera mayor',en:'Major third',upper:'E4',semitones:4,number:3}],
 fourths:[{id:'P4',es:'Cuarta justa',en:'Perfect fourth',upper:'F4',semitones:5,number:4},{id:'d4',es:'Cuarta disminuida',en:'Diminished fourth',upper:'Fb4',semitones:4,number:4},{id:'A4',es:'Cuarta aumentada (tritono)',en:'Augmented fourth (tritone)',lower:'F4',upper:'B4',semitones:6,number:4}],
 fifths:[{id:'P5',es:'Quinta justa',en:'Perfect fifth',upper:'G4',semitones:7,number:5},{id:'d5',es:'Quinta disminuida',en:'Diminished fifth',upper:'Gb4',semitones:6,number:5},{id:'A5',es:'Quinta aumentada',en:'Augmented fifth',upper:'G#4',semitones:8,number:5}],
 sixths:[{id:'m6',es:'Sexta menor',en:'Minor sixth',upper:'Ab4',semitones:8,number:6},{id:'M6',es:'Sexta mayor',en:'Major sixth',upper:'A4',semitones:9,number:6}],
 sevenths:[{id:'m7',es:'Séptima menor',en:'Minor seventh',upper:'Bb4',semitones:10,number:7},{id:'M7',es:'Séptima mayor',en:'Major seventh',upper:'B4',semitones:11,number:7}],
 octaves:[{id:'P8',es:'Octava justa',en:'Perfect octave',upper:'C5',semitones:12,number:8},{id:'P1',es:'Unísono · misma altura',en:'Unison · same pitch',upper:'C4',semitones:0,number:1}],
}
export const CHROMATIC_KEYS=['C4','C#4','D4','D#4','E4','F4','F#4','G4','G#4','A4','Bb4','B4','C5']
export const KEY_CENTERS=[50,100,150,200,250,350,400,450,500,550,600,650,750]
export function intervalStaffY(pitch:string){const m=/^([A-G])[#b]*(\d)$/.exec(pitch);if(!m)throw new Error('Invalid staff pitch');const steps='CDEFGAB'.indexOf(m[1])+(Number(m[2])-4)*7;return 160-steps*10}
export function intervalLabel(pitch:string,es:boolean){return (es?({C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'} as Record<string,string>)[pitch[0]]:pitch[0])+pitch.slice(1).replaceAll('#','♯').replaceAll('b','♭')}
export function intervalDistance(n:number,es:boolean){const t=Math.floor(n/2),s=n%2;return n===0?(es?'0 semitonos':'0 semitones'):[t?`${t} ${es?(t===1?'tono':'tonos'):(t===1?'whole step':'whole steps')}`:'',s?(es?'1 semitono':'1 half step'):''].filter(Boolean).join(' + ')}
export function intervalFrequencies(example:IntervalExample){return [example.lower??'C4',example.upper].map(p=>lessonNote(p).frequency)}

// Classify the written adjacent notes, not just their sounding distance.
export function intervalChromaticPath(example:IntervalExample){
 const lower=example.lower??'C4',base=lessonNote(lower).midi
 const names=['C','C#','D','D#','E','F','F#','G','G#','A','Bb','B']
 const path=Array.from({length:example.semitones+1},(_,i)=>names[(base+i)%12]+(Math.floor((base+i)/12)-1))
 path[0]=lower;path[path.length-1]=example.upper
 // Preserve consecutive letter names at enharmonic endpoints (e.g. G# to Bbb -> Ab to Bbb).
 const letters='CDEFGAB'
 for(let i=path.length-2;i>0;i--){
  const next=letters.indexOf(path[i+1][0]),current=letters.indexOf(path[i][0])
  if((next-current+7)%7>1){
   const letter=letters[(next+6)%7],midi=base+i
   const octave=Math.floor(midi/12)-1
   for(const oct of [octave-1,octave,octave+1]){
    const delta=midi-lessonNote(letter+oct).midi
    if(Math.abs(delta)<=2){path[i]=letter+(delta>0?'#'.repeat(delta):'b'.repeat(-delta))+oct;break}
   }
  }
 }
 return path
}
export function intervalSemitoneSteps(example:IntervalExample,descending=false){
 const path=intervalChromaticPath(example)
 const steps=path.slice(1).map((to,i)=>({from:path[i],to,chromatic:path[i][0]===to[0]}))
 return descending?steps.reverse().map(step=>({...step,from:step.to,to:step.from})):steps
}

/** Piano geometry derives from sounding pitch, while labels retain written spelling. */
export function intervalKeyboard(example:IntervalExample){
 const low=lessonNote(example.lower??'C4').midi,high=lessonNote(example.upper).midi
 // Keep eight white keys visible, shifting the window across octave crossings
 // instead of squeezing two octaves into the same display width.
 const isBlack=(midi:number)=>[1,3,6,8,10].includes(midi%12)
 let start=Math.floor(low/12)*12,last=start+12
 while(high>last){
  do{last++}while(isBlack(last))
  let candidate=start+1
  while(isBlack(candidate))candidate++
  if(candidate<=low)start=candidate
 }
 const names=['C','C#','D','D#','E','F','F#','G','G#','A','Bb','B']
 const absoluteX=(midi:number)=>KEY_CENTERS[midi%12]+Math.floor(midi/12)*700
 return Array.from({length:last-start+1},(_,i)=>{
  const midi=start+i,pc=midi%12
  return {pitch:names[pc]+(Math.floor(midi/12)-1),midi,black:isBlack(midi),x:absoluteX(midi)-absoluteX(start)+50}
 })
}
