// The kids illustration system: one "paper-cut" vector family.
// Rules: flat fills, a 3 px rounded outline in a darker tone of the same hue, dot eyes with a
// highlight, a small smile, soft pink cheeks. No gradients, no emoji, no mixed styles.
const INK = '#283852'
const eye = (x, y, r = 3.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"></circle><circle cx="${x + r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"></circle>`
const cheek = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FF8FA8" opacity=".5"></circle>`
const smile = (x, y, w = 14, d = 6) => `<path d="M${x - w / 2} ${y} Q${x} ${y + d} ${x + w / 2} ${y}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"></path>`
const svg = (vb, size, label, inner, ratio = 1, x = '') => `<svg ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} viewBox="${vb}" width="${size}" height="${Math.round(size * ratio)}" fill="none" style="display:block;flex:none;${x}">${inner}</svg>`

/** Corcheita, the eighth-note guide. pose: hola | alegre | triste | senala */
export function corcheita({ size = 120, pose = 'hola', label = 'Corcheita' } = {}) {
  const P = '#BBA1EB', L = '#7251B1'
  const limb = (d) => `<path d="${d}" stroke="${L}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"></path>`
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${P}" stroke="${L}" stroke-width="2.6"></circle>`
  const foot = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4.4" fill="${L}"></ellipse>`
  const arms = {
    hola: limb('M30 84 L14 74') + limb('M78 90 Q91 88 96 75') + hand(12, 73) + hand(97, 72),
    alegre: limb('M31 80 L15 61') + limb('M78 84 L97 63') + hand(14, 58) + hand(98, 60),
    triste: limb('M31 92 L20 105') + limb('M77 94 L89 105') + hand(19, 108) + hand(90, 108),
    senala: limb('M30 86 L15 80') + limb('M78 88 L103 81') + hand(13, 79) + hand(106, 80),
  }[pose]
  const jump = pose === 'alegre'
  const legs = jump
    ? limb('M42 104 L32 115') + limb('M60 106 L72 115') + foot(28, 118) + foot(77, 118)
    : limb('M42 105 L40 117') + limb('M60 106 L64 117') + foot(36, 120) + foot(69, 120)
  const face = pose === 'triste'
    ? `${eye(43, 83)}${eye(59, 80)}<path d="M37 79 L47 75 M54 73 L64 75" stroke="${L}" stroke-width="2.4" stroke-linecap="round"></path><path d="M46 96 Q52 90 60 94" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"></path><path d="M41 89 q-3.2 6 0 8.4 q3.2 -2.4 0 -8.4z M58 86 q-3.2 6 0 8.4 q3.2 -2.4 0 -8.4z" fill="#fff" stroke="#9DBBE8" stroke-width="1.3" stroke-linejoin="round"></path>`
    : `${eye(43, 82)}${eye(59, 79)}${cheek(36, 91)}${cheek(67, 86)}<path d="M45 91 Q53 ${jump ? 101 : 98} 61 88" fill="${jump ? '#fff' : 'none'}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>`
  return svg('0 0 120 130', size, label, `
<ellipse cx="52" cy="126" rx="${jump ? 18 : 26}" ry="3.2" fill="${INK}" opacity=".12"></ellipse>
<g ${jump ? 'transform="translate(0 -7)"' : ''}>
<path d="M76 82 V25" stroke="${L}" stroke-width="6.5" stroke-linecap="round"></path>
<path d="M76 25 Q106 29 99 58 Q93 45 76 44 Z" fill="${P}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"></path>
${legs}${arms}
<ellipse cx="52" cy="86" rx="26" ry="21" transform="rotate(-16 52 86)" fill="${P}" stroke="${L}" stroke-width="3.2"></ellipse>
<path d="M33 78 Q38 69 48 67" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"></path>
${face}
</g>`, 130 / 120)
}

/** Búho, keeper of "El rincón de las preguntas": he offers hints. */
export function buho({ size = 120, label = 'Búho' } = {}) {
  const B = '#E9B872', L = '#99662B'
  return svg('0 0 120 130', size, label, `
<ellipse cx="60" cy="126" rx="28" ry="3.2" fill="${INK}" opacity=".12"></ellipse>
<path d="M48 118 v7 M43 125 h10 M72 118 v7 M67 125 h10" stroke="#C2620A" stroke-width="3.2" stroke-linecap="round"></path>
<path d="M29 42 L24 15 L49 30 Z M91 42 L96 15 L71 30 Z" fill="${B}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"></path>
<path d="M60 22 C92 22 102 50 102 76 C102 104 84 122 60 122 C36 122 18 104 18 76 C18 50 28 22 60 22 Z" fill="${B}" stroke="${L}" stroke-width="3.2"></path>
<ellipse cx="60" cy="96" rx="24" ry="21" fill="#FFF1D6"></ellipse>
<path d="M50 90 q4 4 8 0 M62 90 q4 4 8 0 M56 100 q4 4 8 0" stroke="#E2B77A" stroke-width="2.4" stroke-linecap="round"></path>
<path d="M19 70 C13 86 17 104 30 110 C30 96 28 82 19 70Z M101 70 C107 86 103 104 90 110 C90 96 92 82 101 70Z" fill="#C98F4A" stroke="${L}" stroke-width="3" stroke-linejoin="round"></path>
<circle cx="44" cy="58" r="15" fill="#fff" stroke="${L}" stroke-width="3"></circle><circle cx="76" cy="58" r="15" fill="#fff" stroke="${L}" stroke-width="3"></circle>
${eye(46, 60, 5.4)}${eye(74, 60, 5.4)}
<path d="M60 66 L54 74 L60 82 L66 74 Z" fill="#F98A0C" stroke="#C2620A" stroke-width="2.6" stroke-linejoin="round"></path>`, 130 / 120)
}

/** Arañita, who traces with her thread in the practice routines. */
export function aranita({ size = 100, label = 'Arañita', thread = true } = {}) {
  const B = '#93A6D8', L = '#3E4C7A'
  const leg = (d) => `<path d="${d}" stroke="${L}" stroke-width="3.2" stroke-linecap="round" fill="none"></path>`
  const legs = ['M33 66 Q14 56 9 70', 'M31 75 Q10 73 7 87', 'M33 84 Q15 90 14 104', 'M39 91 Q28 102 30 114'].map((d) => leg(d) + `<g transform="translate(100 0) scale(-1 1)">${leg(d)}</g>`).join('')
  return svg('0 0 100 120', size, label, `
${thread ? `<path d="M50 0 V50" stroke="#9AA6C4" stroke-width="2.2" stroke-linecap="round"></path>` : ''}
${legs}
<circle cx="50" cy="76" r="24" fill="${B}" stroke="${L}" stroke-width="3.2"></circle>
<path d="M34 66 Q39 57 49 56" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"></path>
${eye(42, 72)}${eye(58, 72)}${cheek(35, 81)}${cheek(65, 81)}${smile(50, 82, 13, 6)}`, 1.2)
}

/** Timbalito, the timbal who keeps the pulse in the instrument courses. */
export function timbalito({ size = 120, label = 'Timbalito' } = {}) {
  const B = '#FF9C8A', L = '#B94A36', W = '#C98F4A'
  return svg('0 0 120 130', size, label, `
<ellipse cx="60" cy="126" rx="30" ry="3.2" fill="${INK}" opacity=".12"></ellipse>
<path d="M44 104 L34 124 M76 104 L86 124 M60 106 V124" stroke="#8793A8" stroke-width="4.2" stroke-linecap="round"></path>
<path d="M24 86 L8 72 M96 86 L112 72" stroke="${L}" stroke-width="4.2" stroke-linecap="round"></path>
<path d="M8 72 L30 34 M112 72 L90 34" stroke="${W}" stroke-width="4" stroke-linecap="round"></path><circle cx="30" cy="33" r="4.4" fill="${W}"></circle><circle cx="90" cy="33" r="4.4" fill="${W}"></circle>
<circle cx="8" cy="72" r="4.4" fill="${B}" stroke="${L}" stroke-width="2.6"></circle><circle cx="112" cy="72" r="4.4" fill="${B}" stroke="${L}" stroke-width="2.6"></circle>
<path d="M24 56 L30 102 Q60 113 90 102 L96 56 Z" fill="${B}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"></path>
<path d="M27.500 92 Q60 104 92.500 92" stroke="${L}" stroke-width="2.4" opacity=".45"></path>
<ellipse cx="60" cy="56" rx="36" ry="11" fill="#FFF6E8" stroke="${L}" stroke-width="3.2"></ellipse>
<path d="M36 64 v9 M84 64 v9 M60 67 v9" stroke="${L}" stroke-width="2.6" stroke-linecap="round" opacity=".55"></path>
${eye(48, 82)}${eye(72, 82)}${cheek(40, 90)}${cheek(80, 90)}${smile(60, 90, 14, 6)}`, 130 / 120)
}

export function sol({ size = 110, face = true } = {}) {
  const rays = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return `<line x1="${60 + Math.cos(a) * 37}" y1="${60 + Math.sin(a) * 37}" x2="${60 + Math.cos(a) * 49}" y2="${60 + Math.sin(a) * 49}"></line>` }).join('')
  return svg('0 0 120 120', size, '', `<g stroke="#FFC233" stroke-width="6" stroke-linecap="round">${rays}</g><circle cx="60" cy="60" r="27" fill="#FFD95E" stroke="#E0A21A" stroke-width="3.2"></circle>${face ? `${eye(51, 56)}${eye(69, 56)}${cheek(44, 65)}${cheek(76, 65)}${smile(60, 66, 14, 6)}` : ''}`)
}
export function luna({ size = 90 } = {}) {
  return svg('0 0 100 100', size, '', `<path d="M66 12 A40 40 0 1 0 88 66 A31 31 0 0 1 66 12 Z" fill="#FFF1B8" stroke="#D9B84A" stroke-width="3.2" stroke-linejoin="round"></path>${eye(44, 50)}${smile(46, 62, 12, 5)}`)
}
export function nube({ size = 140, x = '' } = {}) {
  return svg('0 0 124 62', size, '', `<path d="M24 54 H98 a16 16 0 0 0 2 -32 a22 22 0 0 0 -42 -7 a16 16 0 0 0 -25 10 a14.500 14.500 0 0 0 -9 29 Z" fill="var(--cloud)" stroke="var(--cloud-line)" stroke-width="3" stroke-linejoin="round"></path>`, 0.5, x)
}
export function flor({ size = 44, color = 0 } = {}) {
  const C = [['#FFA3B0', '#C9566A'], ['#FFCF8F', '#C98432'], ['#C8B2EC', '#7251B1'], ['#A9CDF8', '#4377B8']][color % 4]
  const petals = Array.from({ length: 5 }, (_, i) => { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; return `<circle cx="${22 + Math.cos(a) * 10}" cy="${20 + Math.sin(a) * 10}" r="7.4" fill="${C[0]}" stroke="${C[1]}" stroke-width="2.4"></circle>` }).join('')
  return svg('0 0 44 76', size, '', `<path d="M22 74 V32" stroke="#5E9A3B" stroke-width="3.6" stroke-linecap="round"></path><path d="M22 60 Q8 56 7 44 Q19 46 22 60 Z M22 52 Q36 48 37 37 Q25 39 22 52 Z" fill="#BCE79C" stroke="#5E9A3B" stroke-width="2.4" stroke-linejoin="round"></path>${petals}<circle cx="22" cy="20" r="6.4" fill="#FFD95E" stroke="#E0A21A" stroke-width="2.4"></circle>`, 76 / 44)
}
/** A celebration burst (fireworks) for a graded correct answer. */
export function destello({ size = 70, color = '#F98A0C' } = {}) {
  const rays = Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="${40 + Math.cos(a) * 14}" y1="${40 + Math.sin(a) * 14}" x2="${40 + Math.cos(a) * (i % 2 ? 26 : 34)}" y2="${40 + Math.sin(a) * (i % 2 ? 26 : 34)}"></line>` }).join('')
  return svg('0 0 80 80', size, '', `<g stroke="${color}" stroke-width="5" stroke-linecap="round">${rays}</g><circle cx="40" cy="40" r="5" fill="${color}"></circle>`)
}
export function estrella({ size = 28, fill = '#FFD45C', line = '#E0A21A' } = {}) {
  return svg('0 0 40 40', size, '', `<path d="M20 4 L24.800 14.500 L36 16 L27.800 23.800 L30 35 L20 29.500 L10 35 L12.200 23.800 L4 16 L15.200 14.500 Z" fill="${fill}" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"></path>`)
}
/** The knowledge chest ("El cofre del conocimiento"). */
export function cofre({ size = 44 } = {}) {
  return svg('0 0 48 44', size, '', `<path d="M6 20 V37 a3 3 0 0 0 3 3 H39 a3 3 0 0 0 3 -3 V20 Z" fill="#E9B872" stroke="#99662B" stroke-width="2.8" stroke-linejoin="round"></path><path d="M6 20 C6 10 12 5 24 5 C36 5 42 10 42 20 Z" fill="#F4CE93" stroke="#99662B" stroke-width="2.8" stroke-linejoin="round"></path><rect x="20" y="16" width="8" height="10" rx="2" fill="#FFD95E" stroke="#99662B" stroke-width="2.4"></rect><path d="M14 6 V20 M34 6 V20" stroke="#99662B" stroke-width="2.4" opacity=".5"></path>`, 44 / 48)
}

