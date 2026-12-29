import {upStemTremolo} from './tremolo-strokes'
import {MANUAL_STAFF_MARGIN,MANUAL_STAFF_WIDTH,MANUAL_STEM_OFFSET} from './staff-display'
import type {WritingStroke} from './rhythm-writing'
import type {TracePoint} from './trace-guide'
export type TraceModel={id:string;title:[string,string];tip:[string,string];strokes:WritingStroke[];notes:{x:number;y:number;stem?:'up'|'down';stemTop?:number;open?:boolean}[];bars:number[];meter?:string;signature?:boolean;width:number}
const stroke=(points:TracePoint[],width=2.6):WritingStroke=>{const out:TracePoint[]=[points[0]];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)));for(let j=1;j<=n;j++)out.push({x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n})}return {points:out,width,part:'flag'}}
export const traceLine=(...n:number[])=>stroke(Array.from({length:n.length/2},(_,i)=>({x:n[i*2],y:n[i*2+1]})))
const line=traceLine
const curve=(x:number,y:number,x2:number,y2:number,cx:number,cy:number)=>stroke(Array.from({length:81},(_,i)=>{const t=i/80,u=1-t;return {x:u*u*x+2*u*t*cx+t*t*x2,y:u*u*y+2*u*t*cy+t*t*y2}}))
const oval=(x:number,y:number,rx=5,ry=3)=>stroke(Array.from({length:65},(_,i)=>({x:x+rx*Math.cos(i*Math.PI/32),y:y+ry*Math.sin(i*Math.PI/32)})))
// Single centre-line handwriting, never the inner/outer contours of a font glyph.
const letters:Record<string,number[][]>={
 D:[[0,0,0,10],[0,0,4,0,7,3,7,7,4,10,0,10]],C:[[7,1,4,0,1,2,0,5,1,8,4,10,7,9]],S:[[7,1,4,0,1,1,0,3,2,5,5,5,7,7,6,9,3,10,0,9]],F:[[0,10,0,0,7,0],[0,5,5,5]],T:[[0,0,8,0],[4,0,4,10]],

 a:[[0,6,2,4,5,4,6,6,6,10,2,10,0,8,0,6],[6,4,6,10]],b:[[0,0,0,10],[0,5,3,4,6,6,6,8,3,10,0,9]],c:[[6,5,3,4,0,6,0,8,3,10,6,9]],d:[[6,0,6,10],[6,5,3,4,0,6,0,8,3,10,6,9]],e:[[0,7,6,7,5,4,2,4,0,6,0,8,3,10,6,9]],f:[[6,0,3,0,2,2,2,12],[0,5,5,5]],g:[[6,5,3,4,0,6,0,8,3,10,6,9],[6,4,6,12,4,14,1,13]],h:[[0,0,0,10],[0,6,3,4,6,5,6,10]],i:[[3,4,3,10],[3,0,3,1]],j:[[4,4,4,12,2,14,0,12],[4,0,4,1]],k:[[0,0,0,10],[6,4,0,7,6,10]],l:[[2,0,2,9,5,10]],m:[[0,10,0,4,3,4,3,10],[3,5,6,4,8,5,8,10]],n:[[0,10,0,4],[0,6,3,4,6,5,6,10]],o:[[3,4,0,5,0,9,3,10,6,9,6,5,3,4]],p:[[0,4,0,14],[0,5,3,4,6,6,6,8,3,10,0,9]],q:[[6,4,6,14],[6,5,3,4,0,6,0,8,3,10,6,9]],r:[[0,10,0,4],[0,6,3,4,6,5]],s:[[6,5,3,4,0,5,1,7,5,8,6,9,3,10,0,9]],t:[[2,1,2,9,5,10],[0,4,6,4]],u:[[0,4,0,9,3,10,6,8],[6,4,6,10]],v:[[0,4,3,10,6,4]],w:[[0,4,2,10,4,6,6,10,8,4]],x:[[0,4,6,10],[6,4,0,10]],y:[[0,4,3,10],[6,4,2,14]],z:[[0,4,6,4,0,10,6,10]],
 '1':[[1,2,3,0,3,10]],'2':[[0,2,2,0,5,0,6,2,0,10,6,10]],'3':[[0,0,6,0,3,5,6,6,6,9,3,10,0,9]],'4':[[5,10,5,0,0,7,7,7]],'5':[[6,0,0,0,0,5,5,5,6,8,4,10,0,10]],'6':[[6,0,2,0,0,4,0,9,3,10,6,8,5,5,0,5]],'7':[[0,0,6,0,2,10]],'8':[[3,5,0,3,1,0,5,0,6,3,3,5,0,7,1,10,5,10,6,7,3,5]],'9':[[6,5,1,5,0,2,2,0,5,0,6,3,6,9,3,10]],'0':[[3,0,0,2,0,8,3,10,6,8,6,2,3,0]],',':[[3,9,2,12,1,13]],'.':[[2,10,2.4,10]],'-':[[0,6,6,6]],'/':[[0,10,6,0]]}
