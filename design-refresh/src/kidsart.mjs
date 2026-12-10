// The kids illustration system: one "paper-cut" vector family.
// Rules: flat fills, a rounded outline in a darker tone of the same hue, dot eyes with a
// highlight, a small smile, soft pink cheeks. No emoji, no mixed styles.
// Scenes use the theme tokens --sky-a/--sky-b, --hill0..2, --hill-line, --cloud, --cloud-line.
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
    ? `${eye(43, 83, 3.8)}${eye(59, 80, 3.8)}<path d="M37 79 L47 75 M54 73 L64 75" stroke="${L}" stroke-width="2.4" stroke-linecap="round"></path><path d="M46 96 Q52 90 60 94" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"></path><path d="M41 89 q-3.2 6 0 8.4 q3.2 -2.4 0 -8.4z M58 86 q-3.2 6 0 8.4 q3.2 -2.4 0 -8.4z" fill="#fff" stroke="#9DBBE8" stroke-width="1.3" stroke-linejoin="round"></path>`
    : `${eye(43, 82, 3.8)}${eye(59, 79, 3.8)}${cheek(35, 91, 4.4)}${cheek(68, 86, 4.4)}<path d="M45 91 Q53 ${jump ? 102 : 98} 61 88" fill="${jump ? '#fff' : 'none'}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>`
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

/** La lechuza, who gives the clue after a wrong answer. */
export function lechuza({ size = 120, label = 'La lechuza', cap = true } = {}) {
  const B = '#E9B872', L = '#99662B'
  return svg('0 0 120 130', size, label, `
<ellipse cx="60" cy="126" rx="28" ry="3.2" fill="${INK}" opacity=".12"></ellipse>
<path d="M48 118 v7 M43 125 h10 M72 118 v7 M67 125 h10" stroke="#C2620A" stroke-width="3.2" stroke-linecap="round"></path>
<path d="M29 44 L24 19 L49 32 Z M91 44 L96 19 L71 32 Z" fill="${B}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"></path>
<path d="M60 24 C92 24 102 51 102 77 C102 104 84 122 60 122 C36 122 18 104 18 77 C18 51 28 24 60 24 Z" fill="${B}" stroke="${L}" stroke-width="3.2"></path>
<ellipse cx="60" cy="97" rx="24" ry="21" fill="#FFF1D6"></ellipse>
<path d="M50 91 q4 4 8 0 M62 91 q4 4 8 0 M56 101 q4 4 8 0" stroke="#E2B77A" stroke-width="2.4" stroke-linecap="round"></path>
<path d="M19 71 C13 87 17 105 30 111 C30 97 28 83 19 71Z M101 71 C107 87 103 105 90 111 C90 97 92 83 101 71Z" fill="#C98F4A" stroke="${L}" stroke-width="3" stroke-linejoin="round"></path>
<circle cx="44" cy="60" r="15" fill="#fff" stroke="${L}" stroke-width="3"></circle><circle cx="76" cy="60" r="15" fill="#fff" stroke="${L}" stroke-width="3"></circle>
${eye(46, 62, 5.4)}${eye(74, 62, 5.4)}
<path d="M60 68 L54 76 L60 84 L66 76 Z" fill="#F98A0C" stroke="#C2620A" stroke-width="2.6" stroke-linejoin="round"></path>
${cap ? `<path d="M44 22 V31 Q60 38 76 31 V22" fill="#4A5A8C" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"></path><path d="M30 20 L60 8 L90 20 L60 32 Z" fill="#5C6EA8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"></path><path d="M84 21 V34" stroke="#FFC233" stroke-width="2.6" stroke-linecap="round"></path><circle cx="84" cy="37" r="3.4" fill="#FFC233"></circle>` : ''}`, 130 / 120)
}
export const buho = lechuza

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
${eye(42, 72, 3.8)}${eye(58, 72, 3.8)}${cheek(35, 81)}${cheek(65, 81)}${smile(50, 82, 13, 6)}`, 1.2)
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
<path d="M27.5 92 Q60 104 92.5 92" stroke="${L}" stroke-width="2.4" opacity=".45"></path>
<ellipse cx="60" cy="56" rx="36" ry="11" fill="#FFF6E8" stroke="${L}" stroke-width="3.2"></ellipse>
<path d="M36 64 v9 M84 64 v9 M60 67 v9" stroke="${L}" stroke-width="2.6" stroke-linecap="round" opacity=".55"></path>
${eye(48, 82, 3.8)}${eye(72, 82, 3.8)}${cheek(40, 90)}${cheek(80, 90)}${smile(60, 90, 14, 6)}`, 130 / 120)
}

