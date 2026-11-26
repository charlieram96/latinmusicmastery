import type { PresentationCue } from '@/lib/playsense-studio/lesson-presentation'
import { cascaraAccentBars, ritmoGuideFrame } from '@/lib/playsense-studio/ritmo-teaching-guides'

/** Shared silent teaching layer; follows media time and leaves the media untouched. */
export function RitmoTeachingGuide({cue,time,lang}:{cue:PresentationCue;time:number;lang:'es'|'en'}) {
 const guide=cue.guide!
 const es=lang==='es', mode=guide.mode
 const frame=ritmoGuideFrame(time)
 if(!frame||!frame.visible)return null
 const pattern=Array.from({length:8},(_,i)=>{
  const note=mode==='accents'&&frame.notes.length>1 ? {low:cascaraAccentBars[frame.bar][i].low,duration:.5} : frame.notes.find(n=>n.slot===i)
  return {low:note?.low??false,hit:!!note,duration:note?.duration??.5,accent:!!note&&cascaraAccentBars[frame.bar][i].accent}
 })
 const cha=mode==='accents'&&pattern[frame.slot].accent
 const color='#ffab36',blue='#86dcf5',paper='#f8efdc'
 const compact=mode==='pulse'||mode==='technique'
 return <svg className="lmm-reference-layer" viewBox="0 0 1280 720" role="img" aria-label={cue.title[lang]} data-ritmo-guide={mode}>
  <g transform={`translate(${frame.x} ${frame.y})`}>
   <rect width="420" height={compact?154:214} rx="16" fill="#171c32" fillOpacity=".95" stroke="#ff941c" strokeOpacity=".8"/>
   <text x="210" y="27" textAnchor="middle" fill="#ff941c" fontSize="15" fontWeight="800">{cue.title[lang]}</text>
   {compact?<>
    {mode==='pulse'?<g>{[1,2,3,4].map(n=><g key={n}><rect x={36+(n-1)*91} y="49" width="74" height="48" rx="12" fill={Math.floor(frame.slot/2)+1===n?color:'#30364f'}/><text x={73+(n-1)*91} y="82" textAnchor="middle" fill={paper} fontSize="28" fontWeight="800">{n}</text></g>)}</g>:<>
     <text x="45" y="90" fill={color} fontSize="47" fontWeight="800">CHA</text><path d="M185 61L218 74 185 87" stroke={color} strokeWidth="5" fill="none"/>
     <text x="245" y="83" fill={paper} fontSize="22">{es?'LOMO':'SHOULDER'}</text>
    </>}
    <text x="210" y="131" textAnchor="middle" fill={paper} fontSize="14">{cue.label[lang]}</text>
   </>:<>
    <text x="18" y="49" fill={paper} fontSize="12">Timbal · 4/4</text><text x="401" y="49" textAnchor="end" fill={paper} fontSize="12">LMM</text>
    <text x="210" y="65" textAnchor="middle" fill="#d4dbec" fontSize="12">{es?'Compás':'Bar'} {frame.bar+1}{mode==='accents'?(es?' · > = acento':' · > = accent'):''}</text>
    {mode==='grid'?<>
     {(['right','left'] as const).map((hand,row)=><g key={hand}>
      <text x="14" y={100+row*37} fontSize="12" fontWeight="700" fill={row?blue:color}>{es?(row?'Izquierda':'Derecha'):(row?'Left hand':'Right hand')}</text>
      {pattern.map((n,i)=><rect key={i} x={99+i*38} y={81+row*37} width="32" height="27" rx="5" opacity={frame.slot===i?1:.55} fill={(n.hit&&(row?n.low:!n.low))?(row?blue:color):'#30364f'} stroke={frame.slot===i&&n.hit&&(row?n.low:!n.low)?paper:'none'} strokeWidth="3"/>)}
     </g>)}
     {pattern.map((_,i)=><text key={i} x={115+i*38} y="165" textAnchor="middle" fill={paper} fontSize="13">{i%2===0?i/2+1:'+'}</text>)}
    </>:<g data-accent-score={mode==='accents'||undefined}>
     {[0,1,2,3,4].map(i=><path key={i} d={`M16 ${86+i*9}H405`} stroke="#aab3c9" strokeWidth="1"/>)}
     <path d="M16 86V122 M400 86V122 M405 86V122" stroke={paper} strokeWidth="2"/>
     <text x="25" y="104" fill={paper} fontSize="23" fontWeight="700">4</text><text x="25" y="123" fill={paper} fontSize="23" fontWeight="700">4</text>
     {pattern.map((n,i)=>{const x=64+i*45,y=n.low?117:108,accent=mode==='accents'&&n.accent;return <g key={i} data-accent={accent||undefined}>
      {frame.slot===i&&n.hit&&<rect x={x-12} y="70" width="25" height="82" rx="5" fill={n.low?blue:color} opacity=".25"/>}
      {n.hit&&<path d={`M${x-4} ${y}h8 M${x} ${y-4}v8 M${x+4} ${y}V77`} stroke={n.low?blue:color} strokeWidth="2"/>}
      {n.hit&&n.duration===.5&&i%2===0&&pattern[i+1]?.hit&&<path d={`M${x+4} 77h45`} stroke={paper} strokeWidth="3"/>}
      {accent&&<path d={`M${x-6} 134l12 5-12 5`} fill="none" stroke={color} strokeWidth="2.5"/>}
      <text x={x} y="163" textAnchor="middle" fill="#cdd6e9" fontSize="12">{i%2===0?i/2+1:'+'}</text>
      <text x={x} y="184" textAnchor="middle" fontSize="13" fontWeight="800" fill={accent?color:paper}>{mode==='accents'?(n.hit?(accent?'CHA':n.low?'u':'chi'):''):(n.hit?(n.low?'u':'cha'):'')}</text>
     </g>})}
    </g>}
    <text x="210" y="202" textAnchor="middle" fill={cha?color:paper} fontSize="12" fontWeight={cha?800:400}>{cue.label[lang]}</text>
   </>}
  </g>
 </svg>
}
