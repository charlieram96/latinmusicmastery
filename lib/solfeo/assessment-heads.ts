import {assessmentClip} from './assessment-score'

// Copy only the original notehead geometry. Never inject fetched markup into
// the page or replace a hollow notehead with a solid highlight.
export function assessmentHeads(svg:Element){
  return Array.from(svg.querySelectorAll('path,ellipse')).flatMap(node=>{
    const d=node.getAttribute('d')??''
    const ellipse=node.localName==='ellipse'
    if(!ellipse&&!/^M(?:97 -125 |216 125|112 -145)/.test(d))return []
    const attr=(name:string)=>Number(node.getAttribute(name))
    const transform=node.getAttribute('transform')??undefined
    return [{d,transform,cx:attr('cx'),cy:attr('cy'),rx:attr('rx'),ry:attr('ry'),
      hollow:ellipse&&(!node.hasAttribute('fill')||node.getAttribute('fill')==='none')}]
  })
}

// A tie has one sung attack and two printed heads. A mordent has three
// attacks over one printed note. Times here use the source audio clock.
function printedIndex(src:string,index:number,elapsed:number){
  if(src.endsWith('/puntillo-practice/tie.svg'))return index+Number(index>1||index===1&&elapsed>=1.6)
  if(src.endsWith('/syncopation-practice/q6.svg'))return index+Number(index>2||index===2&&elapsed>=.5)
  if(src.endsWith('/irregular-practice/q2.svg'))return index+Number(index===13&&elapsed>=2)
  if(src.endsWith('/irregular-practice/q5.svg'))return index+Number(index===13&&elapsed>=4)
  if(src.endsWith('/reading-expression/expression-6-4.svg'))return Math.max(0,index-2)
  // Only the first system is visible in this cropped comparison.
  if(src.endsWith('/combinations-quiz/lesson-example-1.svg')&&index>=19)return -1
  return index
}

export function activeAssessmentNotes(src:string,seconds:number){
  if(seconds<0)return []
  const notes=assessmentClip(src)?.[1]??[]
  return notes.flatMap(([pitch,start,length],index)=>{
    if(seconds<start||seconds>=start+length)return []
    return [{pitch,head:printedIndex(src,index,seconds-start)}]
  })
}