/** The butterfly of "El reto de la mariposa": she marks the current challenge. */
export function mariposa({ size = 48, label = '' } = {}) {
  return svg('0 0 64 56', size, label, `
<path d="M30 28 C23 5 1 5 4 24 C6 35 20 35 30 28Z" fill="#FFA3B0" stroke="#C9566A" stroke-width="2.6" stroke-linejoin="round"></path>
<path d="M34 28 C41 5 63 5 60 24 C58 35 44 35 34 28Z" fill="#FFA3B0" stroke="#C9566A" stroke-width="2.6" stroke-linejoin="round"></path>
<path d="M30 30 C18 32 9 40 15 48 C21 55 30 43 30 30Z" fill="#FFCF8F" stroke="#C98432" stroke-width="2.6" stroke-linejoin="round"></path>
<path d="M34 30 C46 32 55 40 49 48 C43 55 34 43 34 30Z" fill="#FFCF8F" stroke="#C98432" stroke-width="2.6" stroke-linejoin="round"></path>
<circle cx="16" cy="19" r="3.4" fill="#fff" opacity=".8"></circle><circle cx="48" cy="19" r="3.4" fill="#fff" opacity=".8"></circle>
<path d="M30 17 Q27 8 22 7 M34 17 Q37 8 42 7" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"></path><circle cx="21.500" cy="7" r="2" fill="${INK}"></circle><circle cx="42.500" cy="7" r="2" fill="${INK}"></circle>
<rect x="28" y="15" width="8" height="30" rx="4" fill="#7251B1" stroke="#4E3688" stroke-width="2"></rect>
<circle cx="30.500" cy="21" r="1.2" fill="#fff"></circle><circle cx="33.500" cy="21" r="1.2" fill="#fff"></circle>`, 56 / 64)
}
/** A sprout: a challenge still waiting. */
export function brote({ size = 34 } = {}) {
  return svg('0 0 40 44', size, '', `<ellipse cx="20" cy="40" rx="13" ry="3.6" fill="#B98A5E" opacity=".55"></ellipse><path d="M20 40 V22" stroke="#5E9A3B" stroke-width="3.4" stroke-linecap="round"></path><path d="M20 27 Q8 25 7 13 Q19 13 20 27Z M20 23 Q32 21 33 9 Q21 9 20 23Z" fill="#BCE79C" stroke="#5E9A3B" stroke-width="2.4" stroke-linejoin="round"></path>`, 44 / 40)
}
/** A sunflower: a challenge solved. */
export function girasol({ size = 44, label = '' } = {}) {
  const petals = Array.from({ length: 10 }, (_, i) => `<ellipse cx="24" cy="7" rx="4.6" ry="7.6" transform="rotate(${i * 36} 24 20)" fill="#FFD45C" stroke="#E0A21A" stroke-width="2"></ellipse>`).join('')
  return svg('0 0 48 62', size, label, `<path d="M24 60 V32" stroke="#5E9A3B" stroke-width="3.6" stroke-linecap="round"></path><path d="M24 50 Q11 48 10 37 Q22 38 24 50Z M24 45 Q37 43 38 32 Q26 33 24 45Z" fill="#BCE79C" stroke="#5E9A3B" stroke-width="2.2" stroke-linejoin="round"></path>${petals}<circle cx="24" cy="20" r="9" fill="#A8703C" stroke="#7A4B22" stroke-width="2.2"></circle><circle cx="20.800" cy="18.500" r="1.500" fill="#FFF1B8"></circle><circle cx="27.200" cy="18.500" r="1.500" fill="#FFF1B8"></circle><path d="M20.500 22.500 Q24 26 27.500 22.500" stroke="#FFF1B8" stroke-width="1.800" stroke-linecap="round"></path>`, 62 / 48)
}
/** The little bird that hops across the note bridge. */
export function pajarito({ size = 44, label = '' } = {}) {
  return svg('0 0 52 46', size, label, `<path d="M21 37 v6 M29 37 v6" stroke="#C2620A" stroke-width="2.6" stroke-linecap="round"></path><path d="M38 22 L49 15 L46 28Z" fill="#A9CDF8" stroke="#4377B8" stroke-width="2.4" stroke-linejoin="round"></path><ellipse cx="25" cy="25" rx="16" ry="14" fill="#A9CDF8" stroke="#4377B8" stroke-width="2.8"></ellipse><ellipse cx="22" cy="30" rx="8.500" ry="6" fill="#E3EFFD"></ellipse><path d="M25 23 Q38 21 39 31 Q29 34 25 23Z" fill="#7FB0EC" stroke="#4377B8" stroke-width="2.2" stroke-linejoin="round"></path><path d="M10 22 L2 25.500 L10 29Z" fill="#F98A0C" stroke="#C2620A" stroke-width="2" stroke-linejoin="round"></path>${eye(16, 21, 2.8)}${cheek(13, 28, 2.6)}`, 46 / 52)
}

