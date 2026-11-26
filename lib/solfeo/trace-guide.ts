export type TracePoint={x:number;y:number}
/** Samples are one SVG unit apart. A short forward window prevents jumps at crossings. */
export function advanceTrace(points:TracePoint[],index:number,point:TracePoint,tolerance=12){
 let best=index,distance=Infinity
 for(let i=index;i<Math.min(points.length,index+25);i++){
  const d=Math.hypot(points[i].x-point.x,points[i].y-point.y)
  if(d<distance){distance=d;best=i}
 }
 return distance<=tolerance?best:null
}
