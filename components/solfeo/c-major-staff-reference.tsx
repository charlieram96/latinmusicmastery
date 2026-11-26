// Reserved for later staff/clef lessons; not rendered in the introductory note-name page.
export function CMajorStaffReference({active=-1,es=true}:{active?:number;es?:boolean}){
const names=['Do','Re','Mi','Fa','Sol','La','Si','Do'];const t=(a:string,b:string)=>es?a:b
return <svg viewBox="0 0 600 150" className="w-full" role="img" aria-label={t('Do Re Mi Fa Sol La Si Do ascendentes en clave de Sol', 'Ascending Do Re Mi Fa Sol La Si Do in treble clef')}>
        {[40,54,68,82,96].map(y => <line key={y} x1="10" x2="585" y1={y} y2={y} stroke="currentColor" strokeOpacity=".4" />)}<text x="10" y="82" fill="currentColor" fontSize="56" style={{fontFamily:'Bravura, serif'}}></text>
        {names.map((n,i) => <g key={i} fill={active === i ? '#df670b' : 'currentColor'}>{i===0 && <line x1="70" x2="98" y1="110" y2="110" stroke="currentColor" />}<ellipse cx={84+i*67} cy={110-i*7} rx="8" ry="5.5" transform={`rotate(-15 ${84+i*67} ${110-i*7})`} /><text x={84+i*67} y="142" textAnchor="middle" fontSize="14">{n}</text></g>)}<line x1="580" x2="580" y1="40" y2="96" stroke="currentColor" /><line x1="585" x2="585" y1="40" y2="96" stroke="currentColor" strokeWidth="3" /></svg>
}
