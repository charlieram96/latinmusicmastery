import accents from './cascara-accent-patterns.json'
import timeline from './ritmo-guide-timeline.json'
import type { PresentationCue } from './lesson-presentation'

export type RitmoGuideMode = 'pulse' | 'grid' | 'staff' | 'accents' | 'technique'
export const cascaraAccentBars = accents.bars
/** Expanded measures, including rests, use the same mapped anchors as the side score. */
export const RITMO_GUIDE_MEASURE_LIMIT = 4
// Keep the complete timing/rest map for audio and seeking; cap only the visual aids.
// The brief spoken CHA example precedes the scored demonstration and is its own phrase.
const shownBySection = new Map<number, number>()
export const ritmoGuideTimeline = timeline.map(measure => {
 const spokenExample = measure.start === 337.56
 const shown = shownBySection.get(measure.section) ?? 0
 const visible = !measure.silent && (spokenExample || shown < RITMO_GUIDE_MEASURE_LIMIT)
 if (!measure.silent && !spokenExample) shownBySection.set(measure.section, shown + 1)
 return {...measure, visible}
})
export function ritmoGuidePosition(section:number, time:number, x:number, y:number) {
 // Lower right above the watermark while the shell/hand close-up is on screen.
 return section === 6 ? time < 274 ? {x:830,y:410} : {x:24,y:100} : {x,y}
}
export const ritmoGuideWindows = timeline.map(t=>[t.start,t.end,t.mode,t.bar,t.x,t.y] as const)
export function ritmoGuideFrame(time:number) {
 const measure=ritmoGuideTimeline.find(m=>time>=m.start&&time<m.end)
 if(!measure)return null
 const slot=Math.max(0,measure.slots.findLastIndex(t=>t<=time))
 return {...measure,...ritmoGuidePosition(measure.section,time,measure.x,measure.y),slot}
}
export function ritmoGuideClickGrid(src:string,grid:readonly number[]) {
 if(!src.split('?')[0].endsWith('/codex-ritmo/codex-ritmo-audio-corrected.mp4'))return grid
 const first=timeline.filter(m=>m.section===0)
 // Repair this lesson's missing opening click, using the very same sixteen beats as its number guide.
 return [...grid.filter(t=>!first.some(m=>t>=m.start&&t<m.end)&&!timeline.some(m=>m.silent&&t>=m.start&&t<m.end)),...first.flatMap(m=>m.slots.filter((_,i)=>i%2===0))].sort((a,b)=>a-b)
}
export const ritmoTeachingCues: PresentationCue[] = ritmoGuideTimeline.filter(t=>t.visible).map((t,index) => ({
 id:`ritmo-guide-${index}`,kind:'rhythm-guide',start:t.start,end:t.end,guide:{mode:t.mode as RitmoGuideMode,bar:t.bar,x:t.x,y:t.y},
 title:{es:t.mode==='pulse'?'LA CÁSCARA EN EL SON':t.mode==='accents'?'CÁSCARA · ACENTOS':t.section===1?'CÁSCARA · MANO DERECHA':'CÁSCARA · RELLENO MANO IZQUIERDA',en:t.mode==='pulse'?'CÁSCARA IN SON':t.mode==='accents'?'CÁSCARA · ACCENTS':t.section===1?'CÁSCARA · RIGHT HAND':'CÁSCARA · LEFT-HAND FILL'},
 label:{es:'Clave de son · 2–3',en:'Son clave · 2–3'},
}))
