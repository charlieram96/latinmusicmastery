import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

export function Owl(props: Props) {
  return <svg {...props} viewBox="0 0 120 130" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <ellipse cx="60" cy="126" rx="28" ry="3.2" fill="#283852" opacity=".12"/>
    <path d="M48 118 v7 M43 125 h10 M72 118 v7 M67 125 h10" stroke="#C2620A" strokeWidth="3.2" strokeLinecap="round"/>
    <path d="M29 44 L24 19 L49 32 Z M91 44 L96 19 L71 32 Z" fill="#E9B872" stroke="#99662B" strokeWidth="3.2" strokeLinejoin="round"/>
    <path d="M60 24 C92 24 102 51 102 77 C102 104 84 122 60 122 C36 122 18 104 18 77 C18 51 28 24 60 24 Z" fill="#E9B872" stroke="#99662B" strokeWidth="3.2"/>
    <ellipse cx="60" cy="97" rx="24" ry="21" fill="#FFF1D6"/>
    <path d="M50 91 q4 4 8 0 M62 91 q4 4 8 0 M56 101 q4 4 8 0" stroke="#E2B77A" strokeWidth="2.4" strokeLinecap="round"/>
    <path d="M19 71 C13 87 17 105 30 111 C30 97 28 83 19 71Z M101 71 C107 87 103 105 90 111 C90 97 92 83 101 71Z" fill="#C98F4A" stroke="#99662B" strokeWidth="3" strokeLinejoin="round"/>
    <circle cx="44" cy="60" r="15" fill="#fff" stroke="#99662B" strokeWidth="3"/>
    <circle cx="76" cy="60" r="15" fill="#fff" stroke="#99662B" strokeWidth="3"/>
    <circle cx="46" cy="62" r="5.4" fill="#283852"/>
    <circle cx="47.62" cy="60.11" r="1.7280000000000002" fill="#fff"/>
    <circle cx="74" cy="62" r="5.4" fill="#283852"/>
    <circle cx="75.62" cy="60.11" r="1.7280000000000002" fill="#fff"/>
    <path d="M60 68 L54 76 L60 84 L66 76 Z" fill="#F98A0C" stroke="#C2620A" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M44 22 V31 Q60 38 76 31 V22" fill="#4A5A8C" stroke="#283852" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M30 20 L60 8 L90 20 L60 32 Z" fill="#5C6EA8" stroke="#283852" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M84 21 V34" stroke="#FFC233" strokeWidth="2.6" strokeLinecap="round"/>
    <circle cx="84" cy="37" r="3.4" fill="#FFC233"/>
  </svg>
}

export function Spider(props: Props) {
  return <svg {...props} viewBox="0 0 100 120" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M50 0 V50" stroke="#9AA6C4" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M33 66 Q14 56 9 70" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    <g transform="translate(100 0) scale(-1 1)">
    <path d="M33 66 Q14 56 9 70" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    </g>
    <path d="M31 75 Q10 73 7 87" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    <g transform="translate(100 0) scale(-1 1)">
    <path d="M31 75 Q10 73 7 87" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    </g>
    <path d="M33 84 Q15 90 14 104" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    <g transform="translate(100 0) scale(-1 1)">
    <path d="M33 84 Q15 90 14 104" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    </g>
    <path d="M39 91 Q28 102 30 114" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    <g transform="translate(100 0) scale(-1 1)">
    <path d="M39 91 Q28 102 30 114" stroke="#3E4C7A" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
    </g>
    <circle cx="50" cy="76" r="24" fill="#93A6D8" stroke="#3E4C7A" strokeWidth="3.2"/>
    <path d="M34 66 Q39 57 49 56" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".55"/>
    <circle cx="42" cy="72" r="3.8" fill="#283852"/>
    <circle cx="43.14" cy="70.67" r="1.216" fill="#fff"/>
    <circle cx="58" cy="72" r="3.8" fill="#283852"/>
    <circle cx="59.14" cy="70.67" r="1.216" fill="#fff"/>
    <circle cx="35" cy="81" r="4" fill="#FF8FA8" opacity=".5"/>
    <circle cx="65" cy="81" r="4" fill="#FF8FA8" opacity=".5"/>
    <path d="M43.5 82 Q50 88 56.5 82" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round"/>
  </svg>
}

