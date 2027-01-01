'use client'
import {useId, type ComponentProps} from 'react'
import {useTranslation} from '@/components/language-provider'
import s from './travel-sign.module.css'

export function vehicleFor(moduleNumber:number){
  if(moduleNumber===3 || moduleNumber===4)return 'submarine'
  if(moduleNumber===5 || moduleNumber===6)return 'drill'
  if(moduleNumber===8)return 'plane'
  if(moduleNumber===9 || moduleNumber===10)return 'rocket'
  return 'balloon'
}

// Illustrations are purely decorative. The adjacent message remains selectable,
// translatable text and can grow independently from the vehicle.
export function TravelVehicle({moduleNumber=1}:{moduleNumber?:number}){
  const id=useId().replace(/:/g,'')
  const paint=(key:string)=>'url(#'+id+key+')'
  const kind=vehicleFor(moduleNumber)
  const colors={
    coral:['#ffdcc8','#ff5b59','#ef254c','#9a1550'],
    sun:['#fffac6','#ffdf45','#ff9d22','#ce5012'],
    blue:['#b0faff','#33cee9','#1e85cc','#2f418d'],
    plum:['#ead6ff','#b781ff','#7541d0','#3d247d'],
    pearl:['#ffffff','#fffdf4','#c5d7f4','#7284be'],
    glass:['#dbffff','#54e8ff','#139cde','#263799'],
    copper:['#ffdb74','#ed8741','#a94225','#692544'],
  }
  const porthole=(x:number,y:number,r:number)=><g transform={'translate('+x+' '+y+')'}>
    <circle r={r+4} cy="2" fill="#301d67" opacity=".65"/>
    <circle r={r+3} fill={paint('pearl')}/>
    <circle r={r} fill={paint('glass')} stroke="#302760" strokeWidth="2"/>
    <ellipse cx={-r*.38} cy={-r*.43} rx={r*.4} ry={r*.2} transform="rotate(-30)" fill="#fff" opacity=".94"/>
    <circle cx={r*.32} cy={r*.45} r={r*.14} fill="#b8fcff"/>
  </g>
  return <svg viewBox="0 0 180 150" aria-hidden="true" focusable="false" className={s.vehicle} data-vehicle={kind}>
    <defs>
      {Object.entries(colors).map(([key,stops])=><radialGradient key={key} id={id+key} cx=".32" cy=".18" r=".87">
        {stops.map((color,i)=><stop key={color} offset={[0,.29,.69,1][i]} stopColor={color}/>)}
      </radialGradient>)}
      <linearGradient id={id+'shine'} x2="0" y2="1">
        <stop stopColor="#ffffff" stopOpacity=".75"/><stop offset=".5" stopColor="#ffffff" stopOpacity="0"/>
        <stop offset="1" stopColor="#491241" stopOpacity=".4"/>
      </linearGradient>
    </defs>
    {kind==='balloon'?<g>
      <path d="M62 90L78 125M118 90L102 125M79 98L84 123M101 98L96 123" stroke="#642542" strokeWidth="4"/>
      <path d="M62 90L78 125M118 90L102 125M79 98L84 123M101 98L96 123" stroke="#ffcb61" strokeWidth="2"/>
      <path d="M76 109C60 98 31 76 31 51C31 -12 149 -12 149 51C149 76 120 98 104 109Z" fill={paint('coral')}/>
      <path d="M78 109C16 32 75 1 90 5C105 1 164 32 102 109Z" fill={paint('sun')}/>
      <path d="M83 110C44 14 84 4 90 5C96 4 136 14 97 110Z" fill={paint('blue')}/>
      <path d="M87 109C72 6 87 4 90 5C93 4 108 6 93 109Z" fill={paint('coral')}/>
      <path d="M76 109C60 98 31 76 31 51C31 -12 149 -12 149 51C149 76 120 98 104 109Z" fill={paint('shine')}/>
      <path d="M47 32Q54 20 68 17" stroke="white" strokeWidth="5" strokeLinecap="round" opacity=".77"/>
      <path d="M34 67Q48 81 58 66Q70 83 90 66Q108 83 122 66Q132 81 146 67" fill="none" stroke="#fff1ab" strokeWidth="3"/>
      <rect x="73" y="101" width="34" height="10" rx="5" fill={paint('plum')}/>
      <path d="M71 122H109L105 143Q90 148 75 143Z" fill={paint('copper')}/>
      <path d="M79 126L81 141M89 126V143M100 126L98 141" stroke="#ffd176" strokeWidth="3"/>
      <rect x="68" y="118" width="44" height="10" rx="5" fill={paint('sun')}/>
      <circle cx="90" cy="54" r="18" fill={paint('sun')}/>
      <circle cx="90" cy="54" r="14" fill={paint('plum')}/>
      <path d="M92 43V58A6 4.7 -20 1 0 95 62V49L101 52V47Z" fill="white"/>
    </g>:kind==='submarine'?<g>
      <path d="M83 54V28H98" fill="none" stroke="#38316b" strokeWidth="13" strokeLinejoin="round"/>
      <path d="M83 54V28H98" fill="none" stroke="#8ce4fc" strokeWidth="6" strokeLinejoin="round"/>
      <rect x="94" y="18" width="12" height="21" rx="5" fill={paint('coral')}/>
      <rect x="61" y="41" width="45" height="31" rx="13" fill={paint('blue')}/>
      <path d="M40 71L15 52L19 89L12 118L43 101Z" fill={paint('coral')}/>
      <rect x="28" y="53" width="133" height="68" rx="34" fill={paint('sun')}/>
      <path d="M32 102Q99 114 158 98Q149 123 118 122H69Q46 122 32 102Z" fill={paint('coral')}/>
      {porthole(119,81,21)}{porthole(74,82,11)}{porthole(47,82,6)}
      <path d="M61 60H97" stroke="white" strokeWidth="4" strokeLinecap="round"/>
      {[0,1,2].map(i=><circle key={i} cx={134+i*12} cy={40-i*12} r={7-i} fill={paint('glass')} stroke="white"/>)}
    </g>:kind==='drill'?<g>
      <rect x="19" y="93" width="106" height="37" rx="18" fill={paint('plum')} stroke="#2e2552" strokeWidth="5"/>
      {[0,1,2,3].map(i=><circle key={i} cx={38+22*i} cy="112" r="9" fill={paint('sun')}/>)}
      <rect x="36" y="25" width="64" height="63" rx="19" fill={paint('sun')}/>
      <rect x="46" y="33" width="44" height="37" rx="12" fill={paint('glass')} stroke="#563967" strokeWidth="4"/>
      <rect x="12" y="64" width="117" height="39" rx="15" fill={paint('coral')}/>
      <path d="M117 52L176 78L117 102Z" fill={paint('pearl')}/>
      <path d="M126 55L137 93M143 65L151 86M157 71L162 82" stroke="#6c5993" strokeWidth="5"/>
      {porthole(95,82,11)}
      <path d="M28 74H63M28 83H63M28 92H63" stroke="#562b60" strokeWidth="4" strokeLinecap="round"/>
    </g>:kind==='plane'?<g transform="rotate(-9 90 75)">
      <path d="M72 64L43 18Q42 9 69 13L117 62M44 71L19 37Q-1 33 9 70L19 87Z" fill={paint('coral')}/>
      <path d="M14 68Q139 39 153 72C170 124 42 110 14 82Z" fill={paint('sun')}/>
      <path d="M20 74Q97 61 139 70" fill="none" stroke="#fff" strokeWidth="4"/>
      <path d="M133 56Q163 67 141 101L128 103L124 56Z" fill={paint('coral')}/>
      <path d="M85 90L51 130Q47 141 75 136L122 93Z" fill={paint('coral')}/>
      {porthole(106,75,11)}{porthole(75,74,8)}
      <ellipse cx="156" cy="78" rx="7" ry="45" fill={paint('blue')} transform="rotate(14 156 78)"/>
      <circle cx="157" cy="78" r="11" fill={paint('plum')}/>
    </g>:<g transform="rotate(-30 90 75)">
      <path d="M49 60Q10 59 1 75Q14 92 51 89Z" fill={paint('sun')}/>
      <path d="M49 65L12 75L49 85Z" fill={paint('blue')}/>
      <path d="M50 69L26 30Q37 17 91 58M50 83L26 124Q49 128 95 91" fill={paint('coral')}/>
      <rect x="36" y="56" width="31" height="38" rx="10" fill={paint('plum')}/>
      <path d="M53 55Q118 11 170 75Q118 139 53 95Z" fill={paint('pearl')}/>
      <path d="M127 44Q154 52 170 75Q152 99 127 106Q145 73 127 44" fill={paint('coral')}/>
      {porthole(103,74,19)}
      <path d="M51 55L61 49V100L51 95Z" fill={paint('sun')}/>
    </g>}
    <path d="M22 14L25 23L34 26L25 29L22 38L19 29L10 26L19 23ZM148 107L151 117L160 120L151 123L148 134L145 123L136 120L145 117Z" fill="#ffd335" stroke="#fff2b9" strokeWidth="2"/>
  </svg>
}