export function sol({ size = 110, face = true } = {}) {
  const rays = Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<line x1="${(60 + Math.cos(a) * 38).toFixed(1)}" y1="${(60 + Math.sin(a) * 38).toFixed(1)}" x2="${(60 + Math.cos(a) * (i % 2 ? 46 : 51)).toFixed(1)}" y2="${(60 + Math.sin(a) * (i % 2 ? 46 : 51)).toFixed(1)}"></line>` }).join('')
  return svg('0 0 120 120', size, '', `<g stroke="#FFC233" stroke-width="6" stroke-linecap="round">${rays}</g><circle cx="60" cy="60" r="28" fill="#FFD95E" stroke="#E0A21A" stroke-width="3.2"></circle>${face ? `${eye(51, 56, 3.6)}${eye(69, 56, 3.6)}${cheek(44, 66, 4.6)}${cheek(76, 66, 4.6)}${smile(60, 66, 15, 7)}` : ''}`)
}
export function luna({ size = 90 } = {}) {
  return svg('0 0 100 100', size, '', `<path d="M66 12 A40 40 0 1 0 88 66 A31 31 0 0 1 66 12 Z" fill="#FFF1B8" stroke="#D9B84A" stroke-width="3.2" stroke-linejoin="round"></path>${eye(44, 50)}${cheek(38, 59, 3.6)}${smile(46, 62, 12, 5)}`)
}
export function nube({ size = 140, x = '' } = {}) {
  return svg('0 0 124 62', size, '', `<path d="M24 54 H98 a16 16 0 0 0 2 -32 a22 22 0 0 0 -42 -7 a16 16 0 0 0 -25 10 a14.5 14.5 0 0 0 -9 29 Z" fill="var(--cloud)" stroke="var(--cloud-line)" stroke-width="3" stroke-linejoin="round"></path>`, 0.5, x)
}
export function flor({ size = 44, color = 0 } = {}) {
  const C = [['#FFA3B0', '#C9566A'], ['#FFCF8F', '#C98432'], ['#C8B2EC', '#7251B1'], ['#A9CDF8', '#4377B8'], ['#FFE887', '#B8982A']][color % 5]
  const petals = Array.from({ length: 5 }, (_, i) => { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; return `<circle cx="${(22 + Math.cos(a) * 10).toFixed(1)}" cy="${(20 + Math.sin(a) * 10).toFixed(1)}" r="7.4" fill="${C[0]}" stroke="${C[1]}" stroke-width="2.4"></circle>` }).join('')
  return svg('0 0 44 76', size, '', `<path d="M22 74 V32" stroke="#5E9A3B" stroke-width="3.6" stroke-linecap="round"></path><path d="M22 60 Q8 56 7 44 Q19 46 22 60 Z M22 52 Q36 48 37 37 Q25 39 22 52 Z" fill="#BCE79C" stroke="#5E9A3B" stroke-width="2.4" stroke-linejoin="round"></path>${petals}<circle cx="22" cy="20" r="6.4" fill="#FFD95E" stroke="#E0A21A" stroke-width="2.4"></circle>`, 76 / 44)
}
/** A round bush for the scene's foreground. */
export function arbusto({ size = 90 } = {}) {
  return svg('0 0 110 60', size, '', `<path d="M8 58 a16 16 0 0 1 8 -30 a22 22 0 0 1 40 -10 a20 20 0 0 1 36 12 a15 15 0 0 1 10 28 Z" fill="var(--hill2)" stroke="var(--hill-line)" stroke-width="3" stroke-linejoin="round"></path><circle cx="34" cy="34" r="3" fill="#FFA3B0"></circle><circle cx="62" cy="26" r="3" fill="#FFE887"></circle><circle cx="80" cy="40" r="3" fill="#C8B2EC"></circle>`, 60 / 110)
}
/** A celebration burst (fireworks) for a graded correct answer. */
export function destello({ size = 70, color = '#F98A0C' } = {}) {
  const rays = Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="${(40 + Math.cos(a) * 14).toFixed(1)}" y1="${(40 + Math.sin(a) * 14).toFixed(1)}" x2="${(40 + Math.cos(a) * (i % 2 ? 26 : 34)).toFixed(1)}" y2="${(40 + Math.sin(a) * (i % 2 ? 26 : 34)).toFixed(1)}"></line>` }).join('')
  return svg('0 0 80 80', size, '', `<g stroke="${color}" stroke-width="5" stroke-linecap="round">${rays}</g><circle cx="40" cy="40" r="5" fill="${color}"></circle>`)
}
export function estrella({ size = 28, fill = '#FFD45C', line = '#E0A21A' } = {}) {
  return svg('0 0 40 40', size, '', `<path d="M20 4 L24.8 14.5 L36 16 L27.8 23.8 L30 35 L20 29.5 L10 35 L12.2 23.8 L4 16 L15.2 14.5 Z" fill="${fill}" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"></path>`)
}
/** The knowledge chest ("El cofre del conocimiento"). */
export function cofre({ size = 44 } = {}) {
  return svg('0 0 48 44', size, '', `<path d="M6 20 V37 a3 3 0 0 0 3 3 H39 a3 3 0 0 0 3 -3 V20 Z" fill="#E9B872" stroke="#99662B" stroke-width="2.8" stroke-linejoin="round"></path><path d="M6 20 C6 10 12 5 24 5 C36 5 42 10 42 20 Z" fill="#F4CE93" stroke="#99662B" stroke-width="2.8" stroke-linejoin="round"></path><rect x="20" y="16" width="8" height="10" rx="2" fill="#FFD95E" stroke="#99662B" stroke-width="2.4"></rect><path d="M14 6 V20 M34 6 V20" stroke="#99662B" stroke-width="2.4" opacity=".5"></path>`, 44 / 48)
}
/** The face every note friend wears. */
export const cara = (w = 34) => `<svg aria-hidden="true" width="${w}" height="${Math.round(w * 0.5)}" viewBox="0 0 34 17" fill="none"><circle cx="8" cy="5" r="2.8" fill="${INK}"></circle><circle cx="26" cy="5" r="2.8" fill="${INK}"></circle><circle cx="8.900" cy="4.100" r=".9" fill="#fff"></circle><circle cx="26.900" cy="4.100" r=".9" fill="#fff"></circle><path d="M11 10 Q17 16 23 10" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"></path></svg>`

