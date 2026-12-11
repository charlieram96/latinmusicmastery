// "Mi aula musical": the kids classroom of the instrument courses (the app's TimbalTheater),
// redrawn in the approved paper-cut family of kidsart.mjs: flat fills, a rounded outline in a
// darker tone of the same hue, no emoji. The room keeps every element the app has: ceiling
// lights, the header with the scene name, Día / Noche / Animaciones, the wall clock, the
// DO · RE · MI poster, harp, trumpet, xylophone, the window, the guide, the percussion set, two
// wall lamps, the blackboard with its chalk tray, two rows of five pupils and the caption.
// Everything is sized in design pixels: the stage fits the room to the space it gets (see fit).
import { icon, S, clefPath } from './kit.mjs'

const INK = '#283852'
const CLEF = clefPath().match(/ d="([^"]+)"/)[1]
const r1 = (n) => Math.round(n * 10) / 10
const art = (vb, w, ratio, inner, { label = '', x = '' } = {}) => `<svg ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} viewBox="${vb}" width="${r1(w)}" height="${r1(w * ratio)}" fill="none" style="display:block;flex:none;overflow:visible;${x}">${inner}</svg>`
/** A darker tone of a colour: the outline of a paper-cut shape. */
const dk = (hex, f = 0.68) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')
/** A tube or a wooden bar: one path drawn twice, outline under fill. */
const tube = (d, w, fill, line, extra = 4.6) => `<path d="${d}" stroke="${line}" stroke-width="${w + extra}" stroke-linecap="round" stroke-linejoin="round"></path><path d="${d}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"></path>`

// ---------- the room's own colours (day and night) ----------
// A fitted stage defines --u from container units, and a custom property is evaluated where it is
// used: inside a video picture (itself a container) one "design pixel" would follow the picture's
// width. The room computes --u once (a registered length) and hands that value to its pictures.
export const AULA_CSS = `
.lmm.kids{--au-wall:#CDEBE0;--au-wall2:#BCE0D3;--au-floor:#EBCB98;--au-floor2:#DDB57C;--au-trim:#C4935A;--au-trim-line:#8E6233;--au-trim-hi:#E6C08C;--au-board:#2C5A4E;--au-board2:#234A40;--au-board-line:#17352E;--au-chalk:#F6EFD6;--au-chalk2:#C5DACB;--au-ceil:#AEC6B6;--au-ceil-line:#8DAA99;--au-light:#FFF6CC;--au-rug:#C6E0C9;--au-rug-line:#A5CDB3;--au-ink:#284B50;--au-ink2:#3C6166;--au-floor-ink:#5A3D12;--au-cone:0;--au-tip:#FFF9EB}
.lmm.kids.dark{--au-wall:#2E4756;--au-wall2:#263D4B;--au-floor:#55636C;--au-floor2:#48555E;--au-trim:#B08A58;--au-trim-line:#6B4F2E;--au-trim-hi:#D2AE78;--au-board:#21443C;--au-board2:#193630;--au-board-line:#0E221D;--au-chalk:#F2E7C9;--au-chalk2:#A9C4B4;--au-ceil:#3D5560;--au-ceil-line:#2A3F49;--au-light:#FFE9A0;--au-rug:#4A6C76;--au-rug-line:#3C5B64;--au-ink:#F2E7C9;--au-ink2:#C8D6D2;--au-floor-ink:#F2E7C9;--au-cone:1;--au-tip:#2B3157}
@property --au-u{syntax:'<length>';inherits:true;initial-value:1px}
.au-fit{--au-u:var(--u,1px)}
.au-fit [data-picture-slot]{--u:var(--au-u)}
@keyframes au-sway{0%,100%{transform:rotate(-1.3deg)}50%{transform:rotate(1.3deg)}}
@keyframes au-ping{0%{box-shadow:0 0 0 0 rgba(249,138,12,.55)}70%,100%{box-shadow:0 0 0 9px rgba(249,138,12,0)}}
@keyframes au-jump{0%,100%{transform:translateY(0)}45%{transform:translateY(-14%)}}
@keyframes au-twinkle{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.08)}}
.au-pupil{transform-origin:50% 100%;animation:au-sway 7s ease-in-out infinite}
.au-hot:hover .au-dot,.au-hot:focus-visible .au-dot{transform:scale(1.25)}
.au-hot:focus-visible{outline:3px solid #F58210;outline-offset:3px}
.au-chalk:hover{background:rgba(246,239,214,.14)!important}
@media (prefers-reduced-motion:reduce){.au *{animation:none!important}}
`

// ---------- wall decorations ----------
export const reloj = (w = 52) => art('0 0 64 68', w, 68 / 64, `
<path d="M32 3 V10" stroke="#8F4B34" stroke-width="3.4" stroke-linecap="round"></path>
<circle cx="32" cy="38" r="27" fill="#DB8868" stroke="#8F4B34" stroke-width="3"></circle>
<circle cx="32" cy="38" r="19.5" fill="#FFF6DC" stroke="#8F4B34" stroke-width="2.4"></circle>
<text x="32" y="29.5" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-size="9" font-weight="600" fill="${INK}">12</text>
<path d="M32 51.500 v2.600 M18.400 38 h2.600 M43 38 h2.600" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"></path>
<path d="M32 38 L25 33.500 M32 38 L41.500 34" stroke="${INK}" stroke-width="3" stroke-linecap="round"></path>
<circle cx="32" cy="38" r="2.800" fill="#F98A0C" stroke="#C2620A" stroke-width="1.4"></circle>`, { label: 'Reloj de pared' })

