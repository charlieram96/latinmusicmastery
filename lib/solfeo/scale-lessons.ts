import {transpose} from '@tonaljs/note'
import {flatOrder,sharpOrder,majorScale,practiceNoteName} from './key-signature-routines'

// The two editions share the same engraved plates. Keep the book's exact
// spellings (including C-flat and B-sharp) even for enharmonic piano keys.
function lesson(number:number,signature:number,tonic:string,majorDegrees:string,major:string,majorChords:string,
 minorDegrees:string,natural:string,harmonic:string,melodic:string,minorChords:string){
 const majorNotes=majorScale(tonic,signature).map(pitchClass)
 const minorNotes=[...majorNotes.slice(5,7),...majorNotes.slice(0,6)]
 const signs=(signature>0?sharpOrder:flatOrder).slice(0,Math.abs(signature)).map(p=>p+(signature>0?'#':'b'))
 return {number,signature,majorDegrees,major,majorChords,minorDegrees,natural,harmonic,melodic,minorChords,
  majorNotes,minorNotes,signs,raisedSix:transpose(minorNotes[5],'1A'),leading:transpose(minorNotes[6],'1A')}
}
export const scaleLessons=[
 lesson(1,0,'C','f871c03c1e8f3014','d90891a924269505','be6eb29258164476','dfa2f28dacbdd615','71a50fec418adbf7','6fd3f1801f510188','fca6808b43822591','f766cd70721dc721'),
 lesson(20,1,'G','57dab105bd7038e7','b59b3ad62a5b1a5c','ad0387780e02c39b','d6267c1b4fd2d07c','336deb049aec063e','f0570cf173e1b659','8f73a1d5384f43db','99fe64c378b92ee0'),
 lesson(21,2,'D','1456518a70e32277','e6fbab627515f004','a22c8834bcdf52bb','ff03bdf7817dcd23','f2cefd03aed8d74b','79cced1617fee3cc','0fde32c7908c667d','c0f557258cc73707'),
 lesson(22,3,'A','fb84fe19c4b6a717','8f4048d88104b56b','b4e2b440ead52fd7','842d0893437bfde5','e5354b04a23d0fa7','832128136111a047','dfdc8caf3e58ece1','9da1709d944bb4a7'),
 lesson(23,4,'E','d303faff2623391a','e2404eed65f6e1bb','9cc0e5be8b4fd1ef','160b039f287808fb','f5dcf3ac937bcaa9','07583ab35686d3f4','76361fed53831a87','41b4688b9bee19fb'),
 lesson(24,5,'B','56eca01d145ad0c8','59e0e3c33d1b9491','51c71b0f7a3e61f9','61b819f3fbc8c0c6','1ef7156a52687013','13a05298a8f594f4','d4789638e35f3877','f06c5cfb7ef8a6b7'),
 lesson(25,6,'F','92bf99308b08fbb1','7749cf0c643da338','747adac245ee9742','8cc33452a328b674','690505d673921bdb','626138160cbbf632','893d09a43d3b8b2e','3c01c2b64fea9630'),
 lesson(26,7,'C','9a318b572aa92138','2873f460707cda83','85f22bf851a2ca2e','266a1ab35174a20a','3a4342b6711e7f15','965105276ab571a7','d9944a3f136e3df7','487d5a0e19eab61c'),
 lesson(27,-1,'F','93d02d3de694a3c4','74855266d186412f','e846c109071e1bfd','773c721bb2e671a0','d27964c17c964742','4707dc266e3cc703','71dfd0c1117aa4f9','b6df71b514732a10'),
 lesson(28,-2,'B','14bc2d9fc90bbbb5','43d8a6b7dc3d3eed','cbca3524eee1894f','11a44c4012150def','26b24fca73fb4443','46f6d35f1b9d4ea9','f58766aed9d573f9','bbd9f5aab44cb5a2'),
 lesson(29,-3,'E','c313d53fb74d6f54','5c00b8da8056a2d0','fdf5646d7ff8a732','d150f1b3bd761f77','9b3ce2f41d26ebc6','7b64f67cda6b98ce','c18bb5cd20625b41','0598a3f33c7a96b9'),
 lesson(30,-4,'A','c1125f98ac84b285','85c486716cdabef1','b707d4c7088e4594','f7767a9856c252c6','61c82b7eef78436c','53ee561d2a0bd4b7','960348737797c535','6c5ff808ba1a7c46'),
 lesson(31,-5,'D','794cd88e81482b4f','1ec30ca3685f20a3','d7bf63b218b37845','5de0ab0b4869b54d','6b64e96d673a0573','d2db35c89c9da4d5','1f6af1f9998dc1a2','012d5f48ac35e0ed'),
 lesson(32,-6,'G','c95ddc452fcb86f5','8d6b9893ce633320','1cdb1d3b8b2e71ae','1e45fe5154f2bb09','959f88a47124557b','81a7b28d28e38428','b15ff088ea84f425','fbe1cd5f400bf761'),
 lesson(33,-7,'C','5cf3b504319bbda0','99ea4b88eb93ea6a','e9ca521117920301','d46020b8f8d835ac','39cb1b16d0acdc8a','d9dd29af093dc962','c11fb0ab82951fb1','1c0877d7e2a07475'),
]
export type ScaleLesson=typeof scaleLessons[number]
const plates=new Map<string,ScaleLesson>()
for(const k of scaleLessons){
 for(const id of [k.majorDegrees,k.major,k.majorChords,k.minorDegrees,k.natural,k.harmonic,k.melodic,k.minorChords,
  k.harmonic+'-degrees',k.melodic+'-degrees'])plates.set(id,k)
}
export const scaleFor=(id?:string)=>id?plates.get(id):undefined
export function pitchClass(pitch:string){return pitch.replace(/n?-?\d+$/,'')}
export const noteLabel=(pitch:string,es:boolean)=>practiceNoteName(pitchClass(pitch),es)
export function signatureLabel(k:ScaleLesson,es:boolean){
 return k.signs.length?k.signs.map(p=>noteLabel(p,es)).join(' · '):es?'sin sostenidos ni bemoles':'no sharps or flats'
}
export function accidentalGlyph(pitch:string){
 const sign=pitchClass(pitch).slice(1)
 return ({'#':'\uE262','##':'\uE263',b:'\uE260',bb:'\uE264'} as Record<string,string>)[sign]??'\uE261'
}
export function localSign(pitch:string,k:ScaleLesson){
 const inherited=k.signs.find(p=>p[0]===pitch[0])??pitch[0]
 return pitchClass(pitch)===inherited?'':accidentalGlyph(pitch)
}

// Rhythmic practice plates live alongside the two degree models in the book.
export function practiceScale(vectors:Record<string,unknown>){
 return scaleLessons.find(k=>k.majorDegrees in vectors&&k.minorDegrees in vectors)
}
