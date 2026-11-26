// Named-note spelling is preserved through octave crossings and double accidentals.
const {transpose,get}=require('@tonaljs/note');
const fs=require('node:fs');
const roots=['C4','G4','D4','A3','E4','B3','F#4','C#4','F4','Bb3','Eb4','Ab3','Db4','Gb3','Cb4'];
const scales={major:['1P','2M','3M','4P','5P','6M','7M','8P'],natural:['1P','2M','3m','4P','5P','6m','7m','8P'],harmonic:['1P','2M','3m','4P','5P','6m','7M','8P'],melodic:['1P','2M','3m','4P','5P','6M','7M','8P']};
// Treble reading floor: A3 (including Ab3). Shift complete models, never isolated notes.
const readableRoot=n=>{while(get(n).oct*7+'CDEFGAB'.indexOf(get(n).letter)<3*7+5)n=transpose(n,'8P');return n;};
const data=roots.map((authoredRoot,index)=>{const root=readableRoot(authoredRoot);const baseMinor=transpose(root,'-3m');const minor=readableRoot(['F#3','G#3','G3','F3'].includes(baseMinor)?transpose(baseMinor,'8P'):baseMinor);const notes={};for(const [form,ints] of Object.entries(scales))notes[form]=ints.map(i=>transpose(form==='major'?root:minor,i));
// Arpeggios have their own lower register; scale registers remain independent.
const chordRoot=n=>{const degree=p=>get(p).oct*7+'CDEFGAB'.indexOf(get(p).letter);while(degree(n)<25)n=transpose(n,'8P');while(degree(n)-7>=25)n=transpose(n,'-8P');return n;};
const chordRoots=[root,transpose(root,'-4P'),minor,transpose(minor,'5P')].map(chordRoot);
const chords=chordRoots.map((r,i)=>(i%2?['1P','3M','5P','7m']:['1P',i===2?'3m':'3M','5P','8P']).map(v=>transpose(r,v)));
const sourcePitches=[...Object.values(notes).flat(),...chords.flat()];
const pitches=Object.fromEntries(sourcePitches.flatMap(n=>[transpose(n,'-8P'),n,transpose(n,'8P'),transpose(n,'15P')]).map(n=>{const p=get(n);if(p.empty||p.freq===null)throw Error(n);return[n,{midi:p.midi,frequency:p.freq}]}));
return {root,minor,index,fifths:index<8?index:7-index,notes,chords,pitches};});
process.stdout.write(JSON.stringify(data));