export const cartel = (w = 96) => art('0 0 120 134', w, 134 / 120, `
<rect x="4" y="7" width="112" height="123" rx="10" fill="#FBEDB8" stroke="#5E9486" stroke-width="4"></rect>
<circle cx="60" cy="7" r="4.600" fill="#E86A5C" stroke="#A8362C" stroke-width="2"></circle>
<g fill="#C4603F" stroke="#C4603F"><ellipse cx="48" cy="45" rx="6.600" ry="5" transform="rotate(-20 48 45)"></ellipse><ellipse cx="73" cy="41" rx="6.600" ry="5" transform="rotate(-20 73 41)"></ellipse>
<path d="M53.500 44 V22 L78.500 18 V40" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></path><path d="M53.500 22 L78.500 18 V24.500 L53.500 28.500 Z" stroke-width="1.5" stroke-linejoin="round"></path></g>
<text x="60" y="70" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-size="13" font-weight="600" letter-spacing=".5" fill="#2F5F56">DO · RE · MI</text>
<path d="M14 84 H106 M14 90 H106 M14 96 H106 M14 102 H106 M14 108 H106" stroke="#5E8A7E" stroke-width="1.4" stroke-linecap="round"></path>
<g transform="translate(15 76) scale(.186) translate(-227 -99)"><path d="${CLEF}" stroke="#2F5F56" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"></path></g>
<path d="M43 114 H57" stroke="#5E8A7E" stroke-width="1.4" stroke-linecap="round"></path>
<g fill="#C4603F"><ellipse cx="50" cy="114" rx="4.800" ry="3.700" transform="rotate(-18 50 114)"></ellipse><ellipse cx="69" cy="111" rx="4.800" ry="3.700" transform="rotate(-18 69 111)"></ellipse><ellipse cx="88" cy="108" rx="4.800" ry="3.700" transform="rotate(-18 88 108)"></ellipse></g>
<path d="M54.300 113 V95 M73.300 110 V92 M92.300 107 V89" stroke="#C4603F" stroke-width="1.800" stroke-linecap="round"></path>`, { label: 'Cartel: do, re, mi en el pentagrama' })

const GOLD = '#F2C55A', GOLD_L = '#A9792A', GOLD_HI = '#FFE597'
export const arpa = (w = 70) => {
  const strings = [[24, 27, 54], [31, 25.500, 69], [38, 24.500, 83], [45, 23, 97], [52, 20, 111], [59, 16, 116]].map(([x, a, b]) => `<path d="M${x} ${a} V${b}" stroke="#C9973A" stroke-width="1.700" stroke-linecap="round"></path>`).join('')
  return art('0 0 84 132', w, 132 / 84, `${strings}
${tube('M14 34 L56 119', 8, GOLD, GOLD_L)}
${tube('M14 34 C24 8 48 34 67 12', 7, GOLD, GOLD_L)}
${tube('M67 12 V118', 6, GOLD, GOLD_L)}
<path d="M20 40 L50 102" stroke="${GOLD_HI}" stroke-width="2.400" stroke-linecap="round" opacity=".8"></path>
<path d="M44 118 H74 a4 4 0 0 1 4 4 v5 H40 v-5 a4 4 0 0 1 4 -4 Z" fill="${GOLD}" stroke="${GOLD_L}" stroke-width="3" stroke-linejoin="round"></path>
<circle cx="67" cy="11" r="6" fill="${GOLD_HI}" stroke="${GOLD_L}" stroke-width="2.600"></circle>`, { label: 'Arpa' })
}
export const trompeta = (w = 92) => art('0 0 124 60', w, 60 / 124, `
${tube('M36 29 V42 a8 8 0 0 0 8 8 H74 a8 8 0 0 0 8 -8 V29', 4.600, GOLD, GOLD_L, 4.400)}
${tube('M14 29 H92', 6, GOLD, GOLD_L)}
<path d="M5 24.500 L15 26.500 V31.500 L5 33.500 Z" fill="${GOLD_HI}" stroke="${GOLD_L}" stroke-width="2.400" stroke-linejoin="round"></path>
<path d="M88 26 C100 25 108 19 115 9 V49 C108 39 100 33 88 32 Z" fill="${GOLD}" stroke="${GOLD_L}" stroke-width="3" stroke-linejoin="round"></path>
<ellipse cx="115.500" cy="29" rx="4" ry="20" fill="${GOLD_HI}" stroke="${GOLD_L}" stroke-width="2.600"></ellipse>
${[46, 56, 66].map((x) => `<rect x="${x}" y="17" width="7" height="23" rx="3" fill="${GOLD_HI}" stroke="${GOLD_L}" stroke-width="2.400"></rect><circle cx="${x + 3.5}" cy="13" r="3.600" fill="#FFF6DC" stroke="${GOLD_L}" stroke-width="2.200"></circle>`).join('')}`, { label: 'Trompeta' })

