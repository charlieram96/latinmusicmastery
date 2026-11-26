export type ConductingPoint={x:number;y:number}
/** Paths end at the numbered ictus. At integer beats the hand is at that ictus. */
export function conductingPosition(paths:ConductingPoint[][],beatTime:number|null,subdivide=false,reduced=false):ConductingPoint{
 if(beatTime===null||beatTime<=-1)return paths[0][0]
 const whole=Math.floor(beatTime),fraction=beatTime-whole
 const current=((whole%paths.length)+paths.length)%paths.length
 const next=(current+1)%paths.length
 const origin=whole<0?paths[0][0]:paths[current].at(-1)!
 if(reduced)return origin
 // Keep the arrival briefly visible; then travel to the next arrival before its click.
 const eased=(v:number)=>{const t=Math.max(0,Math.min(1,(v-.08)/.92));return t*t*(3-2*t)}
 const progress=subdivide?(Math.floor(fraction*3)+eased((fraction*3)%1))/3:eased(fraction)
 const path=[origin,...paths[next]],index=progress*(path.length-1),i=Math.floor(index),a=path[i],b=path[Math.min(i+1,path.length-1)]
 return {x:a.x+(b.x-a.x)*(index-i),y:a.y+(b.y-a.y)*(index-i)}
}
