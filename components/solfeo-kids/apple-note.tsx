// The centre of the fruit (below its leaf) lies on the exact staff coordinate.
export function AppleNote({x,y,size,active=false,variant=0}:{
  x:number;y:number;size:number;active?:boolean;variant?:number
}) {
  return <image aria-hidden="true" data-apple-note="" href="/solfeo-kids/worlds/manzana.svg"
    width={size} height={size} x={x-size/2} y={y-size*27/48}
    style={{filter:active?'hue-rotate(36deg) saturate(1.8)':variant%2?'hue-rotate(78deg)':'none'}}/>
}
