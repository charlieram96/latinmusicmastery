import { useId, type SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

export function WallClock(props: Props) {
  return <svg {...props} aria-hidden="true" viewBox="0 0 64 68" fill="none">
    <path d="M32 3 V10" stroke="#8F4B34" strokeWidth="3.4" strokeLinecap="round"/>
    <circle cx="32" cy="38" r="27" fill="#DB8868" stroke="#8F4B34" strokeWidth="3"/>
    <circle cx="32" cy="38" r="19.5" fill="#FFF6DC" stroke="#8F4B34" strokeWidth="2.4"/>
    <text x="32" y="29.5" textAnchor="middle" fontFamily="Fredoka,Nunito,sans-serif" fontSize="9" fontWeight="600" fill="#283852">12</text>
    <path d="M32 51.500 v2.600 M18.400 38 h2.600 M43 38 h2.600" stroke="#283852" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M32 38 L25 33.500 M32 38 L41.500 34" stroke="#283852" strokeWidth="3" strokeLinecap="round"/>
    <circle cx="32" cy="38" r="2.800" fill="#F98A0C" stroke="#C2620A" strokeWidth="1.4"/>
  </svg>
}

export function SolfegePoster(props: Props) {
  return <svg {...props} aria-hidden="true" viewBox="0 0 120 134" fill="none">
    <rect x="4" y="7" width="112" height="123" rx="10" fill="#FBEDB8" stroke="#5E9486" strokeWidth="4"/>
    <circle cx="60" cy="7" r="4.600" fill="#E86A5C" stroke="#A8362C" strokeWidth="2"/>
    <g fill="#C4603F" stroke="#C4603F"><ellipse cx="48" cy="45" rx="6.600" ry="5" transform="rotate(-20 48 45)"/><ellipse cx="73" cy="41" rx="6.600" ry="5" transform="rotate(-20 73 41)"/>
    <path d="M53.500 44 V22 L78.500 18 V40" fill="none" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/><path d="M53.500 22 L78.500 18 V24.500 L53.500 28.500 Z" strokeWidth="1.5" strokeLinejoin="round"/></g>
    <text x="60" y="70" textAnchor="middle" fontFamily="Fredoka,Nunito,sans-serif" fontSize="13" fontWeight="600" letterSpacing=".5" fill="#2F5F56">DO · RE · MI</text>
    <path d="M14 84 H106 M14 90 H106 M14 96 H106 M14 102 H106 M14 108 H106" stroke="#5E8A7E" strokeWidth="1.4" strokeLinecap="round"/>
    <g transform="translate(15 76) scale(.186) translate(-227 -99)"><path d="M 268 240 C 267 226 281 219 291 230 C 306 249 285 273 261 262 C 235 251 236 231 250 210 C 264 190 287 169 287 143 C 287 127 283 116 279 111 C 264 120 258 137 261 156 C 265 185 271 214 276 243 C 280 266 288 292 276 308 C 267 320 248 314 248 303 C 248 297 251 294 255 294" stroke="#2F5F56" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/></g>
    <path d="M43 114 H57" stroke="#5E8A7E" strokeWidth="1.4" strokeLinecap="round"/>
    <g fill="#C4603F"><ellipse cx="50" cy="114" rx="4.800" ry="3.700" transform="rotate(-18 50 114)"/><ellipse cx="69" cy="111" rx="4.800" ry="3.700" transform="rotate(-18 69 111)"/><ellipse cx="88" cy="108" rx="4.800" ry="3.700" transform="rotate(-18 88 108)"/></g>
    <path d="M54.300 113 V95 M73.300 110 V92 M92.300 107 V89" stroke="#C4603F" strokeWidth="1.800" strokeLinecap="round"/>
  </svg>
}

export function Harp(props: Props) {
  return <svg {...props} aria-hidden="true" viewBox="0 0 84 132" fill="none">
    <path d="M24 27 V54" stroke="#C9973A" strokeWidth="1.700" strokeLinecap="round"/><path d="M31 25.5 V69" stroke="#C9973A" strokeWidth="1.700" strokeLinecap="round"/><path d="M38 24.5 V83" stroke="#C9973A" strokeWidth="1.700" strokeLinecap="round"/><path d="M45 23 V97" stroke="#C9973A" strokeWidth="1.700" strokeLinecap="round"/><path d="M52 20 V111" stroke="#C9973A" strokeWidth="1.700" strokeLinecap="round"/><path d="M59 16 V116" stroke="#C9973A" strokeWidth="1.700" strokeLinecap="round"/>
    <path d="M14 34 L56 119" stroke="#A9792A" strokeWidth="12.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 34 L56 119" stroke="#F2C55A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 34 C24 8 48 34 67 12" stroke="#A9792A" strokeWidth="11.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 34 C24 8 48 34 67 12" stroke="#F2C55A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M67 12 V118" stroke="#A9792A" strokeWidth="10.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M67 12 V118" stroke="#F2C55A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M20 40 L50 102" stroke="#FFE597" strokeWidth="2.400" strokeLinecap="round" opacity=".8"/>
    <path d="M44 118 H74 a4 4 0 0 1 4 4 v5 H40 v-5 a4 4 0 0 1 4 -4 Z" fill="#F2C55A" stroke="#A9792A" strokeWidth="3" strokeLinejoin="round"/>
    <circle cx="67" cy="11" r="6" fill="#FFE597" stroke="#A9792A" strokeWidth="2.600"/>
  </svg>
}

export function Trumpet(props: Props) {
  return <svg {...props} aria-hidden="true" viewBox="0 0 124 60" fill="none">
    <path d="M36 29 V42 a8 8 0 0 0 8 8 H74 a8 8 0 0 0 8 -8 V29" stroke="#A9792A" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/><path d="M36 29 V42 a8 8 0 0 0 8 8 H74 a8 8 0 0 0 8 -8 V29" stroke="#F2C55A" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 29 H92" stroke="#A9792A" strokeWidth="10.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 29 H92" stroke="#F2C55A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 24.500 L15 26.500 V31.500 L5 33.500 Z" fill="#FFE597" stroke="#A9792A" strokeWidth="2.400" strokeLinejoin="round"/>
    <path d="M88 26 C100 25 108 19 115 9 V49 C108 39 100 33 88 32 Z" fill="#F2C55A" stroke="#A9792A" strokeWidth="3" strokeLinejoin="round"/>
    <ellipse cx="115.500" cy="29" rx="4" ry="20" fill="#FFE597" stroke="#A9792A" strokeWidth="2.600"/>
    <rect x="46" y="17" width="7" height="23" rx="3" fill="#FFE597" stroke="#A9792A" strokeWidth="2.400"/><circle cx="49.5" cy="13" r="3.600" fill="#FFF6DC" stroke="#A9792A" strokeWidth="2.200"/><rect x="56" y="17" width="7" height="23" rx="3" fill="#FFE597" stroke="#A9792A" strokeWidth="2.400"/><circle cx="59.5" cy="13" r="3.600" fill="#FFF6DC" stroke="#A9792A" strokeWidth="2.200"/><rect x="66" y="17" width="7" height="23" rx="3" fill="#FFE597" stroke="#A9792A" strokeWidth="2.400"/><circle cx="69.5" cy="13" r="3.600" fill="#FFF6DC" stroke="#A9792A" strokeWidth="2.200"/>
  </svg>
}

export function Xylophone(props: Props) {
  return <svg {...props} aria-hidden="true" viewBox="0 0 124 92" fill="none">
    <path d="M24 60 L15 88 M100 56 L109 88" stroke="#7A5636" strokeWidth="5" strokeLinecap="round"/>
    <path d="M8 26 L116 33" stroke="#6E4A2B" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 26 L116 33" stroke="#A87B4F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 62 L116 55" stroke="#6E4A2B" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 62 L116 55" stroke="#A87B4F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="13" y="15" width="11" height="58" rx="4" fill="#E0707C" stroke="#944a52" strokeWidth="2.400"/><circle cx="18.5" cy="22" r="1.500" fill="#283852" opacity=".4"/><circle cx="18.5" cy="66" r="1.500" fill="#283852" opacity=".4"/><rect x="27.5" y="17.7" width="11" height="52.6" rx="4" fill="#F0A65E" stroke="#9e6e3e" strokeWidth="2.400"/><circle cx="33" cy="24.7" r="1.500" fill="#283852" opacity=".4"/><circle cx="33" cy="63.3" r="1.500" fill="#283852" opacity=".4"/><rect x="42" y="20.4" width="11" height="47.2" rx="4" fill="#E9CF62" stroke="#9a8941" strokeWidth="2.400"/><circle cx="47.5" cy="27.4" r="1.500" fill="#283852" opacity=".4"/><circle cx="47.5" cy="60.6" r="1.500" fill="#283852" opacity=".4"/><rect x="56.5" y="23.1" width="11" height="41.8" rx="4" fill="#84B988" stroke="#577a5a" strokeWidth="2.400"/><circle cx="62" cy="30.1" r="1.500" fill="#283852" opacity=".4"/><circle cx="62" cy="57.9" r="1.500" fill="#283852" opacity=".4"/><rect x="71" y="25.8" width="11" height="36.4" rx="4" fill="#6DB9C5" stroke="#487a82" strokeWidth="2.400"/><circle cx="76.5" cy="32.8" r="1.500" fill="#283852" opacity=".4"/><circle cx="76.5" cy="55.2" r="1.500" fill="#283852" opacity=".4"/><rect x="85.5" y="28.5" width="11" height="31" rx="4" fill="#7E95C7" stroke="#536283" strokeWidth="2.400"/><circle cx="91" cy="35.5" r="1.500" fill="#283852" opacity=".4"/><circle cx="91" cy="52.5" r="1.500" fill="#283852" opacity=".4"/><rect x="100" y="31.2" width="11" height="25.6" rx="4" fill="#B08FC6" stroke="#745e83" strokeWidth="2.400"/><circle cx="105.5" cy="38.2" r="1.500" fill="#283852" opacity=".4"/><circle cx="105.5" cy="49.8" r="1.500" fill="#283852" opacity=".4"/>
    <path d="M38 9 L60 33" stroke="#8B5E34" strokeWidth="5.400" strokeLinecap="round"/><path d="M38 9 L60 33" stroke="#D6A565" strokeWidth="2.600" strokeLinecap="round"/>
    <path d="M74 7 L54 33" stroke="#8B5E34" strokeWidth="5.400" strokeLinecap="round"/><path d="M74 7 L54 33" stroke="#D6A565" strokeWidth="2.600" strokeLinecap="round"/>
    <circle cx="37" cy="8" r="5.400" fill="#E86A5C" stroke="#A8362C" strokeWidth="2.400"/><circle cx="75" cy="6.500" r="5.400" fill="#5C9BD8" stroke="#346AA3" strokeWidth="2.400"/>
  </svg>
}

export function Window(props: Props) {
  const id = useId()
  return <svg {...props} aria-hidden="true" viewBox="0 0 150 122" fill="none">
    <defs><clipPath id={id+'au-glass'}><rect x="13" y="13" width="124" height="86" rx="5"/></clipPath>
    <linearGradient id={id+'au-sky-d'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FD3EA"></stop><stop offset="1" stopColor="#E8F6D8"></stop></linearGradient>
    <linearGradient id={id+'au-sky-n'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1D2F57"></stop><stop offset="1" stopColor="#4F7C99"></stop></linearGradient></defs>
    <rect x="3" y="3" width="144" height="106" rx="11" fill="#D9AA6E" stroke="#8E6233" strokeWidth="3"/>
    <g clipPath={`url(#${id}au-glass)`}>
    <g className="day-only"><rect x="13" y="13" width="124" height="86" fill={`url(#${id}au-sky-d)`}/>
    <circle cx="110" cy="35" r="11.500" fill="#FFD95E" stroke="#E0A21A" strokeWidth="2.600"/>
    <path d="M27 46 H56 a7 7 0 0 0 1 -14 a10 10 0 0 0 -19 -3 a7.500 7.500 0 0 0 -11.500 4.500 a6.500 6.500 0 0 0 0.500 12.500 Z" fill="#fff" stroke="#B3D1E8" strokeWidth="2.200" strokeLinejoin="round"/>
    <path d="M10 100 V80 Q38 62 70 78 T140 72 V100 Z" fill="#A6D994" stroke="#7CBB68" strokeWidth="2.400" strokeLinejoin="round"/>
    <path d="M10 100 V90 Q48 76 88 90 T140 86 V100 Z" fill="#86C777" stroke="#5E9A3B" strokeWidth="2.400" strokeLinejoin="round"/></g>
    <g className="night-only"><rect x="13" y="13" width="124" height="86" fill={`url(#${id}au-sky-n)`}/>
    <path d="M114 22 A14 14 0 1 0 122 44 A11 11 0 0 1 114 22 Z" fill="#FFF1B8" stroke="#D9B84A" strokeWidth="2.400" strokeLinejoin="round"/>
    <g fill="#FFF6D0"><circle cx="30" cy="28" r="1.800"/><circle cx="52" cy="44" r="1.500"/><circle cx="64" cy="24" r="2"/><circle cx="88" cy="50" r="1.500"/><circle cx="40" cy="60" r="1.400"/><path d="M84 26 l1.600 4.400 l4.400 1.600 l-4.400 1.600 l-1.600 4.400 l-1.600 -4.400 l-4.400 -1.600 l4.400 -1.600 Z"/></g>
    <path d="M10 100 V80 Q38 62 70 78 T140 72 V100 Z" fill="#3E5F74" stroke="#2C485B" strokeWidth="2.400" strokeLinejoin="round"/>
    <path d="M10 100 V90 Q48 76 88 90 T140 86 V100 Z" fill="#30506A" stroke="#223C52" strokeWidth="2.400" strokeLinejoin="round"/></g>
    <path d="M33 13 H53 L23 99 H3 Z" fill="#fff" opacity=".2"/><path d="M62 13 H69 L39 99 H32 Z" fill="#fff" opacity=".13"/>
    </g>
    <rect x="13" y="13" width="124" height="86" rx="5" stroke="#8E6233" strokeWidth="2.600"/>
    <path d="M75 13 V99 M13 56 H137" stroke="#8E6233" strokeWidth="7.400"/><path d="M75 14 V98 M14 56 H136" stroke="#E9C38B" strokeWidth="3.400"/>
    <rect x="1.500" y="106" width="147" height="12" rx="5" fill="#E9C38B" stroke="#8E6233" strokeWidth="3"/>
  </svg>
}

export function Drums(props: Props) {
  return <svg {...props} aria-hidden="true" viewBox="0 0 232 164" fill="none">
    <path d="M36 158 V34 M36 142 L21 159 M36 142 L51 159" stroke="#7D96A3" strokeWidth="4" strokeLinecap="round"/><path d="M196 158 V34 M196 142 L181 159 M196 142 L211 159" stroke="#7D96A3" strokeWidth="4" strokeLinecap="round"/><g transform="rotate(-9 36 34)"><ellipse cx="36" cy="34" rx="32" ry="7.500" fill="#EBC565" stroke="#A9812C" strokeWidth="3"/><ellipse cx="36" cy="31.5" rx="8" ry="3.400" fill="#F8E09A" stroke="#A9812C" strokeWidth="2.200"/></g><g transform="rotate(9 196 28)"><ellipse cx="196" cy="28" rx="32" ry="7.500" fill="#EBC565" stroke="#A9812C" strokeWidth="3"/><ellipse cx="196" cy="25.5" rx="8" ry="3.400" fill="#F8E09A" stroke="#A9812C" strokeWidth="2.200"/></g>
    <path d="M88 152 L79 161 M144 152 L153 161" stroke="#7D96A3" strokeWidth="4.400" strokeLinecap="round"/>
    <path d="M116 80 V70" stroke="#7D96A3" strokeWidth="4.400" strokeLinecap="round"/>
    <circle cx="116" cy="114" r="44" fill="#DFC48E" stroke="#9A7B43" strokeWidth="3"/>
    <circle cx="116" cy="114" r="34.500" fill="#7FB0BD" stroke="#4C7C89" strokeWidth="3"/>
    <path d="M92 100 Q98 88 110 84" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" opacity=".35"/>
    <g stroke="#FFF6DC" strokeLinecap="round" strokeLinejoin="round"><path d="M120.500 124 V98 q11 3 12 15" strokeWidth="4.400"/></g><ellipse cx="112.500" cy="125" rx="8.600" ry="6.600" transform="rotate(-20 112.500 125)" fill="#FFF6DC"/>
    <path d="M71 46 L75 78 Q91 84 107 78 L111 46 Z" fill="#DC846D" stroke="#9A4A3B" strokeWidth="3" strokeLinejoin="round"/><path d="M80 56 v9 M91 58 v9 M102 56 v9" stroke="#9A4A3B" strokeWidth="2.200" strokeLinecap="round" opacity=".5"/><ellipse cx="91" cy="46" rx="20" ry="6.500" fill="#FFF1CD" stroke="#7D96A3" strokeWidth="3"/><path d="M121 46 L125 78 Q141 84 157 78 L161 46 Z" fill="#DC846D" stroke="#9A4A3B" strokeWidth="3" strokeLinejoin="round"/><path d="M130 56 v9 M141 58 v9 M152 56 v9" stroke="#9A4A3B" strokeWidth="2.200" strokeLinecap="round" opacity=".5"/><ellipse cx="141" cy="46" rx="20" ry="6.500" fill="#FFF1CD" stroke="#7D96A3" strokeWidth="3"/>
  </svg>
}

export function WallLight(props: Props) {
  const id = useId()
  return <svg {...props} aria-hidden="true" viewBox="0 0 44 70" fill="none">
    <defs><radialGradient id={id+'au-lamp-auto'} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFE9A0" stopOpacity=".75"></stop><stop offset="1" stopColor="#FFE9A0" stopOpacity="0"></stop></radialGradient></defs>
    <g className="night-only"><circle cx="22" cy="36" r="44" fill={`url(#${id}au-lamp-auto)`}/><path d="M9 30 L-5 68 H49 L35 30 Z" fill="#FFE9A0" opacity=".3"/></g>
    <rect x="17" y="38" width="10" height="28" rx="5" fill="#A87B55" stroke="#6A4A30" strokeWidth="2.600"/>
    <path d="M22 44 V34" stroke="#6A4A30" strokeWidth="5.600" strokeLinecap="round"/><path d="M22 44 V34" stroke="#D3A76C" strokeWidth="2.400" strokeLinecap="round"/>
    <g className="day-only"><circle cx="22" cy="32" r="6" fill="#E4DCC2" stroke="#A9A088" strokeWidth="2.200"/></g><g className="night-only"><circle cx="22" cy="32" r="6" fill="#FFF4B2" stroke="#E0A21A" strokeWidth="2.200"/><path d="M10 40 L6 46 M22 43 V50 M34 40 L38 46" stroke="#FFD86B" strokeWidth="2.400" strokeLinecap="round"/></g>
    <path d="M14 9 H30 L36 30 H8 Z" fill="#EFC681" stroke="#A9792A" strokeWidth="2.800" strokeLinejoin="round"/>
    <path d="M17 13.500 L14.500 25" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" opacity=".5"/>
  </svg>
}

export function ChalkDrums(props: Props) {
  return <svg {...props} aria-hidden="true" viewBox="0 0 260 164" fill="none">
    <path d="M130 94 V144 M130 142 L103 159 M130 142 L157 159 M130 134 V160" stroke="var(--au-chalk)" strokeWidth="3.600" strokeLinecap="round"/>
    <path d="M96 16 L165 52" stroke="var(--au-chalk)" strokeWidth="8" strokeLinecap="round"/><path d="M96 16 L165 52" stroke="#E4AA68" strokeWidth="4.400" strokeLinecap="round"/>
    <path d="M164 16 L95 52" stroke="var(--au-chalk)" strokeWidth="8" strokeLinecap="round"/><path d="M164 16 L95 52" stroke="#E4AA68" strokeWidth="4.400" strokeLinecap="round"/>
    <path d="M130 70 V94" stroke="var(--au-chalk)" strokeWidth="3.600" strokeLinecap="round"/>
    <path d="M121 44 H139 L144 70 H116 Z" fill="#7D96A3" stroke="var(--au-chalk)" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M38 68 L44 106 Q80 118 116 106 L122 68 Z" fill="#8CA5B7" stroke="var(--au-chalk)" strokeWidth="3.400" strokeLinejoin="round"/>
    <path d="M56 80 v10 M80 83 v10 M104 80 v10" stroke="var(--au-chalk)" strokeWidth="2.400" strokeLinecap="round" opacity=".7"/>
    <ellipse cx="80" cy="68" rx="42" ry="12" fill="#FFF1C5" stroke="#FFBD4C" strokeWidth="4.600"/>
    <path d="M140 70 L145 104 Q176 114 207 104 L212 70 Z" fill="#8CA5B7" stroke="var(--au-chalk)" strokeWidth="3.400" strokeLinejoin="round"/>
    <path d="M156 81 v9 M176 84 v9 M196 81 v9" stroke="var(--au-chalk)" strokeWidth="2.400" strokeLinecap="round" opacity=".7"/>
    <ellipse cx="176" cy="70" rx="36" ry="10.500" fill="#FFF1C5" stroke="#FFBD4C" strokeWidth="4.600"/>
    <path d="M26 25 l2.6999999999999997 6.3 l6.3 2.6999999999999997 l-6.3 2.6999999999999997 l-2.6999999999999997 6.3 l-2.6999999999999997 -6.3 l-6.3 -2.6999999999999997 l6.3 -2.6999999999999997 Z" fill="var(--au-chalk)"/><path d="M236 33 l2.1 4.8999999999999995 l4.8999999999999995 2.1 l-4.8999999999999995 2.1 l-2.1 4.8999999999999995 l-2.1 -4.8999999999999995 l-4.8999999999999995 -2.1 l4.8999999999999995 -2.1 Z" fill="var(--au-chalk)"/><path d="M228 124 l1.7999999999999998 4.199999999999999 l4.199999999999999 1.7999999999999998 l-4.199999999999999 1.7999999999999998 l-1.7999999999999998 4.199999999999999 l-1.7999999999999998 -4.199999999999999 l-4.199999999999999 -1.7999999999999998 l4.199999999999999 -1.7999999999999998 Z" fill="var(--au-chalk)"/><path d="M34 123 l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5 Z" fill="var(--au-chalk)"/>
    <g stroke="var(--au-chalk)" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".9"><path d="M222 86 V68 l10 -3 v17"/><path d="M16 84 V66"/></g>
    <g fill="var(--au-chalk)" opacity=".9"><ellipse cx="218.500" cy="87" rx="4.400" ry="3.400"/><ellipse cx="228.500" cy="83" rx="4.400" ry="3.400"/><ellipse cx="12.500" cy="85" rx="4.400" ry="3.400"/></g>
  </svg>
}

const SHIRT = ['#77B6CA', '#E9AD64', '#A695CC', '#80B6A0', '#D5828D']
const HAIR = ['#513C35', '#8B5636', '#342F38', '#BF8545', '#603E32']
const SKIN = ['#E6B48C', '#B97C56', '#E3A47F', '#975F43', '#D8A477']
const dk = (hex: string, factor: number) => '#' + [1,3,5].map(i => Math.round(parseInt(hex.slice(i,i+2),16)*factor).toString(16).padStart(2,'0')).join('')
export function Pupil({i, row, ...props}: Props & {i:number; row:number}) {
  const k = (i + row) % 5
  const shirt = SHIRT[k], hair = HAIR[k], skin = SKIN[k]
  const sl = dk(shirt, 0.66), hl = dk(hair, 0.62), kl = dk(skin, 0.7)
  const tail = i % 2 === 1
  const bun = !tail && (i + row) % 4 === 0
  return <svg {...props} viewBox="0 0 180 152" fill="none" aria-hidden="true">
    <path d="M20 98 V147 M160 98 V147" stroke="#5A7D85" strokeWidth="5.400" strokeLinecap="round"/>
    <path d="M11 80 H169 a5 5 0 0 1 5 5 v8 a5 5 0 0 1 -5 5 H11 a5 5 0 0 1 -5 -5 v-8 a5 5 0 0 1 5 -5 Z" fill="#DDA568" stroke="#93602F" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M22 71 L37 68.500 L52 70 L55 80.500 L39 79.500 L20 82 Z" fill="#fff" stroke="#8FA0B3" strokeWidth="2.200" strokeLinejoin="round"/><path d="M37 68.500 L39 79.500" stroke="#8FA0B3" strokeWidth="1.800"/>
    <path d="M132 77 L154 71" stroke="#A8362C" strokeWidth="6.400" strokeLinecap="round"/><path d="M132 77 L154 71" stroke="#E86A5C" strokeWidth="3.400" strokeLinecap="round"/>
    <path d="M64 96 Q46 92 42 81" stroke={sl} strokeWidth="17" strokeLinecap="round"/><path d="M64 96 Q46 92 42 81" stroke={shirt} strokeWidth="11.500" strokeLinecap="round"/>
    <path d="M116 96 Q134 92 138 81" stroke={sl} strokeWidth="17" strokeLinecap="round"/><path d="M116 96 Q134 92 138 81" stroke={shirt} strokeWidth="11.500" strokeLinecap="round"/>
    <circle cx="41" cy="77" r="6.400" fill={skin} stroke={kl} strokeWidth="2.400"/><circle cx="139" cy="77" r="6.400" fill={skin} stroke={kl} strokeWidth="2.400"/>
    <path d="M58 134 V99 Q58 79 78 77 H102 Q122 79 122 99 V134 Z" fill={shirt} stroke={sl} strokeWidth="3" strokeLinejoin="round"/>
    <rect x="82" y="64" width="16" height="16" rx="5" fill={skin} stroke={kl} strokeWidth="2.400"/>
    <circle cx="64.500" cy="50" r="5.600" fill={skin} stroke={kl} strokeWidth="2.400"/><circle cx="115.500" cy="50" r="5.600" fill={skin} stroke={kl} strokeWidth="2.400"/>
    {bun && <circle cx="90" cy="18" r="10.500" fill={hair} stroke={hl} strokeWidth="3"/>}
    {tail && <path d="M110 33 Q134 30 132 55 Q130 70 119 73 Q125 57 112 50 Z" fill={hair} stroke={hl} strokeWidth="3" strokeLinejoin="round"/>}
    <path d="M64.500 50 A25.500 25.500 0 1 1 115.500 50 Q116.500 62 107 67.500 Q90 72 73 67.500 Q63.500 62 64.500 50 Z" fill={hair} stroke={hl} strokeWidth="3" strokeLinejoin="round"/>
    <path d="M75 35 Q82 26 95 25" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".22"/>
    {tail && <circle cx="113.500" cy="40" r="4.400" fill="#FF8FA8" stroke="#C9566A" strokeWidth="2.200"/>}
    <path d="M64 136 V148 M116 136 V148" stroke="#2F5564" strokeWidth="5.400" strokeLinecap="round"/>
    <rect x="57" y="104" width="66" height="32" rx="9" fill="#4F7F93" stroke="#2F5564" strokeWidth="3"/>
    <path d="M67 114 H113 M67 124 H113" stroke="#2F5564" strokeWidth="2.400" strokeLinecap="round" opacity=".55"/>
  </svg>
}
