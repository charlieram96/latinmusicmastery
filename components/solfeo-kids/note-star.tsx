/** A different character for each step. The two Cs still sound an octave apart. */
export function NoteStar({index,className}:{index:number;className:string}){
  return <span className={className} data-star="" aria-hidden="true"
    style={{backgroundImage:'url("/solfeo-kids/worlds/'+(70+index)+'.webp")'}}/>
}
