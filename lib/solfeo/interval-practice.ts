import {INTERVAL_FAMILIES,type IntervalExample} from './interval-examples'
export type IntervalPracticeGroup={title:[string,string];items:IntervalExample[]}
const example=(id:string,lower:string,upper:string):IntervalExample=>({...Object.values(INTERVAL_FAMILIES).flat().find(i=>i.id===id)!,lower,upper})
export const INTERVAL_PRACTICE:IntervalPracticeGroup[]=[
 {title:['Unísono, primeras y segundas menores','Unison, primes and minor seconds'],items:[example('P1','G4','G4'),example('A1','F4','F#4'),example('A1','G4','G#4'),example('m2','E4','F4'),example('m2','B4','C5')]},
 {title:['Segundas mayores y primeras terceras','Major seconds and first thirds'],items:[example('M2','D4','E4'),example('M2','F4','G4'),example('m3','D4','F4'),example('M3','F4','A4')]},
 {title:['Terceras y cuartas justas','Thirds and perfect fourths'],items:[example('m3','E4','G4'),example('M3','G4','B4'),example('P4','D4','G4'),example('P4','E4','A4')]},
 {title:['Cuartas disminuidas y aumentadas','Diminished and augmented fourths'],items:[example('d4','D4','Gb4'),example('A4','F4','B4'),example('d4','E4','Ab4'),example('A4','G4','C#5')]},
 {title:['Quintas: justa, disminuida y aumentada','Fifths: perfect, diminished and augmented'],items:[example('P5','D4','A4'),example('d5','B4','F5'),example('A5','F4','C#5'),example('P5','E4','B4')]},
 {title:['Quintas alteradas y sextas','Altered fifths and sixths'],items:[example('d5','E4','Bb4'),example('A5','G4','D#5'),example('m6','E4','C5'),example('M6','F4','D5')]},
 {title:['Sextas y séptimas','Sixths and sevenths'],items:[example('m6','A4','F5'),example('M6','G4','E5'),example('m7','D4','C5'),example('M7','F4','E5')]},
 {title:['Séptimas y octava justa','Sevenths and perfect octave'],items:[example('m7','E4','D5'),example('M7','G4','F#5'),example('P8','F4','F5')]},
]