/**
 * The garden world (module 1): a sky that fades to the horizon, three hills, sun or moon with a halo,
 * clouds, flowers. Fills its parent; content sits on top.
 */
export function jardin({ flowers = true, sun = 'left', sunScale = 1, clouds = true, cloudSide = null, hills = 38, bushes = true, stars = null } = {}) {
  const k = (n) => Math.round(n * sunScale)
  const side = sun === 'right' ? 'right' : 'left', other = cloudSide ?? (side === 'left' ? 'right' : 'left')
  // Night stars are placed per scene ([x %, y px, radius]; a radius of 5 or more draws a four-point twinkle),
  // so none of them ever lands on a title. The default hugs the edges.
  const list = stars ?? [[2, 210, 2.2], [5, 300, 1.8], [97, 190, 2.4], [95, 300, 2], [30, 12, 2], [70, 14, 2.2]]
  const sky = list.map(([x, y, r = 2.2]) => r >= 5
    ? `<svg viewBox="-10 -10 20 20" width="${r * 2}" height="${r * 2}" style="position:absolute;left:${x}%;top:${y - r}px;margin-left:${-r}px;overflow:visible"><path d="M0 -10 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFE9A8"></path></svg>`
    : `<span style="position:absolute;left:${x}%;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;margin-left:${-r}px;border-radius:50%;background:#FFF1B8"></span>`).join('')
  return `<div aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,var(--sky-a) 0%,var(--sky-b) 66%)">
<div class="night-only" style="position:absolute;left:0;top:0;width:100%;height:100%">${sky}</div>
${sun ? `<div class="day-only" style="position:absolute;${side}:${k(-64)}px;top:${k(-64)}px;width:${k(280)}px;height:${k(280)}px;border-radius:50%;background:radial-gradient(circle,rgba(255,221,120,.6) 0 30%,rgba(255,221,120,.3) 30.500% 48%,rgba(255,221,120,.14) 48.500% 68%,transparent 68.500%)"></div>
<div class="day-only" style="position:absolute;${side}:${k(24)}px;top:${k(22)}px">${sol({ size: k(104) })}</div>
<div class="night-only" style="position:absolute;${side}:${k(-40)}px;top:${k(-40)}px;width:${k(230)}px;height:${k(230)}px;border-radius:50%;background:radial-gradient(circle,rgba(255,241,184,.16) 0 40%,rgba(255,241,184,.07) 40.500% 66%,transparent 66.500%)"></div>
<div class="night-only" style="position:absolute;${side}:${k(36)}px;top:${k(30)}px">${luna({ size: k(80) })}</div>` : ''}
${clouds ? (other === side
    ? `<div style="position:absolute;${side}:17%;top:34px;animation:lmm-float 9s ease-in-out infinite">${nube({ size: 128 })}</div>
<div style="position:absolute;${side}:34%;top:12px;opacity:.8;animation:lmm-float 11s 1.500s ease-in-out infinite">${nube({ size: 72 })}</div>`
    : `<div style="position:absolute;${other}:5%;top:44px;animation:lmm-float 9s ease-in-out infinite">${nube({ size: 136 })}</div>
<div style="position:absolute;${other}:24%;top:16px;opacity:.85;animation:lmm-float 11s 1.500s ease-in-out infinite">${nube({ size: 82 })}</div>`) : ''}
<svg viewBox="0 0 1100 260" preserveAspectRatio="none" style="position:absolute;left:0;bottom:0;width:100%;height:${hills}%;min-height:170px">
<path d="M0 104 Q150 34 340 84 T720 58 T1100 92 V260 H0Z" fill="var(--hill0)"></path>
<path d="M0 142 Q230 52 500 122 T1100 84 V260 H0Z" fill="var(--hill1)" stroke="var(--hill-line)" stroke-width="2.500" vector-effect="non-scaling-stroke"></path>
<path d="M0 204 Q300 128 640 190 T1100 162 V260 H0Z" fill="var(--hill2)" stroke="var(--hill-line)" stroke-width="2.500" vector-effect="non-scaling-stroke"></path>
</svg>
${bushes ? `<div style="position:absolute;right:16%;bottom:-8px;opacity:.9">${arbusto({ size: 120 })}</div><div style="position:absolute;left:30%;bottom:-14px;opacity:.9">${arbusto({ size: 92 })}</div>` : ''}
${flowers === true || flowers === 'left' ? `<div style="position:absolute;left:22px;bottom:4px;display:flex;align-items:flex-end;gap:8px">${flor({ size: 42, color: 1 })}${flor({ size: 30, color: 0 })}${flor({ size: 38, color: 2 })}</div>` : ''}
${flowers === true || flowers === 'right' ? `<div style="position:absolute;right:24px;bottom:6px;display:flex;align-items:flex-end;gap:8px">${flor({ size: 32, color: 3 })}${flor({ size: 44, color: 0 })}${flor({ size: 30, color: 4 })}</div>` : ''}
</div>`
}

