import {lessonNote} from './notes'
/** Shared practice models. Written pitches retain their octave and spelling. */
export type KeyRoutine={title:[string,string];notes:string[];signature:number;instruction?:[string,string];vector?:string}
const letters='CDEFGAB'
export const sharpOrder=['F','C','G','D','A','E','B']
export const flatOrder=['B','E','A','D','G','C','F']
export function majorScale(tonic:string,signature:number):string[]{
 const first=letters.indexOf(tonic[0]);const altered=(signature>0?sharpOrder:flatOrder).slice(0,Math.abs(signature))
 return Array.from({length:8},(_,i)=>{const step=first+i;const letter=letters[step%7];return `${letter}${altered.includes(letter)?signature>0?'#':'b':''}${4+Math.floor(step/7)}`})
}
const scale=(es:string,en:string,tonic:string,signature:number):KeyRoutine=>({title:[`${es} mayor`,`${en} major`],notes:majorScale(tonic,signature),signature})
export const keyRoutineGroups:Record<string,KeyRoutine[]>={
 'sharps-a':[scale('Do','C','C',0),scale('Sol','G','G',1),scale('Re','D','D',2),scale('La','A','A',3)],
 'sharps-b':[scale('Mi','E','E',4),scale('Si','B','B',5),scale('Fa sostenido','F sharp','F',6),scale('Do sostenido','C sharp','C',7)],
 'flats-a':[scale('Do','C','C',0),scale('Fa','F','F',-1),scale('Si bemol','B flat','B',-2),scale('Mi bemol','E flat','E',-3)],
 'flats-b':[scale('La bemol','A flat','A',-4),scale('Re bemol','D flat','D',-5),scale('Sol bemol','G flat','G',-6),scale('Do bemol','C flat','C',-7)],
 accidentals:[
 {title:['Fa natural → Fa sostenido → Fa natural','F natural → F sharp → F natural'],signature:0,notes:['F4','F#4','Fn4']},
 {title:['Si natural → Si bemol → Si natural','B natural → B flat → B natural'],signature:0,notes:['B4','Bb4','Bn4']},
 {title:['La mayor: cancela Sol♯ y recupera la armadura','A major: cancel G♯ and restore the signature'],signature:3,notes:['G#4','Gn4','G#4'],instruction:['El becuadro cancela Sol♯ dentro de su compás. En el siguiente compás vuelve Sol♯.','The natural cancels G♯ within its measure. G♯ returns in the next measure.']},
 {title:['Fa mayor: cancela Si♭ y recupera la armadura','F major: cancel B♭ and restore the signature'],signature:-1,notes:['Bb4','Bn4','Bb4'],instruction:['El becuadro cancela Si♭ dentro de su compás. En el siguiente compás vuelve Si♭.','The natural cancels B♭ within its measure. B♭ returns in the next measure.']}
 ],
 doubles:[
 {title:['Sube por semitonos cromáticos','Rise in chromatic semitones'],signature:0,notes:['F4','F#4','F##4'],vector:'m03-c02-double-sharp-steps'},
 {title:['Doble sostenido con armadura','Double sharp with a key signature'],signature:1,notes:['F#4','F##4','F#4'],vector:'m03-c02-double-sharp-signature'},
 {title:['Baja por semitonos cromáticos','Descend in chromatic semitones'],signature:0,notes:['B4','Bb4','Bbb4'],vector:'m03-c02-double-flat-steps'},
 {title:['Doble bemol con armadura','Double flat with a key signature'],signature:-1,notes:['Bb4','Bbb4','Bb4'],vector:'m03-c02-double-flat-signature'}
 ],
 enharmonic:[
 {title:['Fa doble sostenido y Sol natural','F double sharp and G natural'],signature:0,notes:['F##4','G4'],vector:'m03-c02-enharmonic-sharp'},
 {title:['Si doble bemol y La natural','B double flat and A natural'],signature:0,notes:['Bbb4','A4'],vector:'m03-c02-enharmonic-flat'},
 {title:['Do sostenido y Re bemol','C sharp and D flat'],signature:0,notes:['C#4','Db4']},
 {title:['Mi sostenido y Fa natural','E sharp and F natural'],signature:0,notes:['E#4','F4']}
 ]
}
export function staffStep(pitch:string){const match=pitch.match(/^([A-G])(?:#{1,2}|b{1,2}|n)?(-?\d+)$/);if(!match)throw Error(`Invalid staff pitch: ${pitch}`);return Number(match[2])*7+letters.indexOf(match[1])}
export function practiceNoteName(p:string,es:boolean){return p.replace(/^([A-G])/,l=>es?({C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'}[l]??l):l).replace('##','𝄪').replace('bb','𝄫').replace('#','♯').replace('b','♭').replace('n','♮')}

/** Two complete eight-note phrases; repeat the upper tonic to start descending. */
export function majorScaleDirections(notes:string[]){
 return [notes,[...notes].reverse()].map((pitches,direction)=>({
  pitches,
  degrees:direction?['VIII','VII','VI','V','IV','III','II','I']:['I','II','III','IV','V','VI','VII','VIII'],
  intervals:pitches.slice(1).map((pitch,i)=>{
   const distance=Math.abs(lessonNote(pitch).midi-lessonNote(pitches[i]).midi)
   if(distance!==1&&distance!==2)throw Error('Major scale steps must be tones or semitones')
   return distance===1?'ST':'T'
  }),
 }))
}
