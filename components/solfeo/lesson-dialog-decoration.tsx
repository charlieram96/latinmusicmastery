import s from './lesson-dialog-decoration.module.css'
/** Decorative frame only; the original documentary image and piano remain untouched. */
export function LessonDialogDecoration({kind}:{kind:'history'|'piano'}){
 return <div className={s.ornaments} aria-hidden="true">{[0,1,2,3].map(corner=><svg key={corner} className={s.corner} data-corner={corner} viewBox="0 0 120 120">
 {kind==='history'?<><path d="M10 110Q22 66 12 12Q65 25 110 10M14 48Q42 46 57 26M18 77Q39 70 44 51M48 16Q48 39 28 53" fill="none" stroke="#93683e" strokeWidth="2"/>{[[15,30],[24,66],[43,40],[68,17],[91,13]].map(([x,y],i)=><path key={i} d={`M${x} ${y}q-12 -17 3 -21q12 12 -3 21`} fill={i%2?'#b5b888':'#8f9e72'} stroke="#738059" strokeWidth=".6"/>)}<path d="m73 45 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#c49a4d" opacity=".65"/></>:<><path d="M9 95Q43 38 101 14" stroke="#c2b1e8" strokeWidth="5" fill="none"/><path d="M13 106Q52 50 112 25" stroke="#f3d390" strokeWidth="4" fill="none"/><circle cx="31" cy="36" r="12" fill="#b7dfcd"/><path d="m76 66 4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1Z" fill="#efc665"/><path d="M47 81V53l16-4v26M47 54l16-4" stroke="#9374b9" strokeWidth="3" fill="none"/><ellipse cx="42" cy="82" rx="6" ry="4" fill="#9374b9"/><ellipse cx="58" cy="76" rx="6" ry="4" fill="#9374b9"/></>}
 </svg>)}</div>
}
export {s as lessonDialogStyles}
