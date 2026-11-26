import {rhythmWritingStrokes} from './rhythm-writing'
export type RhythmDrawingGridOptions={presentation:'rhythm-drawing-grid';items:{id:string;text:string}[];answerLabel:string}
export type RhythmDrawingOptions={presentation:'rhythm-drawing';rest:boolean;answerLabel:string;templateIndex?:number;allowDot?:boolean}
/** All alternatives stay visible. The requested answer never controls the guide. */
export function drawingGuides(rest:boolean,templateIndex?:number,allowDot=false){
 if(!rest)return [...rhythmWritingStrokes(8,false,110,220).map((stroke,i)=>({...stroke,id:i===0?'head':i===1?'stem':`flag-${i-1}`})),...(allowDot?[{id:'dot',part:'head' as const,width:9,points:[{x:165,y:215},{x:167,y:215}]}]:[])]
 return [
  ...(templateIndex===1?rhythmWritingStrokes(1,true,55,153).map(s=>({...s,id:'half-rest'})):rhythmWritingStrokes(0,true,55,127).map(s=>({...s,id:'whole-rest'}))),
  ...rhythmWritingStrokes(2,true,145,220).map(s=>({...s,id:'quarter-rest'})),
  ...rhythmWritingStrokes(8,true,235,220).map((s,i)=>({...s,id:i===0?'rest-stem':`rest-flag-${i}`})),
 ]
}
export function drawingAnswer(parts:string[],filled:boolean){return JSON.stringify({parts:[...new Set(parts)].sort(),filled})}
export function readDrawing(answer:unknown):{parts:string[];filled:boolean}{
 try{const a=JSON.parse(String(answer));if(Array.isArray(a.parts)&&a.parts.every((p:unknown)=>typeof p==='string')&&typeof a.filled==='boolean')return a}catch{}
 return {parts:[],filled:false}
}
