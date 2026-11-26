/** Minimum readable spacing between staff lines, shared by manual and practice. */
export const STAFF_LINE_GAP_PX = 12
export function staffDisplayWidth(viewBoxWidth:number, engravedLineGap:number){
 return Math.ceil(viewBoxWidth * STAFF_LINE_GAP_PX / engravedLineGap)
}