/** World medallions for the twelve modules: one glyph each, same construction. */
const W = (bg, line, inner) => (size = 56) => svg('0 0 64 64', size, '', `<circle cx="32" cy="32" r="29" fill="${bg}" stroke="${line}" stroke-width="3"></circle>${inner}`)
const st = (c) => `stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"`
export const MUNDOS = [
  { id: 'garden', draw: W('#E3F4FF', '#7FB4D9', `<path d="M32 50 V30" ${st('#5E9A3B')}></path><path d="M32 42 Q22 40 21 31 Q30 33 32 42 Z" fill="#BCE79C" ${st('#5E9A3B')}></path><g fill="#FFA3B0" ${st('#C9566A')}><circle cx="32" cy="15" r="5.5"></circle><circle cx="40" cy="21" r="5.5"></circle><circle cx="37" cy="30" r="5.5"></circle><circle cx="27" cy="30" r="5.5"></circle><circle cx="24" cy="21" r="5.5"></circle></g><circle cx="32" cy="23" r="5" fill="#FFD95E" ${st('#E0A21A')}></circle>`) },
  { id: 'train', draw: W('#FFF0D9', '#E0A860', `<path d="M14 26 H40 V42 H14 Z" fill="#FF9C8A" ${st('#B94A36')}></path><path d="M40 32 H50 V42 H40 Z" fill="#FFCF8F" ${st('#B94A36')}></path><path d="M19 26 V18 H27 V26" fill="#FFCF8F" ${st('#B94A36')}></path><rect x="30" y="30" width="6" height="6" rx="1" fill="#FFF6E8" ${st('#B94A36')}></rect><circle cx="22" cy="45" r="5" fill="#fff" ${st('#283852')}></circle><circle cx="38" cy="45" r="5" fill="#fff" ${st('#283852')}></circle><path d="M24 13 q3 -4 7 -2" ${st('#9AA6C4')}></path>`) },
  { id: 'mountain', draw: W('#E9E4FB', '#9C86D6', `<path d="M8 48 L26 18 L38 38 L44 29 L56 48 Z" fill="#C8B2EC" ${st('#7251B1')}></path><path d="M20.5 27 L26 18 L31.5 27 L28 30 L26 27 L23.5 30 Z" fill="#fff" ${st('#7251B1')}></path>`) },
  { id: 'stairs', draw: W('#E4F6E0', '#7DB86A', `<path d="M12 48 V40 H22 V32 H32 V24 H42 V16 H52 V48 Z" fill="#BCE79C" ${st('#5E9A3B')}></path><circle cx="17" cy="33" r="3.6" fill="#F98A0C"></circle><path d="M20.3 33 V22" ${st('#F98A0C')}></path>`) },
  { id: 'workshop', draw: W('#FFF6CC', '#D6B23A', `<path d="M17 28 L20 46 Q32 51 44 46 L47 28 Z" fill="#FFE887" ${st('#B8982A')}></path><ellipse cx="32" cy="28" rx="15" ry="5" fill="#FFF6E8" ${st('#B8982A')}></ellipse><path d="M22 12 L30 25 M42 12 L34 25" ${st('#99662B')}></path>`) },
  { id: 'journey', draw: W('#E0F6F3', '#57B5AB', `<path d="M10 44 C20 44 18 28 30 28 S40 18 54 18" ${st('#2F8F86')} stroke-dasharray="1 7"></path><circle cx="14" cy="44" r="5" fill="#8CDDD5" ${st('#2F8F86')}></circle><path d="M48 24 V10 L57 13.5 L48 17" fill="#FFA3B0" ${st('#C9566A')}></path>`) },
  { id: 'lab', draw: W('#FFE9EE', '#E08798', `<path d="M27 12 H37 M29 12 V26 L18 46 a3 3 0 0 0 3 4 H43 a3 3 0 0 0 3 -4 L35 26 V12" fill="#fff" ${st('#C9566A')}></path><path d="M23.5 38 H40.5 L45 46 a2 2 0 0 1 -2 3 H21 a2 2 0 0 1 -2 -3 Z" fill="#FFA3B0"></path><circle cx="30" cy="43" r="2" fill="#fff"></circle><circle cx="36" cy="40" r="1.5" fill="#fff"></circle>`) },
  { id: 'forest', draw: W('#E4F6E0', '#7DB86A', `<path d="M24 50 V40 M42 50 V43" ${st('#99662B')}></path><path d="M24 12 L36 40 H12 Z" fill="#BCE79C" ${st('#5E9A3B')}></path><path d="M42 24 L52 44 H32 Z" fill="#8CDDD5" ${st('#2F8F86')}></path>`) },
  { id: 'trail', draw: W('#FFF0D9', '#E0A860', `<path d="M32 52 V14" ${st('#99662B')}></path><path d="M32 16 H48 L53 21.5 L48 27 H32 Z" fill="#FFCF8F" ${st('#C98432')}></path><path d="M32 30 H17 L12 35.5 L17 41 H32 Z" fill="#A9CDF8" ${st('#4377B8')}></path>`) },
  { id: 'castle', draw: W('#E9E4FB', '#9C86D6', `<path d="M14 50 V26 H18 V22 H23 V26 H28 V22 H36 V26 H41 V22 H46 V26 H50 V50 Z" fill="#C8B2EC" ${st('#7251B1')}></path><path d="M27 50 V41 a5 5 0 0 1 10 0 V50" fill="#fff" ${st('#7251B1')}></path><path d="M32 22 V10 L40 13 L32 16" fill="#FFA3B0" ${st('#C9566A')}></path>`) },
  { id: 'stage', draw: W('#FFE9EE', '#E08798', `<path d="M10 16 H54 V22 H10 Z" fill="#FFA3B0" ${st('#C9566A')}></path><path d="M12 22 Q22 30 14 50 H12 Z M52 22 Q42 30 50 50 H52 Z" fill="#FFA3B0" ${st('#C9566A')}></path><path d="M27 46 a3.4 3.4 0 1 1 0 -.1 M30 45 V30 L40 28 V42 M43 42 a3.4 3.4 0 1 1 0 -.1" ${st('#283852')}></path>`) },
  { id: 'ear', draw: W('#E0F6F3', '#57B5AB', `<circle cx="28" cy="28" r="13" fill="#fff" ${st('#2F8F86')}></circle><path d="M38 38 L50 50" ${st('#2F8F86')} stroke-width="5"></path><path d="M24 31 a3 3 0 1 1 0 -.1 M27 30 V21 L33 23" ${st('#283852')}></path>`) },
]