export function Butterfly(props: Props) {
  return <svg {...props} viewBox="0 0 64 56" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M30 28 C23 5 1 5 4 24 C6 35 20 35 30 28Z" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M34 28 C41 5 63 5 60 24 C58 35 44 35 34 28Z" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M30 30 C18 32 9 40 15 48 C21 55 30 43 30 30Z" fill="#FFCF8F" stroke="#C98432" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M34 30 C46 32 55 40 49 48 C43 55 34 43 34 30Z" fill="#FFCF8F" stroke="#C98432" strokeWidth="2.6" strokeLinejoin="round"/>
    <circle cx="16" cy="19" r="3.4" fill="#fff" opacity=".8"/>
    <circle cx="48" cy="19" r="3.4" fill="#fff" opacity=".8"/>
    <path d="M30 17 Q27 8 22 7 M34 17 Q37 8 42 7" stroke="#283852" strokeWidth="2.2" strokeLinecap="round"/>
    <circle cx="21.500" cy="7" r="2" fill="#283852"/>
    <circle cx="42.500" cy="7" r="2" fill="#283852"/>
    <rect x="28" y="15" width="8" height="30" rx="4" fill="#7251B1" stroke="#4E3688" strokeWidth="2"/>
    <circle cx="30.500" cy="21" r="1.2" fill="#fff"/>
    <circle cx="33.500" cy="21" r="1.2" fill="#fff"/>
  </svg>
}

export function Sprout(props: Props) {
  return <svg {...props} viewBox="0 0 40 44" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <ellipse cx="20" cy="40" rx="13" ry="3.6" fill="#B98A5E" opacity=".55"/>
    <path d="M20 40 V22" stroke="#5E9A3B" strokeWidth="3.4" strokeLinecap="round"/>
    <path d="M20 27 Q8 25 7 13 Q19 13 20 27Z M20 23 Q32 21 33 9 Q21 9 20 23Z" fill="#BCE79C" stroke="#5E9A3B" strokeWidth="2.4" strokeLinejoin="round"/>
  </svg>
}