const calls = {
 go:['¡Vamos!', 'Let’s go!'], listen:['¡Escucha!', 'Listen!'], explore:['¡Explora!', 'Explore!'],
 rest:['¡Pausa!', 'Pause!'], sing:['¡A cantar!', 'Sing!'], enter:['¡Entra ya!', 'Let’s go!'],
 try:['¡Tú puedes!', 'You can do it!'], cheer:['¡Genial!', 'Great!'], help:['¡Juntos!', 'Together!'],
 create:['¡A crear!', 'Create!'], read:['¡A leer!', 'Let’s read!'],
} as const
type Call = keyof typeof calls

// A decorative wordmark, separate from the real action buttons and narration.
export function TravelCall({cue,small=false}:{cue:Call;small?:boolean}){
 const {locale}=useTranslation()
 const text=calls[cue][locale==='es'?0:1]
 return <span className={s.call} data-small={small||undefined} aria-hidden="true">
   <span className={s.letters} data-word="">{text}</span>
 </span>
}

export function TravelNote({moduleNumber,children,cue='explore',...props}:ComponentProps<'p'> & {moduleNumber?:number;cue?:Call}){
 if(!moduleNumber)return <p {...props}>{children}</p>
 return <p {...props} className={s.message} data-travel-note="">
   <TravelVehicle moduleNumber={moduleNumber}/>
   {children}
   <TravelCall cue={cue} small/>
 </p>
}