const RAINBOW = ['#E0707C', '#F0A65E', '#E9CF62', '#84B988', '#6DB9C5', '#7E95C7', '#B08FC6']
export const xilofono = (w = 96) => art('0 0 124 92', w, 92 / 124, `
<path d="M24 60 L15 88 M100 56 L109 88" stroke="#7A5636" stroke-width="5" stroke-linecap="round"></path>
${tube('M8 26 L116 33', 5, '#A87B4F', '#6E4A2B', 4)}${tube('M8 62 L116 55', 5, '#A87B4F', '#6E4A2B', 4)}
${RAINBOW.map((c, i) => { const x = 13 + i * 14.5, t = 15 + i * 2.7, h = 58 - i * 5.4; return `<rect x="${r1(x)}" y="${r1(t)}" width="11" height="${r1(h)}" rx="4" fill="${c}" stroke="${dk(c, 0.66)}" stroke-width="2.400"></rect><circle cx="${r1(x + 5.5)}" cy="${r1(t + 7)}" r="1.500" fill="${INK}" opacity=".4"></circle><circle cx="${r1(x + 5.5)}" cy="${r1(t + h - 7)}" r="1.500" fill="${INK}" opacity=".4"></circle>` }).join('')}
<path d="M38 9 L60 33" stroke="#8B5E34" stroke-width="5.400" stroke-linecap="round"></path><path d="M38 9 L60 33" stroke="#D6A565" stroke-width="2.600" stroke-linecap="round"></path>
<path d="M74 7 L54 33" stroke="#8B5E34" stroke-width="5.400" stroke-linecap="round"></path><path d="M74 7 L54 33" stroke="#D6A565" stroke-width="2.600" stroke-linecap="round"></path>
<circle cx="37" cy="8" r="5.400" fill="#E86A5C" stroke="#A8362C" stroke-width="2.400"></circle><circle cx="75" cy="6.500" r="5.400" fill="#5C9BD8" stroke="#346AA3" stroke-width="2.400"></circle>`, { label: 'Xilófono' })

/** The window: sky, sun and hills by day; the moon and stars at night. */
export const ventana = (w = 150) => art('0 0 150 122', w, 122 / 150, `
<defs><clipPath id="au-glass"><rect x="13" y="13" width="124" height="86" rx="5"></rect></clipPath>
<linearGradient id="au-sky-d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3EA"></stop><stop offset="1" stop-color="#E8F6D8"></stop></linearGradient>
<linearGradient id="au-sky-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2F57"></stop><stop offset="1" stop-color="#4F7C99"></stop></linearGradient></defs>
<rect x="3" y="3" width="144" height="106" rx="11" fill="#D9AA6E" stroke="#8E6233" stroke-width="3"></rect>
<g clip-path="url(#au-glass)">
<g class="day-only"><rect x="13" y="13" width="124" height="86" fill="url(#au-sky-d)"></rect>
<circle cx="110" cy="35" r="11.500" fill="#FFD95E" stroke="#E0A21A" stroke-width="2.600"></circle>
<path d="M27 46 H56 a7 7 0 0 0 1 -14 a10 10 0 0 0 -19 -3 a7.500 7.500 0 0 0 -11.500 4.500 a6.500 6.500 0 0 0 0.500 12.500 Z" fill="#fff" stroke="#B3D1E8" stroke-width="2.200" stroke-linejoin="round"></path>
<path d="M10 100 V80 Q38 62 70 78 T140 72 V100 Z" fill="#A6D994" stroke="#7CBB68" stroke-width="2.400" stroke-linejoin="round"></path>
<path d="M10 100 V90 Q48 76 88 90 T140 86 V100 Z" fill="#86C777" stroke="#5E9A3B" stroke-width="2.400" stroke-linejoin="round"></path></g>
<g class="night-only"><rect x="13" y="13" width="124" height="86" fill="url(#au-sky-n)"></rect>
<path d="M114 22 A14 14 0 1 0 122 44 A11 11 0 0 1 114 22 Z" fill="#FFF1B8" stroke="#D9B84A" stroke-width="2.400" stroke-linejoin="round"></path>
<g fill="#FFF6D0"><circle cx="30" cy="28" r="1.800"></circle><circle cx="52" cy="44" r="1.500"></circle><circle cx="64" cy="24" r="2"></circle><circle cx="88" cy="50" r="1.500"></circle><circle cx="40" cy="60" r="1.400"></circle><path d="M84 26 l1.600 4.400 l4.400 1.600 l-4.400 1.600 l-1.600 4.400 l-1.600 -4.400 l-4.400 -1.600 l4.400 -1.600 Z"></path></g>
<path d="M10 100 V80 Q38 62 70 78 T140 72 V100 Z" fill="#3E5F74" stroke="#2C485B" stroke-width="2.400" stroke-linejoin="round"></path>
<path d="M10 100 V90 Q48 76 88 90 T140 86 V100 Z" fill="#30506A" stroke="#223C52" stroke-width="2.400" stroke-linejoin="round"></path></g>
<path d="M33 13 H53 L23 99 H3 Z" fill="#fff" opacity=".2"></path><path d="M62 13 H69 L39 99 H32 Z" fill="#fff" opacity=".13"></path>
</g>
<rect x="13" y="13" width="124" height="86" rx="5" stroke="#8E6233" stroke-width="2.600"></rect>
<path d="M75 13 V99 M13 56 H137" stroke="#8E6233" stroke-width="7.400"></path><path d="M75 14 V98 M14 56 H136" stroke="#E9C38B" stroke-width="3.400"></path>
<rect x="1.500" y="106" width="147" height="12" rx="5" fill="#E9C38B" stroke="#8E6233" stroke-width="3"></rect>`, { label: 'Ventana del aula' })

