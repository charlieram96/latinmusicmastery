import type {TracePoint} from './trace-guide'
export const RHYTHM_GROUPS=[[0,1],[2,3],[4,5],[6],[7,8]]
export type WritingStroke={points:TracePoint[];part:'head'|'stem'|'flag'|'rest';width:number;fill?:boolean}
const line=(x:number,y:number,x2:number,y2:number):TracePoint[]=>{const count=Math.max(1,Math.ceil(Math.hypot(x2-x,y2-y)));return Array.from({length:count+1},(_,i)=>({x:x+(x2-x)*i/count,y:y+(y2-y)*i/count}))}
function curve(a:TracePoint,b:TracePoint,c:TracePoint,d:TracePoint):TracePoint[]{return Array.from({length:101},(_,i)=>{const t=i/100,u=1-t;return{x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y}})}
function resample(points:TracePoint[]):TracePoint[]{const out=[points[0]];for(let i=1;i<points.length;i++)out.push(...line(points[i-1].x,points[i-1].y,points[i].x,points[i].y).slice(1));return out}
/** Handwriting center lines, deliberately not the inner/outer engraving outlines. */
export function rhythmWritingStrokes(index:number,rest:boolean,x:number,y:number):WritingStroke[]{
 const stroke=(points:TracePoint[],part:WritingStroke['part'],width=4):WritingStroke=>({points:resample(points),part,width})
 if(!rest){
  const angle=index===0?0:-Math.PI/9,rx=index===0?29:24,ry=16
  const head=Array.from({length:129},(_,i)=>{const a=Math.PI+i/128*2*Math.PI;return{x:x+rx*Math.cos(a)*Math.cos(angle)-ry*Math.sin(a)*Math.sin(angle),y:y+rx*Math.cos(a)*Math.sin(angle)+ry*Math.sin(a)*Math.cos(angle)}})
  const out:WritingStroke[]=[{...stroke(head,'head'),fill:index>=2}]
  if(index===0)return out
  const flagCount=Math.max(0,index-2)
  // Raise the attachment points together, preserving each finger-sized curve.
  const stemHeight=flagCount===0?105:flagCount<=2?130:153
  const stemX=x+22,top=y-stemHeight
  out.push(stroke(line(stemX,y-7,stemX,top),'stem'))
  for(let flag=0;flag<flagCount;flag++){const fy=top+flag*14
   out.push(stroke(curve({x:stemX,y:fy},{x:stemX+8,y:fy+23},{x:stemX+46,y:fy+21},{x:stemX+25,y:fy+58}),'flag'))
  }
  return out
 }
 if(index<2)return[stroke(line(x-26,y,x+26,y),'rest',14)]
 if(index===2){const z=[{x:x-10,y:y-105},{x:x+12,y:y-78},{x:x-8,y:y-58},{x:x+14,y:y-31}]
  return[stroke([...z,...curve(z[3],{x:x-27,y:y-50},{x:x-25,y:y-14},{x:x-3,y:y-8}).slice(1)],'rest',6)]}
 const count=index-2,top=y-Math.max(70,count*18+18),bottom={x:x-15,y:y+7},tip={x:x+18,y:top}
 const out=[stroke(line(tip.x,tip.y,bottom.x,bottom.y),'rest',5)]
 for(let n=0;n<count;n++){const yy=top+7+n*18,join=tip.x+(bottom.x-tip.x)*(yy-top)/(bottom.y-top)
  out.push(stroke(curve({x:join-25,y:yy-5},{x:join-28,y:yy+14},{x:join-9,y:yy+14},{x:join,y:yy}),'rest',6))
 }
 return out
}
