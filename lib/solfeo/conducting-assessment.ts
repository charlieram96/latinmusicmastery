import type {WritingStroke} from './rhythm-writing'
import {conductingStrokes} from './meter-workshop'
const two=conductingStrokes(2),three=conductingStrokes(3),four=conductingStrokes(4)
// Mirror established gestures; the rising right-hand curve is also valid in 3/4.
const mirror=(stroke:WritingStroke):WritingStroke=>({...stroke,points:stroke.points.map(p=>({...p,x:400-p.x}))})
// Reuse the exact lesson gestures, including their connected endpoints.
const models=[
 {id:'top-bottom',from:'top',to:'bottom',stroke:four[0]},
 {id:'bottom-top',from:'bottom',to:'top',stroke:two[1]},
 {id:'bottom-right',from:'bottom',to:'right',stroke:three[1]},
 {id:'right-top',from:'right',to:'top',stroke:three[2]},
 {id:'bottom-left',from:'bottom',to:'left',stroke:four[1]},
 {id:'left-right',from:'left',to:'right',stroke:four[2]},
 {id:'right-top-four',from:'right',to:'top',stroke:four[3]},
 {id:'bottom-left-three',from:'bottom',to:'left',stroke:mirror(three[1])},
 {id:'left-top-three',from:'left',to:'top',stroke:mirror(three[2])},
 {id:'bottom-right-four',from:'bottom',to:'right',stroke:mirror(four[1])},
 {id:'left-top-four',from:'left',to:'top',stroke:mirror(four[3])},
]
export const conductingRoutes=[
 ...models.flatMap(r=>[
  {...r,compound:false},
  {id:`reverse-${r.id}`,from:r.to,to:r.from,compound:false,stroke:{...r.stroke,points:[...r.stroke.points].reverse()}},
 ]),
]
export const conductingDots=['down','up'].flatMap(side=>[65,110,155].map((y,i)=>({id:`dot-${side}-${i}`,x:side==='down'?185:235,y})))
export const conductingAnswers:Record<string,string[]>={
 '2/4':['top-bottom','bottom-top'],
 '3/4':['top-bottom','bottom-right','right-top'],
 '4/4':['top-bottom','bottom-left','left-right','right-top'],
 '6/8':['top-bottom','bottom-top',...conductingDots.map(dot=>dot.id)],
}
function direction(id:string,meter?:string){
 if((meter==='3/4'||meter==='3')&&id==='bottom-right-four')return 'bottom-right'
 if(id==='right-top-four')return 'right-top'
 // Equivalent straight up/down routes are legitimate choices; direction still matters.
 if(id==='reverse-top-bottom')return 'bottom-top'
 if(id==='reverse-bottom-top')return 'top-bottom'
 return id
}
export function isConductingAnswer(answer:unknown,meter:string){
 const expected=conductingAnswers[meter]??conductingAnswers[`${meter}/4`]
 if(!expected||typeof answer!=='string')return false
 try{
  const selected=JSON.parse(answer)
  if(!Array.isArray(selected)||selected.some(id=>typeof id!=='string'))return false
  if(meter==='6/8'){
   const gestures=selected.filter(id=>!id.startsWith('dot-')).map(id=>direction(id,meter))
   const dots=selected.filter(id=>id.startsWith('dot-'))
   return gestures.length===2&&gestures[0]==='top-bottom'&&gestures[1]==='bottom-top'&&dots.length===6&&conductingDots.every(dot=>dots.includes(dot.id))
  }
  return selected.length===expected.length&&selected.every((id,i)=>direction(id,meter)===expected[i])
 }catch{return false}
}