/** Two cymbals on stands, two toms and the bass drum with its eighth note. */
export const bateria = (w = 110) => {
  const stand = (x) => `<path d="M${x} 158 V34 M${x} 142 L${x - 15} 159 M${x} 142 L${x + 15} 159" stroke="#7D96A3" stroke-width="4" stroke-linecap="round"></path>`
  const cymbal = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="32" ry="7.500" fill="#EBC565" stroke="#A9812C" stroke-width="3"></ellipse><ellipse cx="${x}" cy="${y - 2.5}" rx="8" ry="3.400" fill="#F8E09A" stroke="#A9812C" stroke-width="2.200"></ellipse></g>`
  const tom = (x) => `<path d="M${x - 20} 46 L${x - 16} 78 Q${x} 84 ${x + 16} 78 L${x + 20} 46 Z" fill="#DC846D" stroke="#9A4A3B" stroke-width="3" stroke-linejoin="round"></path><path d="M${x - 11} 56 v9 M${x} 58 v9 M${x + 11} 56 v9" stroke="#9A4A3B" stroke-width="2.200" stroke-linecap="round" opacity=".5"></path><ellipse cx="${x}" cy="46" rx="20" ry="6.500" fill="#FFF1CD" stroke="#7D96A3" stroke-width="3"></ellipse>`
  return art('0 0 232 164', w, 164 / 232, `${stand(36)}${stand(196)}${cymbal(36, 34, -9)}${cymbal(196, 28, 9)}
<path d="M88 152 L79 161 M144 152 L153 161" stroke="#7D96A3" stroke-width="4.400" stroke-linecap="round"></path>
<path d="M116 80 V70" stroke="#7D96A3" stroke-width="4.400" stroke-linecap="round"></path>
<circle cx="116" cy="114" r="44" fill="#DFC48E" stroke="#9A7B43" stroke-width="3"></circle>
<circle cx="116" cy="114" r="34.500" fill="#7FB0BD" stroke="#4C7C89" stroke-width="3"></circle>
<path d="M92 100 Q98 88 110 84" stroke="#fff" stroke-width="3.200" stroke-linecap="round" opacity=".35"></path>
<g stroke="#FFF6DC" stroke-linecap="round" stroke-linejoin="round"><path d="M120.500 124 V98 q11 3 12 15" stroke-width="4.400"></path></g><ellipse cx="112.500" cy="125" rx="8.600" ry="6.600" transform="rotate(-20 112.500 125)" fill="#FFF6DC"></ellipse>
${tom(91)}${tom(141)}`, { label: 'Batería' })
}

/** A wall lamp. lit: 'auto' = on at night only; true = on (the celebration); false = off. */
export const aplique = (w = 26, lit = 'auto') => {
  const on = (inner) => (lit === 'auto' ? `<g class="night-only">${inner}</g>` : lit ? `<g>${inner}</g>` : '')
  const off = (inner) => (lit === 'auto' ? `<g class="day-only">${inner}</g>` : lit ? '' : `<g>${inner}</g>`)
  return art('0 0 44 70', w, 70 / 44, `
<defs><radialGradient id="au-lamp-${lit}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".75"></stop><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"></stop></radialGradient></defs>
${on(`<circle cx="22" cy="36" r="44" fill="url(#au-lamp-${lit})"></circle><path d="M9 30 L-5 68 H49 L35 30 Z" fill="#FFE9A0" opacity=".3"></path>`)}
<rect x="17" y="38" width="10" height="28" rx="5" fill="#A87B55" stroke="#6A4A30" stroke-width="2.600"></rect>
<path d="M22 44 V34" stroke="#6A4A30" stroke-width="5.600" stroke-linecap="round"></path><path d="M22 44 V34" stroke="#D3A76C" stroke-width="2.400" stroke-linecap="round"></path>
${off('<circle cx="22" cy="32" r="6" fill="#E4DCC2" stroke="#A9A088" stroke-width="2.200"></circle>')}${on('<circle cx="22" cy="32" r="6" fill="#FFF4B2" stroke="#E0A21A" stroke-width="2.200"></circle><path d="M10 40 L6 46 M22 43 V50 M34 40 L38 46" stroke="#FFD86B" stroke-width="2.400" stroke-linecap="round"></path>')}
<path d="M14 9 H30 L36 30 H8 Z" fill="#EFC681" stroke="#A9792A" stroke-width="2.800" stroke-linejoin="round"></path>
<path d="M17 13.500 L14.500 25" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".5"></path>`)
}

/** The timbales of the waiting board, drawn the way a teacher would with coloured chalk. */
export const timbalesTiza = (w = 230) => {
  const C = 'var(--au-chalk)'
  const star = (x, y, s) => `<path d="M${x} ${y - s} l${s * 0.3} ${s * 0.7} l${s * 0.7} ${s * 0.3} l-${s * 0.7} ${s * 0.3} l-${s * 0.3} ${s * 0.7} l-${s * 0.3} -${s * 0.7} l-${s * 0.7} -${s * 0.3} l${s * 0.7} -${s * 0.3} Z" fill="${C}"></path>`
  return art('0 0 260 164', w, 164 / 260, `
<path d="M130 94 V144 M130 142 L103 159 M130 142 L157 159 M130 134 V160" stroke="${C}" stroke-width="3.600" stroke-linecap="round"></path>
<path d="M96 16 L165 52" stroke="${C}" stroke-width="8" stroke-linecap="round"></path><path d="M96 16 L165 52" stroke="#E4AA68" stroke-width="4.400" stroke-linecap="round"></path>
<path d="M164 16 L95 52" stroke="${C}" stroke-width="8" stroke-linecap="round"></path><path d="M164 16 L95 52" stroke="#E4AA68" stroke-width="4.400" stroke-linecap="round"></path>
<path d="M130 70 V94" stroke="${C}" stroke-width="3.600" stroke-linecap="round"></path>
<path d="M121 44 H139 L144 70 H116 Z" fill="#7D96A3" stroke="${C}" stroke-width="3" stroke-linejoin="round"></path>
<path d="M38 68 L44 106 Q80 118 116 106 L122 68 Z" fill="#8CA5B7" stroke="${C}" stroke-width="3.400" stroke-linejoin="round"></path>
<path d="M56 80 v10 M80 83 v10 M104 80 v10" stroke="${C}" stroke-width="2.400" stroke-linecap="round" opacity=".7"></path>
<ellipse cx="80" cy="68" rx="42" ry="12" fill="#FFF1C5" stroke="#FFBD4C" stroke-width="4.600"></ellipse>
<path d="M140 70 L145 104 Q176 114 207 104 L212 70 Z" fill="#8CA5B7" stroke="${C}" stroke-width="3.400" stroke-linejoin="round"></path>
<path d="M156 81 v9 M176 84 v9 M196 81 v9" stroke="${C}" stroke-width="2.400" stroke-linecap="round" opacity=".7"></path>
<ellipse cx="176" cy="70" rx="36" ry="10.500" fill="#FFF1C5" stroke="#FFBD4C" stroke-width="4.600"></ellipse>
${star(26, 34, 9)}${star(236, 40, 7)}${star(228, 130, 6)}${star(34, 128, 5)}
<g stroke="${C}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".9"><path d="M222 86 V68 l10 -3 v17"></path><path d="M16 84 V66"></path></g>
<g fill="${C}" opacity=".9"><ellipse cx="218.500" cy="87" rx="4.400" ry="3.400"></ellipse><ellipse cx="228.500" cy="83" rx="4.400" ry="3.400"></ellipse><ellipse cx="12.500" cy="85" rx="4.400" ry="3.400"></ellipse></g>`, { label: 'Timbales en nuestro escenario' })
}

/** A line of chalk doodles for an empty stretch of the slate: a wave, three notes, two stars. */
export const garabatos = (w = 330) => {
  const C = 'var(--au-chalk)'
  const note = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5.200" ry="4" transform="rotate(-20 ${x} ${y})" fill="${C}"></ellipse><path d="M${x + 4.6} ${y - 1} v-19 q9 2 9 11" stroke="${C}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"></path>`
  const star = (x, y, r) => `<path d="M${x} ${y - r} l${r * 0.3} ${r * 0.7} l${r * 0.7} ${r * 0.3} l-${r * 0.7} ${r * 0.3} l-${r * 0.3} ${r * 0.7} l-${r * 0.3} -${r * 0.7} l-${r * 0.7} -${r * 0.3} l${r * 0.7} -${r * 0.3} Z" fill="${C}"></path>`
  return art('0 0 330 48', w, 48 / 330, `<g opacity=".5"><path d="M34 34 Q54 16 74 34 T114 34 T154 34 T194 34 T234 34 T274 34 T296 28" stroke="${C}" stroke-width="2.600" stroke-linecap="round"></path>${note(92, 26)}${note(172, 26)}${note(252, 26)}${star(14, 26, 9)}${star(316, 20, 8)}</g>`)
}