/** The garden world (module 1): sky, two hills, sun or moon, clouds, flowers. Fills its parent. */
export function jardin({ flowers = true, sun = 'left', clouds = true } = {}) {
  const side = sun === 'right' ? 'right' : 'left'
  const stars = [[120, 90], [300, 50], [520, 120], [760, 60], [940, 140], [1010, 40], [660, 200], [210, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#FFF1B8"></circle>`).join('')
  return `<div aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;background:var(--sky)">
<svg class="night-only" viewBox="0 0 1100 260" preserveAspectRatio="xMidYMin slice" style="position:absolute;left:0;top:0;width:100%;height:260px">${stars}</svg>
<svg viewBox="0 0 1100 220" preserveAspectRatio="none" style="position:absolute;left:0;bottom:0;width:100%;height:34%;min-height:150px">
<path d="M0 96 Q230 10 500 78 T1100 40 V220 H0Z" fill="var(--hill1)" stroke="var(--hill-line)" stroke-width="3" vector-effect="non-scaling-stroke"></path>
<path d="M0 160 Q300 86 640 146 T1100 120 V220 H0Z" fill="var(--hill2)" stroke="var(--hill-line)" stroke-width="3" vector-effect="non-scaling-stroke"></path>
</svg>
${sun ? `<div class="day-only" style="position:absolute;${side}:18px;top:10px">${sol({ size: 104 })}</div>
<div class="night-only" style="position:absolute;${side}:30px;top:22px">${luna({ size: 76 })}</div>` : ''}
${clouds ? `<div style="position:absolute;right:38px;top:54px">${nube({ size: 132 })}</div>
<div style="position:absolute;right:210px;top:18px;opacity:.8">${nube({ size: 78 })}</div>` : ''}
${flowers ? `<div style="position:absolute;left:28px;bottom:6px;display:flex;align-items:flex-end;gap:10px">${flor({ size: 40, color: 1 })}${flor({ size: 30, color: 0 })}${flor({ size: 36, color: 2 })}</div>
<div style="position:absolute;right:30px;bottom:8px;display:flex;align-items:flex-end;gap:10px">${flor({ size: 32, color: 3 })}${flor({ size: 42, color: 0 })}</div>` : ''}
</div>`
}

/** World medallions for the twelve modules: one glyph each, same construction. */
const W = (bg, line, inner) => (size = 56) => svg('0 0 64 64', size, '', `<circle cx="32" cy="32" r="29" fill="${bg}" stroke="${line}" stroke-width="3"></circle>${inner}`)
const st = (c) => `stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"`
export const MUNDOS = [
  { id: 'garden', draw: W('#E3F4FF', '#7FB4D9', `<path d="M32 50 V30" ${st('#5E9A3B')}></path><path d="M32 42 Q22 40 21 31 Q30 33 32 42 Z" fill="#BCE79C" ${st('#5E9A3B')}></path><g fill="#FFA3B0" ${st('#C9566A')}><circle cx="32" cy="15" r="5.500"></circle><circle cx="40" cy="21" r="5.500"></circle><circle cx="37" cy="30" r="5.500"></circle><circle cx="27" cy="30" r="5.500"></circle><circle cx="24" cy="21" r="5.500"></circle></g><circle cx="32" cy="23" r="5" fill="#FFD95E" ${st('#E0A21A')}></circle>`) },
  { id: 'train', draw: W('#FFF0D9', '#E0A860', `<path d="M14 26 H40 V42 H14 Z" fill="#FF9C8A" ${st('#B94A36')}></path><path d="M40 32 H50 V42 H40 Z" fill="#FFCF8F" ${st('#B94A36')}></path><path d="M19 26 V18 H27 V26" fill="#FFCF8F" ${st('#B94A36')}></path><rect x="30" y="30" width="6" height="6" rx="1" fill="#FFF6E8" ${st('#B94A36')}></rect><circle cx="22" cy="45" r="5" fill="#fff" ${st('#283852')}></circle><circle cx="38" cy="45" r="5" fill="#fff" ${st('#283852')}></circle><path d="M24 13 q3 -4 7 -2" ${st('#9AA6C4')}></path>`) },
  { id: 'mountain', draw: W('#E9E4FB', '#9C86D6', `<path d="M8 48 L26 18 L38 38 L44 29 L56 48 Z" fill="#C8B2EC" ${st('#7251B1')}></path><path d="M20.500 27 L26 18 L31.500 27 L28 30 L26 27 L23.500 30 Z" fill="#fff" ${st('#7251B1')}></path>`) },
  { id: 'stairs', draw: W('#E4F6E0', '#7DB86A', `<path d="M12 48 V40 H22 V32 H32 V24 H42 V16 H52 V48 Z" fill="#BCE79C" ${st('#5E9A3B')}></path><circle cx="17" cy="33" r="3.600" fill="#F98A0C"></circle><path d="M20.300 33 V22" ${st('#F98A0C')}></path>`) },
  { id: 'workshop', draw: W('#FFF6CC', '#D6B23A', `<path d="M17 28 L20 46 Q32 51 44 46 L47 28 Z" fill="#FFE887" ${st('#B8982A')}></path><ellipse cx="32" cy="28" rx="15" ry="5" fill="#FFF6E8" ${st('#B8982A')}></ellipse><path d="M22 12 L30 25 M42 12 L34 25" ${st('#99662B')}></path>`) },
  { id: 'journey', draw: W('#E0F6F3', '#57B5AB', `<path d="M10 44 C20 44 18 28 30 28 S40 18 54 18" ${st('#2F8F86')} stroke-dasharray="1 7"></path><circle cx="14" cy="44" r="5" fill="#8CDDD5" ${st('#2F8F86')}></circle><path d="M48 24 V10 L57 13.500 L48 17" fill="#FFA3B0" ${st('#C9566A')}></path>`) },
  { id: 'lab', draw: W('#FFE9EE', '#E08798', `<path d="M27 12 H37 M29 12 V26 L18 46 a3 3 0 0 0 3 4 H43 a3 3 0 0 0 3 -4 L35 26 V12" fill="#fff" ${st('#C9566A')}></path><path d="M23.500 38 H40.500 L45 46 a2 2 0 0 1 -2 3 H21 a2 2 0 0 1 -2 -3 Z" fill="#FFA3B0"></path><circle cx="30" cy="43" r="2" fill="#fff"></circle><circle cx="36" cy="40" r="1.500" fill="#fff"></circle>`) },
  { id: 'forest', draw: W('#E4F6E0', '#7DB86A', `<path d="M24 50 V40 M42 50 V43" ${st('#99662B')}></path><path d="M24 12 L36 40 H12 Z" fill="#BCE79C" ${st('#5E9A3B')}></path><path d="M42 24 L52 44 H32 Z" fill="#8CDDD5" ${st('#2F8F86')}></path>`) },
  { id: 'trail', draw: W('#FFF0D9', '#E0A860', `<path d="M32 52 V14" ${st('#99662B')}></path><path d="M32 16 H48 L53 21.500 L48 27 H32 Z" fill="#FFCF8F" ${st('#C98432')}></path><path d="M32 30 H17 L12 35.500 L17 41 H32 Z" fill="#A9CDF8" ${st('#4377B8')}></path>`) },
  { id: 'castle', draw: W('#E9E4FB', '#9C86D6', `<path d="M14 50 V26 H18 V22 H23 V26 H28 V22 H36 V26 H41 V22 H46 V26 H50 V50 Z" fill="#C8B2EC" ${st('#7251B1')}></path><path d="M27 50 V41 a5 5 0 0 1 10 0 V50" fill="#fff" ${st('#7251B1')}></path><path d="M32 22 V10 L40 13 L32 16" fill="#FFA3B0" ${st('#C9566A')}></path>`) },
  { id: 'stage', draw: W('#FFE9EE', '#E08798', `<path d="M10 16 H54 V22 H10 Z" fill="#FFA3B0" ${st('#C9566A')}></path><path d="M12 22 Q22 30 14 50 H12 Z M52 22 Q42 30 50 50 H52 Z" fill="#FFA3B0" ${st('#C9566A')}></path><path d="M27 46 a3.400 3.400 0 1 1 0 -.100 M30 45 V30 L40 28 V42 M43 42 a3.400 3.400 0 1 1 0 -.100" ${st('#283852')}></path>`) },
  { id: 'ear', draw: W('#E0F6F3', '#57B5AB', `<circle cx="28" cy="28" r="13" fill="#fff" ${st('#2F8F86')}></circle><path d="M38 38 L50 50" ${st('#2F8F86')} stroke-width="5"></path><path d="M24 31 a3 3 0 1 1 0 -.100 M27 30 V21 L33 23" ${st('#283852')}></path>`) },
]