export function Sunflower(props: Props) {
  return <svg {...props} viewBox="0 0 48 62" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M24 60 V32" stroke="#5E9A3B" strokeWidth="3.6" strokeLinecap="round"/>
    <path d="M24 50 Q11 48 10 37 Q22 38 24 50Z M24 45 Q37 43 38 32 Q26 33 24 45Z" fill="#BCE79C" stroke="#5E9A3B" strokeWidth="2.2" strokeLinejoin="round"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(0 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(36 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(72 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(108 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(144 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(180 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(216 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(252 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(288 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(324 24 20)" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2"/>
    <circle cx="24" cy="20" r="9" fill="#A8703C" stroke="#7A4B22" strokeWidth="2.2"/>
    <circle cx="20.800" cy="18.500" r="1.500" fill="#FFF1B8"/>
    <circle cx="27.200" cy="18.500" r="1.500" fill="#FFF1B8"/>
    <path d="M20.500 22.500 Q24 26 27.500 22.500" stroke="#FFF1B8" strokeWidth="1.800" strokeLinecap="round"/>
  </svg>
}

export function Bird(props: Props) {
  return <svg {...props} viewBox="0 0 52 46" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M21 37 v6 M29 37 v6" stroke="#C2620A" strokeWidth="2.6" strokeLinecap="round"/>
    <path d="M38 22 L49 15 L46 28Z" fill="#A9CDF8" stroke="#4377B8" strokeWidth="2.4" strokeLinejoin="round"/>
    <ellipse cx="25" cy="25" rx="16" ry="14" fill="#A9CDF8" stroke="#4377B8" strokeWidth="2.8"/>
    <ellipse cx="22" cy="30" rx="8.500" ry="6" fill="#E3EFFD"/>
    <path d="M25 23 Q38 21 39 31 Q29 34 25 23Z" fill="#7FB0EC" stroke="#4377B8" strokeWidth="2.2" strokeLinejoin="round"/>
    <path d="M10 22 L2 25.500 L10 29Z" fill="#F98A0C" stroke="#C2620A" strokeWidth="2" strokeLinejoin="round"/>
    <circle cx="16" cy="21" r="2.8" fill="#283852"/>
    <circle cx="16.84" cy="20.02" r="0.8959999999999999" fill="#fff"/>
    <circle cx="13" cy="28" r="2.6" fill="#FF8FA8" opacity=".5"/>
  </svg>
}

export function Sun(props: Props) {
  return <svg {...props} viewBox="0 0 120 120" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <g stroke="#FFC233" strokeWidth="6" strokeLinecap="round">
    <line x1="98.0" y1="60.0" x2="111.0" y2="60.0"/>
    <line x1="92.9" y1="79.0" x2="99.8" y2="83.0"/>
    <line x1="79.0" y1="92.9" x2="85.5" y2="104.2"/>
    <line x1="60.0" y1="98.0" x2="60.0" y2="106.0"/>
    <line x1="41.0" y1="92.9" x2="34.5" y2="104.2"/>
    <line x1="27.1" y1="79.0" x2="20.2" y2="83.0"/>
    <line x1="22.0" y1="60.0" x2="9.0" y2="60.0"/>
    <line x1="27.1" y1="41.0" x2="20.2" y2="37.0"/>
    <line x1="41.0" y1="27.1" x2="34.5" y2="15.8"/>
    <line x1="60.0" y1="22.0" x2="60.0" y2="14.0"/>
    <line x1="79.0" y1="27.1" x2="85.5" y2="15.8"/>
    <line x1="92.9" y1="41.0" x2="99.8" y2="37.0"/>
    </g>
    <circle cx="60" cy="60" r="28" fill="#FFD95E" stroke="#E0A21A" strokeWidth="3.2"/>
    <circle cx="51" cy="56" r="3.6" fill="#283852"/>
    <circle cx="52.08" cy="54.74" r="1.1520000000000001" fill="#fff"/>
    <circle cx="69" cy="56" r="3.6" fill="#283852"/>
    <circle cx="70.08" cy="54.74" r="1.1520000000000001" fill="#fff"/>
    <circle cx="44" cy="66" r="4.6" fill="#FF8FA8" opacity=".5"/>
    <circle cx="76" cy="66" r="4.6" fill="#FF8FA8" opacity=".5"/>
    <path d="M52.5 66 Q60 73 67.5 66" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round"/>
  </svg>
}

export function Moon(props: Props) {
  return <svg {...props} viewBox="0 0 100 100" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M66 12 A40 40 0 1 0 88 66 A31 31 0 0 1 66 12 Z" fill="#FFF1B8" stroke="#D9B84A" strokeWidth="3.2" strokeLinejoin="round"/>
    <circle cx="44" cy="50" r="3.3" fill="#283852"/>
    <circle cx="44.99" cy="48.845" r="1.056" fill="#fff"/>
    <circle cx="38" cy="59" r="3.6" fill="#FF8FA8" opacity=".5"/>
    <path d="M40 62 Q46 67 52 62" fill="none" stroke="#283852" strokeWidth="2.6" strokeLinecap="round"/>
  </svg>
}

export function Cloud(props: Props) {
  return <svg {...props} viewBox="0 0 124 62" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M24 54 H98 a16 16 0 0 0 2 -32 a22 22 0 0 0 -42 -7 a16 16 0 0 0 -25 10 a14.5 14.5 0 0 0 -9 29 Z" fill="var(--course-cloud)" stroke="var(--course-cloud-line)" strokeWidth="3" strokeLinejoin="round"/>
  </svg>
}

export function Bush(props: Props) {
  return <svg {...props} viewBox="0 0 110 60" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M8 58 a16 16 0 0 1 8 -30 a22 22 0 0 1 40 -10 a20 20 0 0 1 36 12 a15 15 0 0 1 10 28 Z" fill="var(--course-hill2)" stroke="var(--course-hill-line)" strokeWidth="3" strokeLinejoin="round"/>
    <circle cx="34" cy="34" r="3" fill="#FFA3B0"/>
    <circle cx="62" cy="26" r="3" fill="#FFE887"/>
    <circle cx="80" cy="40" r="3" fill="#C8B2EC"/>
  </svg>
}

export function Spark(props: Props) {
  return <svg {...props} viewBox="0 0 80 80" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <g stroke="#F98A0C" strokeWidth="5" strokeLinecap="round">
    <line x1="54.0" y1="40.0" x2="74.0" y2="40.0"/>
    <line x1="49.9" y1="49.9" x2="58.4" y2="58.4"/>
    <line x1="40.0" y1="54.0" x2="40.0" y2="74.0"/>
    <line x1="30.1" y1="49.9" x2="21.6" y2="58.4"/>
    <line x1="26.0" y1="40.0" x2="6.0" y2="40.0"/>
    <line x1="30.1" y1="30.1" x2="21.6" y2="21.6"/>
    <line x1="40.0" y1="26.0" x2="40.0" y2="6.0"/>
    <line x1="49.9" y1="30.1" x2="58.4" y2="21.6"/>
    </g>
    <circle cx="40" cy="40" r="5" fill="#F98A0C"/>
  </svg>
}

export function GoldStar(props: Props) {
  return <svg {...props} viewBox="0 0 40 40" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M20 4 L24.8 14.5 L36 16 L27.8 23.8 L30 35 L20 29.5 L10 35 L12.2 23.8 L4 16 L15.2 14.5 Z" fill="#FFD45C" stroke="#E0A21A" strokeWidth="2.6" strokeLinejoin="round"/>
  </svg>
}

export function Chest(props: Props) {
  return <svg {...props} viewBox="0 0 48 44" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M6 20 V37 a3 3 0 0 0 3 3 H39 a3 3 0 0 0 3 -3 V20 Z" fill="#E9B872" stroke="#99662B" strokeWidth="2.8" strokeLinejoin="round"/>
    <path d="M6 20 C6 10 12 5 24 5 C36 5 42 10 42 20 Z" fill="#F4CE93" stroke="#99662B" strokeWidth="2.8" strokeLinejoin="round"/>
    <rect x="20" y="16" width="8" height="10" rx="2" fill="#FFD95E" stroke="#99662B" strokeWidth="2.4"/>
    <path d="M14 6 V20 M34 6 V20" stroke="#99662B" strokeWidth="2.4" opacity=".5"/>
  </svg>
}

export function NoteFace(props: Props) {
  return <svg {...props} viewBox="0 0 34 17" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <circle cx="8" cy="5" r="2.8" fill="#283852"/>
    <circle cx="26" cy="5" r="2.8" fill="#283852"/>
    <circle cx="8.900" cy="4.100" r=".9" fill="#fff"/>
    <circle cx="26.900" cy="4.100" r=".9" fill="#fff"/>
    <path d="M11 10 Q17 16 23 10" stroke="#283852" strokeWidth="2.4" strokeLinecap="round"/>
  </svg>
}

export function Flower({tone = 0, ...props}: Props & { tone?: number }) {
  const [petal, edge] = [['#FFA3B0','#C9566A'],['#FFCF8F','#C98432'],['#C8B2EC','#7251B1'],['#A9CDF8','#4377B8'],['#FFE887','#B8982A']][tone % 5]
  return <svg {...props} viewBox="0 0 44 76" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
    <path d="M22 74 V32" stroke="#5E9A3B" strokeWidth="3.6" strokeLinecap="round"/>
    <path d="M22 60 Q8 56 7 44 Q19 46 22 60 Z M22 52 Q36 48 37 37 Q25 39 22 52 Z" fill="#BCE79C" stroke="#5E9A3B" strokeWidth="2.4" strokeLinejoin="round"/>
    <circle cx="22.0" cy="10.0" r="7.4" fill={petal} stroke={edge} strokeWidth="2.4"/>
    <circle cx="31.5" cy="16.9" r="7.4" fill={petal} stroke={edge} strokeWidth="2.4"/>
    <circle cx="27.9" cy="28.1" r="7.4" fill={petal} stroke={edge} strokeWidth="2.4"/>
    <circle cx="16.1" cy="28.1" r="7.4" fill={petal} stroke={edge} strokeWidth="2.4"/>
    <circle cx="12.5" cy="16.9" r="7.4" fill={petal} stroke={edge} strokeWidth="2.4"/>
    <circle cx="22" cy="20" r="6.4" fill="#FFD95E" stroke="#E0A21A" strokeWidth="2.4"/>
  </svg>
}