// ---------- the pupils, seen from behind ----------
const SHIRT = ['#77B6CA', '#E9AD64', '#A695CC', '#80B6A0', '#D5828D']
const HAIR = ['#513C35', '#8B5636', '#342F38', '#BF8545', '#603E32']
const SKIN = ['#E6B48C', '#B97C56', '#E3A47F', '#975F43', '#D8A477']
/** One pupil at a desk: chair, back, head from behind, both arms on the desk, a notebook and a red pencil. */
export function alumno(i, row, w = 96) {
  const k = (i + row) % 5
  const shirt = SHIRT[k], hair = HAIR[k], skin = SKIN[k]
  const sl = dk(shirt, 0.66), hl = dk(hair, 0.62), kl = dk(skin, 0.7)
  const tail = i % 2 === 1
  const bun = !tail && (i + row) % 4 === 0
  return art('0 0 180 152', w, 152 / 180, `
<path d="M20 98 V147 M160 98 V147" stroke="#5A7D85" stroke-width="5.400" stroke-linecap="round"></path>
<path d="M11 80 H169 a5 5 0 0 1 5 5 v8 a5 5 0 0 1 -5 5 H11 a5 5 0 0 1 -5 -5 v-8 a5 5 0 0 1 5 -5 Z" fill="#DDA568" stroke="#93602F" stroke-width="3" stroke-linejoin="round"></path>
<path d="M22 71 L37 68.500 L52 70 L55 80.500 L39 79.500 L20 82 Z" fill="#fff" stroke="#8FA0B3" stroke-width="2.200" stroke-linejoin="round"></path><path d="M37 68.500 L39 79.500" stroke="#8FA0B3" stroke-width="1.800"></path>
<path d="M132 77 L154 71" stroke="#A8362C" stroke-width="6.400" stroke-linecap="round"></path><path d="M132 77 L154 71" stroke="#E86A5C" stroke-width="3.400" stroke-linecap="round"></path>
<path d="M64 96 Q46 92 42 81" stroke="${sl}" stroke-width="17" stroke-linecap="round"></path><path d="M64 96 Q46 92 42 81" stroke="${shirt}" stroke-width="11.500" stroke-linecap="round"></path>
<path d="M116 96 Q134 92 138 81" stroke="${sl}" stroke-width="17" stroke-linecap="round"></path><path d="M116 96 Q134 92 138 81" stroke="${shirt}" stroke-width="11.500" stroke-linecap="round"></path>
<circle cx="41" cy="77" r="6.400" fill="${skin}" stroke="${kl}" stroke-width="2.400"></circle><circle cx="139" cy="77" r="6.400" fill="${skin}" stroke="${kl}" stroke-width="2.400"></circle>
<path d="M58 134 V99 Q58 79 78 77 H102 Q122 79 122 99 V134 Z" fill="${shirt}" stroke="${sl}" stroke-width="3" stroke-linejoin="round"></path>
<rect x="82" y="64" width="16" height="16" rx="5" fill="${skin}" stroke="${kl}" stroke-width="2.400"></rect>
<circle cx="64.500" cy="50" r="5.600" fill="${skin}" stroke="${kl}" stroke-width="2.400"></circle><circle cx="115.500" cy="50" r="5.600" fill="${skin}" stroke="${kl}" stroke-width="2.400"></circle>
${bun ? `<circle cx="90" cy="18" r="10.500" fill="${hair}" stroke="${hl}" stroke-width="3"></circle>` : ''}
${tail ? `<path d="M110 33 Q134 30 132 55 Q130 70 119 73 Q125 57 112 50 Z" fill="${hair}" stroke="${hl}" stroke-width="3" stroke-linejoin="round"></path>` : ''}
<path d="M64.500 50 A25.500 25.500 0 1 1 115.500 50 Q116.500 62 107 67.500 Q90 72 73 67.500 Q63.500 62 64.500 50 Z" fill="${hair}" stroke="${hl}" stroke-width="3" stroke-linejoin="round"></path>
<path d="M75 35 Q82 26 95 25" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".22"></path>
${tail ? `<circle cx="113.500" cy="40" r="4.400" fill="#FF8FA8" stroke="#C9566A" stroke-width="2.200"></circle>` : ''}
<path d="M64 136 V148 M116 136 V148" stroke="#2F5564" stroke-width="5.400" stroke-linecap="round"></path>
<rect x="57" y="104" width="66" height="32" rx="9" fill="#4F7F93" stroke="#2F5564" stroke-width="3"></rect>
<path d="M67 114 H113 M67 124 H113" stroke="#2F5564" stroke-width="2.400" stroke-linecap="round" opacity=".55"></path>`)
}

