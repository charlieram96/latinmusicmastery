/** Compact left-to-right prefix: clef, optional key signature, then meter.
 * Coordinates are in staff units, so the same spacing works at every zoom.
 */
export function staffPrefixLayout({clefX=25,space=12,keyCount=0}:{clefX?:number;space?:number;keyCount?:number}={}){
 const count=Math.max(0,Math.min(7,Math.abs(keyCount)))
 const keyX=clefX+5*space,keyStep=1.25*space
 const meterX=count?keyX+(count-1)*keyStep+2*space:clefX+4.2*space
 return {keyX,keyStep,meterX,notesX:meterX+4.5*space}
}
