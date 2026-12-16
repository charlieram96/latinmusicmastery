import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

export function Corcheita({ pose = 'hola', ...props }: Props & { pose?: 'hola' | 'alegre' | 'triste' | 'senala' }) {
  return <svg {...props} viewBox="0 0 120 130" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    {(pose !== 'alegre') && <>
      <ellipse cx="52" cy="126" rx="26" ry="3.2" fill="#283852" opacity=".12"/>
    </>}
    {(pose === 'alegre') && <>
      <ellipse cx="52" cy="126" rx="18" ry="3.2" fill="#283852" opacity=".12"/>
    </>}
    <g transform={pose === 'alegre' ? 'translate(0 -7)' : undefined}>
    <path d="M76 82 V25" stroke="#7251B1" strokeWidth="6.5" strokeLinecap="round"/>
    <path d="M76 25 Q106 29 99 58 Q93 45 76 44 Z" fill="#BBA1EB" stroke="#7251B1" strokeWidth="3.2" strokeLinejoin="round"/>
    {(pose === 'hola') && <>
      <path d="M42 105 L40 117" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M60 106 L64 117" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="36" cy="120" rx="7.5" ry="4.4" fill="#7251B1"/>
      <ellipse cx="69" cy="120" rx="7.5" ry="4.4" fill="#7251B1"/>
      <path d="M30 84 L14 74" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M78 90 Q91 88 96 75" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="73" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
      <circle cx="97" cy="72" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
    </>}
    {(pose === 'alegre') && <>
      <path d="M42 104 L32 115" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M60 106 L72 115" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="28" cy="118" rx="7.5" ry="4.4" fill="#7251B1"/>
      <ellipse cx="77" cy="118" rx="7.5" ry="4.4" fill="#7251B1"/>
      <path d="M31 80 L15 61" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M78 84 L97 63" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="14" cy="58" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
      <circle cx="98" cy="60" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
    </>}
    {(pose === 'triste') && <>
      <path d="M42 105 L40 117" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M60 106 L64 117" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="36" cy="120" rx="7.5" ry="4.4" fill="#7251B1"/>
      <ellipse cx="69" cy="120" rx="7.5" ry="4.4" fill="#7251B1"/>
      <path d="M31 92 L20 105" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M77 94 L89 105" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="19" cy="108" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
      <circle cx="90" cy="108" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
    </>}
    {(pose === 'senala') && <>
      <path d="M42 105 L40 117" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M60 106 L64 117" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="36" cy="120" rx="7.5" ry="4.4" fill="#7251B1"/>
      <ellipse cx="69" cy="120" rx="7.5" ry="4.4" fill="#7251B1"/>
      <path d="M30 86 L15 80" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M78 88 L103 81" stroke="#7251B1" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="13" cy="79" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
      <circle cx="106" cy="80" r="4.2" fill="#BBA1EB" stroke="#7251B1" strokeWidth="2.6"/>
    </>}
    <ellipse cx="52" cy="86" rx="26" ry="21" transform="rotate(-16 52 86)" fill="#BBA1EB" stroke="#7251B1" strokeWidth="3.2"/>
    <path d="M33 78 Q38 69 48 67" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".55"/>
    {(pose === 'hola' || pose === 'senala') && <>
      <circle cx="43" cy="82" r="3.8" fill="#283852"/>
      <circle cx="44.14" cy="80.67" r="1.216" fill="#fff"/>
      <circle cx="59" cy="79" r="3.8" fill="#283852"/>
      <circle cx="60.14" cy="77.67" r="1.216" fill="#fff"/>
      <circle cx="35" cy="91" r="4.4" fill="#FF8FA8" opacity=".5"/>
      <circle cx="68" cy="86" r="4.4" fill="#FF8FA8" opacity=".5"/>
      <path d="M45 91 Q53 98 61 88" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
    {(pose === 'alegre') && <>
      <circle cx="43" cy="82" r="3.8" fill="#283852"/>
      <circle cx="44.14" cy="80.67" r="1.216" fill="#fff"/>
      <circle cx="59" cy="79" r="3.8" fill="#283852"/>
      <circle cx="60.14" cy="77.67" r="1.216" fill="#fff"/>
      <circle cx="35" cy="91" r="4.4" fill="#FF8FA8" opacity=".5"/>
      <circle cx="68" cy="86" r="4.4" fill="#FF8FA8" opacity=".5"/>
      <path d="M45 91 Q53 102 61 88" fill="#fff" stroke="#283852" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
    {(pose === 'triste') && <>
      <circle cx="43" cy="83" r="3.8" fill="#283852"/>
      <circle cx="44.14" cy="81.67" r="1.216" fill="#fff"/>
      <circle cx="59" cy="80" r="3.8" fill="#283852"/>
      <circle cx="60.14" cy="78.67" r="1.216" fill="#fff"/>
      <path d="M37 79 L47 75 M54 73 L64 75" stroke="#7251B1" strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M46 96 Q52 90 60 94" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round"/>
      <path data-tears="" d="M41 89 q-3.2 6 0 8.4 q3.2 -2.4 0 -8.4z M58 86 q-3.2 6 0 8.4 q3.2 -2.4 0 -8.4z" fill="#fff" stroke="#9DBBE8" strokeWidth="1.3" strokeLinejoin="round"/>
    </>}
    </g>
  </svg>
}

export function Timbalito({ pose = 'hola', ...props }: Props & { pose?: 'hola' | 'alegre' | 'triste' }) {
  return <svg {...props} viewBox="0 0 120 130" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    {(pose !== 'alegre') && <>
      <ellipse cx="62" cy="126" rx="36" ry="3.2" fill="#283852" opacity=".12"/>
    </>}
    {(pose === 'alegre') && <>
      <ellipse cx="62" cy="126" rx="24" ry="3.2" fill="#283852" opacity=".12"/>
    </>}
    <g transform={pose === 'alegre' ? 'translate(0 -7)' : undefined}>
    {(pose !== 'alegre') && <>
      <path d="M46 102 L44 116" stroke="#5A7384" strokeWidth="4" strokeLinecap="round"/>
      <path d="M77 100 L80 116" stroke="#5A7384" strokeWidth="4" strokeLinecap="round"/>
      <ellipse cx="41" cy="120" rx="8.4" ry="4.8" fill="#F98A0C" stroke="#C2620A" strokeWidth="2.4"/>
      <ellipse cx="83" cy="120" rx="8.4" ry="4.8" fill="#F98A0C" stroke="#C2620A" strokeWidth="2.4"/>
    </>}
    {(pose === 'alegre') && <>
      <path d="M45 102 L37 112" stroke="#5A7384" strokeWidth="4" strokeLinecap="round"/>
      <path d="M78 100 L87 111" stroke="#5A7384" strokeWidth="4" strokeLinecap="round"/>
      <ellipse cx="33" cy="115" rx="8.4" ry="4.8" fill="#F98A0C" stroke="#C2620A" strokeWidth="2.4"/>
      <ellipse cx="91" cy="114" rx="8.4" ry="4.8" fill="#F98A0C" stroke="#C2620A" strokeWidth="2.4"/>
    </>}
    <path d="M66 60 V38" stroke="#7D96A3" strokeWidth="3.6" strokeLinecap="round"/>
    <g transform="rotate(-9 66 38)">
    <path d="M59 18 H73 L79 40 H53 Z" fill="#9DB4C4" stroke="#4B6577" strokeWidth="2.8" strokeLinejoin="round"/>
    <path d="M55 34.500 H77" stroke="#4B6577" strokeWidth="2.2" strokeLinecap="round" opacity=".7"/>
    <path d="M62.500 22.500 L61 30" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".6"/>
    </g>
    <path d="M65 63 L68 94 Q87 102 106 94 L109 63 Z" fill="#F5B94A" stroke="#9A6420" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M74 70 v7 M87 71.500 v7 M100 70 v7" stroke="#9A6420" strokeWidth="2.2" strokeLinecap="round" opacity=".5"/>
    <ellipse cx="87" cy="63" rx="22" ry="7" fill="#FFF5D7" stroke="#7D96A3" strokeWidth="3"/>
    {(pose === 'hola') && <>
      <path d="M17 76 L7 68" stroke="#5A7384" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 68 L15 42" stroke="#C98F4A" strokeWidth="3.8" strokeLinecap="round"/>
      <circle cx="15" cy="42" r="3.6" fill="#C98F4A"/>
      <circle cx="7" cy="68" r="4" fill="#5A7384"/>
      <path d="M107 76 Q115 72 116 60" stroke="#5A7384" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M116 60 L104 34" stroke="#C98F4A" strokeWidth="3.8" strokeLinecap="round"/>
      <circle cx="104" cy="34" r="3.6" fill="#C98F4A"/>
      <circle cx="116" cy="60" r="4" fill="#5A7384"/>
    </>}
    {(pose === 'alegre') && <>
      <path d="M17 73 L6 58" stroke="#5A7384" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 58 L19 31" stroke="#C98F4A" strokeWidth="3.8" strokeLinecap="round"/>
      <circle cx="19" cy="31" r="3.6" fill="#C98F4A"/>
      <circle cx="6" cy="58" r="4" fill="#5A7384"/>
      <path d="M107 74 L117 58" stroke="#5A7384" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M117 58 L102 31" stroke="#C98F4A" strokeWidth="3.8" strokeLinecap="round"/>
      <circle cx="102" cy="31" r="3.6" fill="#C98F4A"/>
      <circle cx="117" cy="58" r="4" fill="#5A7384"/>
    </>}
    {(pose === 'triste') && <>
      <path d="M17 80 L9 93" stroke="#5A7384" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 93 L15 113" stroke="#C98F4A" strokeWidth="3.8" strokeLinecap="round"/>
      <circle cx="15" cy="113" r="3.6" fill="#C98F4A"/>
      <circle cx="9" cy="93" r="4" fill="#5A7384"/>
      <path d="M107 80 L115 93" stroke="#5A7384" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M115 93 L108 113" stroke="#C98F4A" strokeWidth="3.8" strokeLinecap="round"/>
      <circle cx="108" cy="113" r="3.6" fill="#C98F4A"/>
      <circle cx="115" cy="93" r="4" fill="#5A7384"/>
    </>}
    <path d="M15 60 L19 96 Q42 106 65 96 L69 60 Z" fill="#F5B94A" stroke="#9A6420" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M21.500 68 Q22.500 84 24.500 93" stroke="#FFE5A0" strokeWidth="3.2" strokeLinecap="round" opacity=".75"/>
    <path d="M27 68 v7 M42 70 v7 M57 68 v7" stroke="#9A6420" strokeWidth="2.2" strokeLinecap="round" opacity=".5"/>
    <ellipse cx="42" cy="60" rx="27" ry="8.500" fill="#FFF5D7" stroke="#7D96A3" strokeWidth="3"/>
    {(pose === 'triste') && <>
      <path d="M29 72 L38 69 M47 69 L56 72" stroke="#9A6420" strokeWidth="2.4" strokeLinecap="round"/>
    </>}
    <circle cx="34" cy="82" r="3.6" fill="#283852"/>
    <circle cx="35.08" cy="80.74" r="1.1520000000000001" fill="#fff"/>
    <circle cx="50" cy="82" r="3.6" fill="#283852"/>
    <circle cx="51.08" cy="80.74" r="1.1520000000000001" fill="#fff"/>
    {(pose === 'hola') && <>
      <circle cx="26" cy="89" r="4" fill="#FF8FA8" opacity=".5"/>
      <circle cx="58" cy="89" r="4" fill="#FF8FA8" opacity=".5"/>
      <path d="M35.5 90 Q42 96 48.5 90" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
    {(pose === 'alegre') && <>
      <circle cx="26" cy="89" r="4" fill="#FF8FA8" opacity=".5"/>
      <circle cx="58" cy="89" r="4" fill="#FF8FA8" opacity=".5"/>
      <path d="M35.5 90 Q42 99 48.5 90" fill="#fff" stroke="#283852" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
    {(pose === 'triste') && <>
      <path d="M34 87 q-3.2 6 0 8.6 q3.2 -2.6 0 -8.600z" fill="#fff" stroke="#9DBBE8" strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M50 87 q-3.2 6 0 8.6 q3.2 -2.6 0 -8.600z" fill="#fff" stroke="#9DBBE8" strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M35.5 93 Q42 87 48.5 93" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round"/>
    </>}
    <circle cx="81" cy="82" r="3.1" fill="#283852"/>
    <circle cx="81.93" cy="80.915" r="0.9920000000000001" fill="#fff"/>
    <circle cx="93" cy="82" r="3.1" fill="#283852"/>
    <circle cx="93.93" cy="80.915" r="0.9920000000000001" fill="#fff"/>
    {(pose === 'hola') && <>
      <path d="M82 88.5 Q87 94.5 92 88.5" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
    {(pose === 'alegre') && <>
      <path d="M82 88.5 Q87 97.5 92 88.5" fill="#fff" stroke="#283852" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
    {(pose === 'triste') && <>
      <path d="M82 91.5 Q87 85.5 92 91.5" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round"/>
    </>}
    </g>
  </svg>
}