// ---------- pieces of the room ----------
/** A decoration that answers a tap with its tip: a real button with a small orange signal. */
export const punto = (label, inner, x = '', open = false) => `<button aria-label="${label}: ver el consejo" aria-expanded="${open}" title="${label}" class="lift au-hot" style="position:relative;display:grid;flex:none;padding:0;border:0;border-radius:12px;background:transparent;cursor:pointer;${x}">${inner}<span aria-hidden="true" class="au-dot" style="position:absolute;right:-3px;top:-2px;width:13px;height:13px;border-radius:50%;background:var(--primary);border:2.5px solid #fff;animation:au-ping 2.8s ease-out infinite;transition:transform .15s"></span></button>`

/** The tip of a decoration: one card at a time, with an arrow to its object and a close button. */
export function consejo({ title, text, arrow = 'left:18px', x = '' }) {
  return `<div role="status" style="position:relative;z-index:3;${S.col(4, `padding:10px 10px 12px 14px;border:2px solid #F5A24D;border-radius:20px;background:var(--au-tip);box-shadow:0 4px 0 rgba(168,80,10,.28);text-align:left;${x}`)}">
<svg aria-hidden="true" width="20" height="26" viewBox="0 0 20 26" fill="none" style="position:absolute;${arrow};top:-25px"><path d="M10 25 V5 M3 11 L10 3 L17 11" stroke="#F58210" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"></path></svg>
<div style="${S.row(8, 'justify-content:space-between')}"><strong style="font-family:var(--head);font-size:17px;font-weight:600;color:var(--primary-text)">${title}</strong><button aria-label="Cerrar consejo" class="press" style="display:grid;place-items:center;flex:none;width:36px;height:36px;border:0;border-radius:50%;background:var(--tint2);color:var(--primary-text)">${icon('x', 16, { sw: 2.8 })}</button></div>
<p style="margin:0;font-size:13.5px;font-weight:700;line-height:1.42;color:var(--ink);text-wrap:pretty">${text}</p>
</div>`
}

/** Día / Noche / Animaciones. Día and Noche set the platform theme; Animaciones pauses the room. */
export function ambiente() {
  const seg = (name, label, on, side) => `<button aria-pressed="${on}" class="press" style="${S.col(1, `align-items:center;justify-content:center;width:44px;height:50px;padding:0;border:2px solid ${on ? 'var(--primary)' : 'var(--line)'};${side === 'l' ? 'border-radius:14px 0 0 14px;' : 'border-radius:0 14px 14px 0;margin-left:-2px;'}background:${on ? 'var(--tint2)' : 'var(--surface)'};color:${on ? 'var(--ink)' : 'var(--ink2)'};font-size:10.5px;font-weight:800;${on ? 'position:relative;z-index:1;' : ''}`)}"><span style="display:grid;color:${on ? 'var(--primary-text)' : 'var(--ink3)'}">${icon(name, 18, { sw: 2.4 })}</span>${label}</button>`
  const pair = (night) => `<div style="display:flex;filter:drop-shadow(0 3px 0 var(--chunk))">${seg('sun', 'Día', !night, 'l')}${seg('moon', 'Noche', night, 'r')}</div>`
  return `<div role="group" aria-label="Ambiente del aula" style="${S.row(6, 'justify-content:flex-end;flex:none')}">
<div class="day-only">${pair(false)}</div><div class="night-only">${pair(true)}</div>
<button aria-pressed="true" aria-label="Animaciones del aula activadas. Pausar" class="press" style="${S.col(1, 'align-items:center;justify-content:center;height:50px;padding:0 6px;border:2px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink2);font-size:10.5px;font-weight:800;box-shadow:0 3px 0 var(--chunk)')}"><span style="display:grid;color:var(--violet)">${icon('pause', 18, { sw: 2.4 })}</span>Animaciones</button>
</div>`
}

/** The header of the room, on the wall at its top left. */
export const rotulo = ({ modulo, titulo, sub }) => `<header style="${S.col(3, 'flex:none;text-align:left')}">
<span style="font-size:9.5px;font-weight:900;letter-spacing:.055em;line-height:1.3;white-space:nowrap;color:var(--violet)">MÓDULO ${modulo} · MI AULA MUSICAL</span>
<h2 style="margin:0;font-family:var(--head);font-size:20px;font-weight:600;letter-spacing:-.01em;line-height:1.1;color:var(--au-ink);text-wrap:balance">${titulo}</h2>
<p style="margin:0;font-size:12.5px;font-weight:700;line-height:1.32;color:var(--au-ink2);text-wrap:pretty">${sub}</p>
</header>`

/** The guide of the course as the app shows it: the character, a name tag, one button. */
export const guia = (figure, name = 'Timbalito', { open = false, x = '' } = {}) => `<button aria-label="${name}: mostrar u ocultar mi consejo" aria-expanded="${open}" class="lift" style="position:relative;z-index:2;${S.col(0, `align-items:center;flex:none;padding:0;border:0;background:transparent;cursor:pointer;${x}`)}">${figure}<span style="margin-top:-5px;padding:1px 9px 2px;border:2px solid #E5AC55;border-radius:99px;background:#FFEDBB;font-family:var(--head);font-size:11.5px;font-weight:600;line-height:1.25;color:#5A3D12">${name}</span></button>`

/** The blackboard: wooden frame, green slate, chalk tray. `inner` is the real content of the class. */
export function pizarra(inner, { w = null, h = null, pad = 8, x = '' } = {}) {
  return `<div data-kids-board style="position:relative;z-index:1;flex:none;padding:7px;border:3px solid var(--au-trim-line);border-radius:16px;background:linear-gradient(180deg,var(--au-trim-hi),var(--au-trim) 30%);box-shadow:0 5px 0 var(--au-trim-line);${x}">
<div style="position:relative;display:grid;grid-template:minmax(0,1fr) / minmax(0,1fr);${w ? `width:${w}px;` : ''}${h ? `height:${h}px;` : ''}padding:${pad}px;border:2px solid var(--au-board-line);border-radius:9px;background:radial-gradient(120% 90% at 20% 10%,rgba(255,255,255,.07),transparent 55%),linear-gradient(180deg,var(--au-board),var(--au-board2));overflow:hidden">${inner}</div>
<div aria-hidden="true" style="position:absolute;right:34px;bottom:-12px;width:132px;height:9px;border:2px solid var(--au-trim-line);border-radius:4px;background:var(--au-trim-hi)">
<span style="position:absolute;left:12px;bottom:6px;width:26px;height:6px;border-radius:3px;background:#FBF6E2;border:1.5px solid #C9C2A6;transform:rotate(-3deg)"></span>
<span style="position:absolute;left:44px;bottom:6px;width:20px;height:6px;border-radius:3px;background:#F6C7A0;border:1.5px solid #C98F66"></span>
<span style="position:absolute;right:12px;bottom:6px;width:34px;height:11px;border-radius:4px 4px 2px 2px;background:#6E8A84;border:1.5px solid #46605B"></span>
</div>
</div>`
}

/** A tool on the slate: a chalk outline, large enough for a small hand. */
export const tiza = (name, label, { text = '', on = false, menu = false, chev = menu, x = '' } = {}) => `<button aria-label="${label}" title="${label}" ${menu ? 'aria-haspopup="menu"' : `aria-pressed="${on}"`} class="press au-chalk" style="${S.row(7, `justify-content:center;flex:none;min-width:44px;height:44px;padding:0 ${text ? 12 : 0}px;border:2px solid ${on ? 'var(--au-chalk)' : 'rgba(246,239,214,.42)'};border-radius:14px;background:${on ? 'rgba(246,239,214,.17)' : 'transparent'};color:var(--au-chalk);font-family:var(--head);font-size:14px;font-weight:600;white-space:nowrap;${x}`)}">${name ? icon(name, 19, { sw: 2.2 }) : ''}${text}${chev ? icon('chevron-down', 15, { sw: 2.4 }) : ''}</button>`

const pupils = (row) => {
  const at = row === 0 ? [17.5, 35.5, 53.5, 71.5, 89.5] : [8, 27, 46, 65, 84]
  const w = row === 0 ? 70 : 96
  return at.map((p, i) => `<span class="au-pupil"${row === 1 ? ' data-au-front' : ''} style="position:absolute;left:${p}%;${row === 0 ? 'top:5px' : 'bottom:22px'};margin-left:-${w / 2}px;display:grid;animation-delay:-${((i * 1.7 + row * 0.9) % 7).toFixed(1)}s">${alumno(i, row, w)}</span>`).join('')
}

/** A short stage (a low window): one row of pupils instead of two, so the room keeps its scale and
 *  the blackboard stays readable. `w`, `h`, `min` = the fit of the board; `ratio` = from which
 *  shape of the stage on ("24/10"). Goes in the board's extraCss, after AULA_CSS. */
export const aulaCorta = ({ w, h, min = 0.6, ratio = '24/10', cut = 48 }) => `@supports (width:1cqh){@container (min-aspect-ratio:${ratio}){.au{--u:clamp(${min}px,min(calc(100cqh / ${h - cut}),calc(100cqw / ${w})),1.5px)}.au [data-au-floor]{height:calc(${136 - cut}*var(--u,1px))!important}.au [data-au-class]{height:calc(${128 - cut}*var(--u,1px))!important}.au [data-au-front]{display:none!important}}}`

/**
 * The classroom. `board` = the blackboard with the content of the class; `left` / `right` add a
 * card to a wall (a tip, what the guide says); `figure` is the guide; `lamps` and `lights` let a
 * board switch the lamps and the ceiling lights on (the celebration of a right answer).
 */
export function aula({ modulo, titulo, sub, board, figure, guideName = 'Timbalito', guideOpen = false, left = '', right = '', leftTip = null, wall = 166, lampLit = 'auto', lamps = null, lights = '', over = '', boardAlign = 'start', windowW = 146 }) {
  const lamp = lamps ?? aplique(30, lampLit)
  const hot = (label, inner, x = '') => punto(label, inner, x, leftTip === label)
  return `<section class="au au-fit" data-timbal-classroom aria-label="Aula musical infantil" style="position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;min-width:0;min-height:0;overflow:hidden;background:var(--au-wall)">
<div aria-hidden="true" style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,50,60,.1),transparent 13%,transparent 87%,rgba(20,50,60,.1))"></div>
<div aria-hidden="true" data-au-floor style="position:absolute;left:0;right:0;bottom:0;height:136px;border-top:7px solid var(--au-trim);background:linear-gradient(180deg,var(--au-floor2),var(--au-floor) 16px);box-shadow:0 -2px 0 var(--au-trim-line)"><span style="position:absolute;left:5%;right:5%;top:14px;bottom:22px;border:3px solid var(--au-rug-line);border-radius:50%;background:var(--au-rug)"></span></div>
${lights || techo(false)}
<div style="position:relative;display:grid;grid-template-columns:minmax(0,1fr) 34px auto 34px minmax(0,1fr);min-height:0;padding:25px 14px 4px">
<div style="${S.col(8, 'justify-content:space-between;justify-self:start;width:100%;max-width:' + (wall + 40) + 'px;min-width:0;min-height:0')}">
${rotulo({ modulo, titulo, sub })}
<div style="${S.row(8, 'flex:none;align-items:flex-end;justify-content:center')}">${hot('Reloj', reloj(50), 'margin-bottom:26px')}${hot('Solfeo', cartel(Math.min(96, wall - 62)))}</div>
${left}
<div style="position:relative;flex:none;align-self:center;width:${wall}px;height:${Math.round(wall * 0.9)}px">
${hot('Arpa', arpa(Math.round(wall * 0.42)), 'position:absolute;left:0;bottom:0')}
${hot('Trompeta', trompeta(Math.round(wall * 0.55)), 'position:absolute;right:0;top:0')}
${hot('Xilófono', xilofono(Math.round(wall * 0.58)), 'position:absolute;right:0;bottom:0')}
</div>
</div>
<div aria-hidden="true" style="display:grid;justify-items:center;align-content:start;padding-top:128px">${lamp}</div>
<div style="display:grid;align-self:${boardAlign};min-width:0">${board}</div>
<div aria-hidden="true" style="display:grid;justify-items:center;align-content:start;padding-top:128px">${lamp}</div>
<div style="${S.col(8, 'justify-content:space-between;align-items:flex-end;justify-self:end;width:100%;max-width:' + (wall + 40) + 'px;min-width:0;min-height:0')}">
${ambiente()}
<div style="flex:none;align-self:center">${hot('Ventana', ventana(Math.min(windowW, wall - 8)))}</div>
${right}
<div style="${S.row(0, 'flex:none;align-self:center;align-items:flex-end;justify-content:center')}">${guia(figure, guideName, { open: guideOpen })}<span style="display:grid;margin-left:-16px">${hot('Batería', bateria(Math.min(104, wall - 62)))}</span></div>
</div>
</div>
<div data-au-class style="position:relative;height:128px">
${pupils(0)}${pupils(1)}
<p style="position:absolute;left:0;right:0;bottom:3px;margin:0;font-size:12px;font-weight:800;line-height:1.3;text-align:center;color:var(--au-floor-ink)">¡Tu aula está lista para descubrir la música!</p>
</div>
${over}
</section>`
}

/** The ceiling: a strip with three light panels. They glow at night, and when `lit` (a right answer). */
export function techo(lit = false) {
  const cone = `<span aria-hidden="true" style="position:absolute;left:-60%;right:-60%;top:100%;height:${lit ? 170 : 150}px;background:linear-gradient(180deg,rgba(255,238,160,${lit ? '.6' : '.26'}),rgba(255,238,160,0));clip-path:polygon(27% 0,73% 0,100% 100%,0 100%);opacity:${lit ? 1 : 'var(--au-cone)'}"></span>`
  const panel = `<span style="position:relative;width:13%;height:9px;border:2px solid ${lit ? '#E0A21A' : 'var(--au-ceil-line)'};border-top:0;border-radius:0 0 7px 7px;background:${lit ? '#FFF3B0' : 'var(--au-light)'};${lit ? 'box-shadow:0 0 0 3px rgba(255,226,120,.5),0 6px 18px 4px rgba(255,214,90,.7);' : ''}">${cone}</span>`
  return `<div aria-hidden="true" style="position:absolute;left:0;right:0;top:0;height:15px;display:flex;justify-content:space-evenly;align-items:flex-end;padding:0 9%;background:var(--au-ceil);border-bottom:2px solid var(--au-ceil-line)">${panel}${panel}${panel}</div>`
}
