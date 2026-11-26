import catalog from '@/lib/solfeo/rhythm-symbols.json'

/** One global Bravura catalog for all Solfeo lessons, practice and assessment.
 * Complete glyphs use uniform scaling: never stretch heads, stems or flags.
 * Coordinates and outer viewports remain owned by the existing lesson layout.
 */
export function RhythmGlyph({index,rest=false,dots=0,x=0,y=0,size=52,centerHead=false}:{index:number;rest?:boolean;dots?:number;x?:number;y?:number;size?:number;centerHead?:boolean}){
 const glyph=(rest?catalog.rests:catalog.notes)[index]
 if(!glyph)return null
 const scale=size/catalog.unitsPerEm
 const headCenter=index===0?229.5:162.5
 const origin=x-(centerHead&&!rest?headCenter*scale:0)
 const dotCount=Math.max(0,Math.min(3,Math.floor(dots)))
 return <g transform={`translate(${origin} ${y}) scale(${scale} ${-scale})`} fill="currentColor" aria-hidden="true" data-rhythm-glyph={`${rest?'rest':'note'}-${index}`}>
  <path d={glyph.path}/>
  {Array.from({length:dotCount},(_,i)=><path key={i} d={catalog.dot.path} transform={`translate(${glyph.bounds[2]+100+i*180} 0)`} data-augmentation-dot/>)}
 </g>
}

/** Compatibility viewport used by every course table and matching question. */
export function RhythmValueSymbol({index,rest,dots=0,centerHead=false,x,y,width,height}:{row?:string;index:number;rest:boolean;dots?:number;centerHead?:boolean;x?:number;y?:number;width?:number;height?:number}){
 const glyph=(rest?catalog.rests:catalog.notes)[index]
 if(!glyph)return null
 const [left,bottom,right,top]=glyph.bounds
 const dotCount=Math.max(0,Math.min(3,Math.floor(dots)))
 const totalRight=right+(dotCount?100+(dotCount-1)*180+catalog.dot.bounds[2]:0)
 const scale=Math.min(0.04,40/(top-bottom),64/(totalRight-left))
 const originX=centerHead&&!rest?40-(index===0?229.5:162.5)*scale:40-(left+totalRight)*scale/2
 const baseline=26+(top+bottom)*scale/2
 // Tall flags fit the existing cell; the head keeps the quarter-note size.
 const headScale=40/(catalog.notes[2].bounds[3]-catalog.notes[2].bounds[1])
 return <svg x={x} y={y} width={width} height={height} viewBox="0 0 80 52" aria-hidden="true" data-rhythm-value={rest?'rest':'note'}>
  {rest&&index<2&&<line x1={originX-5} x2={originX+right*scale+5} y1={baseline} y2={baseline} stroke="currentColor" strokeWidth="1" opacity=".6"/>}
  <RhythmGlyph index={index} rest={rest} dots={dotCount} x={originX} y={baseline} size={scale*catalog.unitsPerEm}/>
  {!rest&&index>=5&&<path d={catalog.filledHead.path} fill="currentColor" transform={`translate(${originX+332*scale-catalog.filledHead.bounds[2]*headScale} ${baseline}) scale(${headScale} ${-headScale})`}/>}
 </svg>
}
