/** Staff steps are independently authored from E4 (bottom line), eight SVG units per step. */
export const CLEF_NOTE_JOURNEYS = [
 {es:'Desde Sol4 hacia arriba',en:'From G4 upward',notes:[['G4','Sol4',2],['A4','La4',3],['B4','Si4',4],['C5','Do5',5],['D5','Re5',6],['E5','Mi5',7],['F5','Fa5',8]]},
 {es:'Desde Sol4 hacia abajo',en:'From G4 downward',notes:[['G4','Sol4',2],['F4','Fa4',1],['E4','Mi4',0],['D4','Re4',-1],['C4','Do4',-2]]},
 {es:'Reconoce los ocho sonidos de Do4 a Do5',en:'Recognize the eight notes from C4 to C5',notes:[['C4','Do4',-2],['D4','Re4',-1],['E4','Mi4',0],['F4','Fa4',1],['G4','Sol4',2],['A4','La4',3],['B4','Si4',4],['C5','Do5',5]]}
] as const