export function traceWord(word:string,x=85,y=178,size=2){let at=x;const result:WritingStroke[]=[];for(const char of word){if(char===' '){at+=size*5;continue}for(const path of letters[char]??letters[char.toLowerCase()]??[])result.push(line(...path.map((n,i)=>(i%2?y:at)+n*size)));at+=size*(char==='m'||char==='w'?10:8)}return result}
// Use the same 12 px staff space, note anchors and reading width as lesson 2.6.
// Keep text, accidental and ornament outlines at native scale. Only the distances
// between their anchors change with the space available for each measure.
const divider=551
const defaults:TraceModel['notes']=[
 {x:176,y:128},{x:282,y:116},{x:388,y:104,stem:'down'},{x:494,y:116},
 {x:647,y:128,open:true},{x:839,y:140,open:true},
]
function base(id:string,title:TraceModel['title'],tip:TraceModel['tip'],strokes:WritingStroke[],
 notes=defaults,bars=[divider],meter='4/4'):TraceModel{
 return {id,title,tip,strokes,notes,bars,meter,width:MANUAL_STAFF_WIDTH}
}
// Preserve the same number of guide points across resizes so a partial stroke
// can continue at the same point after rotating a phone.
export function fitTieStaff(model:TraceModel,available:number):TraceModel{
 if(available>=model.width||!['tie-within','tie-across'].includes(model.id))return model
 const width=Math.max(260,available)
 const [first,last]=model.notes
 const x1=Math.round(120+(width-168)*.26),x2=Math.round(120+(width-168)*.78)
 const ratio=(x2-x1)/(last.x-first.x)
 return {...model,width,notes:[{...first,x:x1},{...last,x:x2}],
  bars:model.bars.map(()=>(x1+x2)/2),
  strokes:model.strokes.map(st=>({...st,points:st.points.map(({x,y})=>({
   x:x1+(x-first.x)*ratio,y:151+(y-151)*Math.min(1,Math.sqrt(ratio))
  }))}))}
}
function tieModel(across:boolean):TraceModel{
 // Both examples sustain middle C for four quarter-note beats. In the second,
 // the same two halves occupy two complete 2/4 bars.
 const x1=328,x2=732,mid=(x1+x2)/2
 return base(across?'tie-across':'tie-within',
  across?['Ligadura entre compases','Tie across bars']:['Ligadura en el mismo compás','Tie within a bar'],
  across?['En 2/4, cada blanca ocupa un compás completo. Une los dos Do4 y sostén el sonido durante cuatro tiempos sin repetir el ataque.',
   'In 2/4, each half note fills one bar. Tie the two C4s and hold the sound for four beats without a second attack.']:
   ['En 4/4, dos blancas completan el compás. Une los dos Do4 y sostén el sonido durante cuatro tiempos sin repetir el ataque.',
   'In 4/4, two half notes fill the bar. Tie the two C4s and hold the sound for four beats without a second attack.'],
  [curve(x1,151,x2,151,mid,187)],[{x:x1,y:140,open:true},{x:x2,y:140,open:true}],across?[mid]:[],across?'2/4':'4/4')
}
export function accidental(kind:string,x:number,y:number):WritingStroke[]{switch(kind){case'sharp':return[line(x-4,y-18,x-4,y+17),line(x+4,y-21,x+4,y+14),line(x-9,y-5,x+10,y-10),line(x-9,y+6,x+10,y+1)];case'flat':return[line(x-5,y-25,x-5,y+8),curve(x-5,y-2,x-5,y+8,x+16,y-14)];case'natural':return[line(x-5,y-22,x-5,y+6,x+5,y+2),line(x+5,y+20,x+5,y-8,x-5,y-4)];case'double-sharp':return[line(x-7,y-7,x+7,y+7),line(x+7,y-7,x-7,y+7)];default:return[...accidental('flat',x-6,y),...accidental('flat',x+5,y)]}}
const wave=(x:number,y:number,length:number,vertical=false)=>stroke(Array.from({length:101},(_,i)=>({x:x+(vertical?Math.sin(i/100*Math.PI*10)*3:i/100*length),y:y+(vertical?i/100*length:Math.sin(i/100*Math.PI*6)*3)})))
// In 5.1 both spellings use the same notes. Each group fills beat one,
// followed by a half note. The final quarter and half also total three beats.
function groupingModel(id:string):TraceModel{
 const separate=id.startsWith('flag')
 const eighths=id.endsWith('1')
 const notes:TraceModel['notes']=[]
 const strokes:WritingStroke[]=[]
 const bars:number[]=[]
 const offsets=eighths?[0,96]:[0,48,96,144]
 let start=MANUAL_STAFF_MARGIN+130
 for(const y of [128,104]){
  const top=y-42
  const group=offsets.map(dx=>({x:start+dx,y,stemTop:top}))
  const last=group[group.length-1].x
  notes.push(...group,{x:start+192,y:116,open:true,stemTop:74})
  if(separate){
   for(const {x} of group){
    for(const dy of eighths?[0]:[0,7]){
     const tip=top+dy
     const stem=x+MANUAL_STEM_OFFSET
     strokes.push(curve(stem,tip,stem+7,tip+25,stem+21,tip+13))
    }
   }
  }else{
   for(const dy of eighths?[0]:[0,7]){
    strokes.push({...line(start+MANUAL_STEM_OFFSET,top+dy,last+MANUAL_STEM_OFFSET,top+dy),width:3.6})
   }
  }
  const bar=start+250
  bars.push(bar)
  start=bar+46
 }
 const end=bars[1]
 const remaining=MANUAL_STAFF_WIDTH-MANUAL_STAFF_MARGIN-6-end
 notes.push({x:end+remaining*.23,y:128,stemTop:86},{x:end+remaining*.64,y:140,open:true,stemTop:98})
 const title:TraceModel['title']=separate
  ? [`Corchetes separados · ${eighths?'corcheas':'semicorcheas'}`,`Separate flags · ${eighths?'eighths':'sixteenths'}`]
  : [eighths?'Barras de corcheas':'Barras de semicorcheas',eighths?'Eighth-note beams':'Sixteenth-note beams']
 const tip:TraceModel['tip']=separate
  ? [`Traza ${eighths?'un corchete':'dos corchetes'} en cada plica de Mi y de Si. Empieza en la punta de la plica y sigue las guías.`,`Draw ${eighths?'one flag':'two flags'} on each E and B stem. Start at the tip of the stem and follow the guides.`]
  : [`Une las ${eighths?'dos corcheas con una barra':'cuatro semicorcheas con dos barras'}. Cada grupo ocupa un tiempo.`,`Join the ${eighths?'two eighth notes with one beam':'four sixteenth notes with two beams'}. Each group fills one beat.`]
 return {id,title,tip,strokes,notes,bars,meter:'3/4',width:MANUAL_STAFF_WIDTH}
}
export function symbolModel(id:string):TraceModel{
 const basicTip:[string,string]=['Sigue el modelo gris desde el punto naranja. Conserva la posición del signo respecto a las notas.','Follow the grey guide from the orange dot. Keep the marking aligned with its notes.']
 if(['sharp','flat','natural','double-sharp','double-flat'].includes(id))return base(id,[{'sharp':'Sostenido','flat':'Bemol','natural':'Becuadro','double-sharp':'Doble sostenido','double-flat':'Doble bemol'}[id]!,{'sharp':'Sharp','flat':'Flat','natural':'Natural','double-sharp':'Double sharp','double-flat':'Double flat'}[id]!],['Traza la alteración antes de la nota, centrada en su altura.','Trace the accidental before its note, centred on its pitch.'],accidental(id,202,128),[{x:230,y:128},{x:434,y:116},{x:738,y:140,open:true}],[])
 if(id==='sharp-order'||id==='flat-order'){const sharp=id==='sharp-order',ys=sharp?[80,98,74,92,110,86,104]:[104,86,110,92,116,98,122];return {...base(id,[sharp?'Orden de sostenidos: fa–do–sol–re–la–mi–si':'Orden de bemoles: si–mi–la–re–sol–do–fa',sharp?'Sharp order: F–C–G–D–A–E–B':'Flat order: B–E–A–D–G–C–F'],['Traza los siete signos después de la clave, en sus líneas o espacios. Esto es una armadura, no una serie de notas.','Trace the seven signs after the clef at their staff positions. This is a key signature, not a melody.'],ys.flatMap((y,i)=>accidental(sharp?'sharp':'flat',100+i*37,y)),[],[]),signature:true,meter:undefined}}
 if(id==='flag1'||id==='flag2'||id==='beam1'||id==='beam2')return groupingModel(id)
 if(id==='tie-within'||id==='tie-across')return tieModel(id==='tie-across')
 if(['slur','phrase','portato','legato','non-legato','staccato','staccatissimo','tenuto','accent','marcato'].includes(id)){
  const names:Record<string,[string,string]>={slur:['Ligadura de articulación','Articulation slur'],phrase:['Ligadura de fraseo','Phrase mark'],portato:['Portato','Portato'],legato:['Legato · indicación escrita','Legato · written direction'],'non-legato':['Non legato','Non legato'],staccato:['Staccato','Staccato'],staccatissimo:['Staccatissimo','Staccatissimo'],tenuto:['Tenuto','Tenuto'],accent:['Acento','Accent'],marcato:['Marcato','Marcato']}
  if(id==='legato'||id==='non-legato')return base(id,names[id],basicTip,traceWord(id.replace('-',' '),166,36,2))
  const notes=defaults
  const strokes:WritingStroke[]=[]
  if(id==='slur')strokes.push(curve(176,146,494,134,335,168),curve(647,144,839,154,743,175))
  if(id==='portato')strokes.push(curve(176,63,494,63,335,15),curve(647,65,839,77,743,42))
  if(id==='phrase')strokes.push(curve(176,63,839,63,508,-7))
  if(!['slur','phrase'].includes(id))for(const n of notes.slice(0,4)){const y=id==='portato'?(n.stem==='down'?n.y-15:n.y-51):n.stem==='down'?n.y-15:n.y+17;strokes.push(...(id==='tenuto'?[line(n.x-6,y,n.x+6,y)]:id==='accent'?[line(n.x-6,y-4,n.x+6,y,n.x-6,y+4)]:id==='marcato'?[line(n.x-6,y+4,n.x,y-5,n.x+6,y+4)]:id==='staccatissimo'?[line(n.x-3,y-4,n.x+3,y-4,n.x,y+4,n.x-3,y-4)]:[oval(n.x,y,1.3,1.3)]))}
  return base(id,names[id],['En esta voz, coloca las articulaciones del lado de las cabezas, separadas de las notas. La curva de fraseo abarca la idea completa.','In this voice, place articulations on the notehead side with clear spacing. The phrase curve spans the full idea.'],strokes,notes)
 }
 if(['breath','caesura','fermata'].includes(id))return base(id,[{breath:'Respiración',caesura:'Cesura',fermata:'Calderón'}[id]!,{breath:'Breath',caesura:'Caesura',fermata:'Fermata'}[id]!],['Señala el reposo de la frase. Separa el signo de la plica y del texto.','Mark the phrase resting point. Keep the sign clear of stems and text.'],id==='breath'?[curve(540,54,535,65,552,51)]:id==='caesura'?[line(535,66,542,50),line(545,66,552,50)]:[curve(476,64,512,64,494,32),oval(494,60,1.5,1.5)])
 if(['appoggiatura','acciaccatura'].includes(id)){const strokes=[oval(190,134,4,2.5),line(194,133,194,105),curve(194,105,201,125,214,119),curve(190,147,224,151,207,167)];if(id==='acciaccatura')strokes.push(line(188,123,203,111));return base(id,[id==='appoggiatura'?'Apoyatura':'Acciaccatura',id==='appoggiatura'?'Appoggiatura':'Acciaccatura'],['Traza la nota auxiliar pequeña antes de la principal. Solo la acciaccatura lleva raya oblicua.','Trace the small grace note before the main note. Only the acciaccatura has a slash.'],strokes,[{x:224,y:140},{x:426,y:128},{x:628,y:116},{x:830,y:140}],[])}
 if(id==='turn'){
  // One open, sideways S with inward-curving tips, sampled as a single gesture.
  const segments=[
   curve(78,55,69,55,75,46),curve(69,55,79,66,64,66),
   curve(79,66,97,55,88,67),curve(97,55,116,45,106,43),
   curve(116,45,124,55,127,45),curve(124,55,116,55,121,63)
  ]
  return base(id,['Grupeto','Turn'],['Dibuja una S acostada en un solo gesto. Deja abiertos los extremos curvos.','Draw a sideways S in one gesture. Leave its curled ends open.'],[stroke(segments.flatMap((segment,i)=>i?segment.points.slice(1):segment.points).map(p=>({...p,x:p.x+80})))])
 }
 if(['trill','lower-mordent','upper-mordent','arpeggio'].includes(id)){const names:Record<string,[string,string]>={trill:['Trino','Trill'],'lower-mordent':['Mordente inferior','Lower mordent'],'upper-mordent':['Mordente superior','Upper mordent'],turn:['Grupeto','Turn'],arpeggio:['Arpegio','Arpeggio']};const strokes=id==='trill'?[...traceWord('tr',165,47),wave(202,58,45)]:id==='arpeggio'?[wave(500,91,50,true)]:[line(161,62,168,51,172,62,179,51,183,62,190,51),...(id==='lower-mordent'?[line(176,43,176,69)]:[])];return base(id,names[id],basicTip,strokes,id==='arpeggio'?[140,128,116,98].map(y=>({x:524,y,open:true})):defaults,id==='arpeggio'?[]:[divider],id==='arpeggio'?'2/4':'4/4')}
 if(id==='ottava-up'||id==='ottava-down'){
  const down=id==='ottava-down',word=down?'8va bassa':'8va',top=down?165:36
  const guideY=down?top+22:top,start=down?466:368,end=743
  const strokes=traceWord(word,309,top,2.2)
  for(let x=start;x<end;x+=19)strokes.push(line(x,guideY,Math.min(x+12,end),guideY))
  strokes.push(line(end,guideY,end,guideY+(down?-12:12)))
  return base(id,[down?'Octava baja · 8va bassa':'Octava alta · 8va',down?'Octave below · 8va bassa':'Octave above · 8va'],down?
   ['Escribe 8va bassa debajo del pentagrama. Continúa a la altura de la base de las letras y termina con el gancho hacia arriba.','Write 8va bassa below the staff. Extend the dashed line at the baseline and turn the hook upward.']:
   ['Escribe 8va encima del pentagrama. Continúa a la altura superior del 8 y termina con el gancho hacia abajo.','Write 8va above the staff. Extend the dashed line from the top of the 8 and turn the hook downward.'],strokes,[{x:328,y:down?98:140,stem:down?'down':'up'},{x:732,y:down?140:98,stem:down?'up':'down'}],[],'2/4')
 }
 if(id==='gliss-up'||id==='gliss-down'){
  const down=id==='gliss-down'
  return base(id,[down?'Glissando descendente':'Glissando ascendente',down?'Descending glissando':'Ascending glissando'],basicTip,[line(340,down?101:137,720,down?137:101),...traceWord('gliss.',492,45,1.6)],[{x:328,y:down?98:140,stem:down?'down':'up'},{x:732,y:down?140:98,stem:down?'up':'down'}],[],'2/4')
 }
 if(['crescendo','diminuendo','swell'].includes(id))return base(id,[id==='swell'?'Crescendo y diminuendo':id==='crescendo'?'Crescendo':'Diminuendo',id==='swell'?'Crescendo and diminuendo':id==='crescendo'?'Crescendo':'Diminuendo'],['El regulador se extiende bajo el pasaje; sus extremos no tocan las notas.','The hairpin spans the passage below the staff, clear of notes.'],id==='swell'?[line(176,183,500,173),line(176,183,500,193),line(512,173,839,183,512,193)]:id==='crescendo'?[line(176,183,839,173),line(176,183,839,193)]:[line(176,173,839,183,176,193)])
 if(['repeat-start','repeat-end','final','double-bar','barline'].includes(id)){const x=id==='repeat-start'?136:id==='final'||id==='repeat-end'?MANUAL_STAFF_WIDTH-MANUAL_STAFF_MARGIN-7:divider,repeat=id.startsWith('repeat');return base(id,[{ 'repeat-start':'Inicio de repetición','repeat-end':'Final de repetición',final:'Barra final','double-bar':'Doble barra',barline:'Barra de compás'}[id]!,id],basicTip,[{...line(x,80,x,128),width:id==='repeat-start'?4:2},...(id!=='barline'?[{...line(x+7,80,x+7,128),width:id==='double-bar'||id==='repeat-start'?2:4}]:[]),...(repeat?[oval(x+(id==='repeat-start'?19:-10),98,1.5,1.5),oval(x+(id==='repeat-start'?19:-10),110,1.5,1.5)]:[])],defaults,id==='barline'||id==='double-bar'?[]:[divider])}
 if(/^clef-[CF][1-5]$/.test(id)){
  const c=id[5],n=Number(id[6]),y=128-(n-1)*12
  if(c==='C'){
   const strokes=[48,350,652].flatMap(x=>{
    // Follow the open upper curl inward to the reference line, then out through the lower curl.
    const upper=[
     curve(x+20,y-15,x+29,y-23,x+16,y-25),
     curve(x+29,y-23,x+32,y-9,x+38,y-22),
     curve(x+32,y-9,x+20,y-10,x+26,y-2),
     curve(x+20,y-10,x+12,y,x+19,y-4)
    ].flatMap(segment=>segment.points)
    const lower=upper.slice().reverse().map(point=>({x:point.x,y:2*y-point.y}))
    return [line(x,y-24,x,y+24),line(x+7,y-24,x+7,y+24),stroke([...upper,...lower]),oval(x+168,y,9,5)]
   })
   return base(id,[`Clave de do · línea ${n}`,`C clef · line ${n}`],['Escribe una clave en cada uno de los tres compases. Traza las dos verticales y sigue las dos curvas de la clave en un solo trazo. A la derecha de cada clave, traza una redonda. La línea que pasa por el vértice de la clave debe cruzar el centro del óvalo: esa nota es do4.','Write one clef in each of the three measures. Draw the two vertical strokes, then both curves of the clef in one continuous stroke. To the right of each clef, trace a whole note. The staff line through the middle point of the clef must also cross the center of the oval. This note is middle C.'],strokes,[],[330,632])
  }
  const strokes=[48,350,652].flatMap(x=>[
   stroke([...curve(x,y,x+20,y-6,x+3,y-18).points,...curve(x+20,y-6,x-4,y+34,x+35,y+10).points]),
   oval(x+32,y-6,1.7,1.7),oval(x+32,y+6,1.7,1.7),oval(x+168,y,9,5)
  ])
  return base(id,[`Clave de fa · línea ${n}`,`F clef · line ${n}`],['En cada uno de los tres compases, traza la clave de fa y sus dos puntos. A su derecha, dibuja una redonda centrada en la línea que pasa entre los puntos. Esa nota es fa3.','In each of the three measures, trace the F clef and its two dots. To its right, draw a whole note centered on the line between the dots. That note is F3.'],strokes,[],[330,632])
 }
 if(id==='tremolo-interval')return base(id,['Trémolo entre dos notas','Two-note tremolo'],['Traza dos barras entre las plicas para alternar las dos alturas.','Trace two strokes between the stems to alternate the pitches.'],[line(346,86,727,74),line(346,92,727,80)],[{x:328,y:128,open:true},{x:732,y:116,open:true}],[],'2/4')
 if(/^tremolo[123]$/.test(id)){
  const count=Number(id.slice(-1)), note=defaults[0], stemTop=note.y-42
  const strokes=upStemTremolo(note.x+MANUAL_STEM_OFFSET,stemTop,12,count).map(s=>line(s.x1,s.y1,s.x2,s.y2))
  const titles=['Un trazo de trémolo','Dos trazos de trémolo','Tres trazos de trémolo']
  return base(id,[titles[count-1],`${count}-stroke tremolo`],basicTip,strokes,defaults.map((n,i)=>i===0?{...n,stemTop}:n))
 }
 if(['segno','coda','volta1','volta2','measure-repeat'].includes(id)){let strokes:WritingStroke[]=[];if(id==='segno')strokes=[curve(210,41,192,58,173,34),curve(192,58,174,77,213,85),line(174,79,210,39),oval(174,50,1.5,1.5),oval(210,69,1.5,1.5)];if(id==='coda')strokes=[oval(194,56,13,13),line(175,56,213,56),line(194,37,194,75)];if(id.startsWith('volta'))strokes=[line(558,62,558,40,929,40,929,62),...traceWord(id==='volta1'?'1.':'2.',566,44,1.3)];if(id==='measure-repeat')strokes=[line(729,118,758,89),oval(731,94,2,2),oval(756,115,2,2)];return base(id,[{segno:'Segno',coda:'Coda',volta1:'Primera casilla',volta2:'Segunda casilla','measure-repeat':'Repetir compás'}[id]!,id],basicTip,strokes,id==='measure-repeat'?defaults.slice(0,4):defaults)}
 return base(id,[id,id],basicTip,traceWord(id,168,['ppp','pp','p','mp','mf','f','ff','fff','fp','pf','sfz','fz','rfz','subito p','subito f'].includes(id)?170:34,Math.min(2,260/(id.length*8))))
}
export const traceGroups:Record<string,string[]>={
 accidentals:['sharp','flat','natural','double-sharp','double-flat'],signatures:['sharp-order','flat-order'],flags:['flag1','flag2','beam1','beam2'],ties:['tie-within','tie-across'],
 '7.1':['ppp','pp','p','mp','mf','f','ff','fff','crescendo','diminuendo','swell','fp','pf','sfz','fz','rfz','subito p','subito f'],
 '7.2':['accent','marcato','sfz','fz','rfz','fp'],
 '7.3':['Grave','Largo','Larghetto','Lento','Adagio','Adagietto','Andante','Andantino','Moderato','Allegretto','Allegro','Vivace','Presto','Prestissimo','accel.','ritard.','rall.','riten.','rubato','piu mosso','meno mosso','a tempo','Tempo 1','fermata','breath','caesura','morendo','smorz.','calando','perdendosi','poco a poco','molto'],
 '7.4':['slur','phrase','legato','non-legato','portato','staccato','staccatissimo','tenuto','accent','marcato'],
 '7.5':['phrase','breath','caesura','fermata','espress.','cantabile','dolce','dolcissimo','grazioso','giocoso','scherzando','tranquillo','sostenuto','maestoso','marziale','agitato','appassionato','con brio','con fuoco','misterioso','doloroso'],
 '7.6':['appoggiatura','acciaccatura','trill','lower-mordent','upper-mordent','turn','ottava-up','ottava-down','gliss-up','gliss-down'],
 '8.1':['barline','double-bar','final','repeat-start','repeat-end','volta1','volta2'],
 '8.2':['D.C. al Fine','D.S. al Fine','D.C. al Coda','D.S. al Coda','segno','coda','Fine'],
 '8.3':['segno','coda','Fine','volta1','volta2','1. tacet'],
 '8.4':['tremolo1','tremolo2','tremolo3','tremolo-interval'],
 'applied-C':['clef-C1','clef-C2','clef-C3','clef-C4','clef-C5'],
 'applied-F':['clef-F4','clef-F3'],
 '8.5':['tremolo1','tremolo2','tremolo3'],
}


/** Reveal a name only after the complete accidental, never after a partial stroke. */
export function completedTracePitchNames(model:TraceModel,completedStrokes:number,es:boolean):string[]{
 const order=model.id==='sharp-order'||model.id==='flat-order'
 const sharp=model.id==='sharp-order'
 const kind=order?(sharp?'sharp':'flat'):model.id
 const suffix:Record<string,[string,string]>={
  sharp:['sostenido','sharp'],flat:['bemol','flat'],natural:['natural','natural'],
  'double-sharp':['doble sostenido','double sharp'],'double-flat':['doble bemol','double flat'],
 }
 if(!suffix[kind])return []
 const names=order?(sharp?(es?['Fa','Do','Sol','Re','La','Mi','Si']:['F','C','G','D','A','E','B']):(es?['Si','Mi','La','Re','Sol','Do','Fa']:['B','E','A','D','G','C','F'])):[es?'Mi':'E']
 const strokesPerSign=accidental(kind,0,0).length
 return names.slice(0,Math.floor(completedStrokes/strokesPerSign)).map(name=>name+' '+suffix[kind][es?0:1])
}
