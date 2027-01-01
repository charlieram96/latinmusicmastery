import { useId, type CSSProperties } from 'react'
import { Play } from 'lucide-react'
import { C_MAJOR_OCTAVE, lessonNote } from '@/lib/solfeo/notes'
import { useNoteDemonstration } from '@/components/solfeo/use-note-demonstration'
import notation from '@/components/solfeo/notation-surface.module.css'
import s from './story-orchard.module.css'

export const STORY_CHORDS = [['C4'], ['C4', 'E4', 'G4'], ['C4', 'Eb4', 'G4']]

// Artwork coordinates in the original 1536 × 1024 meadow. Keep hit areas and
// animation anchors in the same coordinate system as the illustrated objects.
const chimes = [
  { label: 'Do', x: 339, y: 605, w: 158, h: 220, knot: 488 },
  { label: 'Re', x: 501, y: 562, w: 153, h: 218, knot: 446 },
  { label: 'Mi', x: 655, y: 519, w: 148, h: 217, knot: 407 },
  { label: 'Fa', x: 808, y: 478, w: 148, h: 216, knot: 366 },
  { label: 'Sol', x: 960, y: 437, w: 150, h: 214, knot: 319 },
  { label: 'La', x: 1111, y: 387, w: 147, h: 214, knot: 266 },
  { label: 'Si', x: 1260, y: 347, w: 147, h: 215, knot: 211 },
]
const baskets = [
  { x: 293, name: 'C', notes: 'Do', label: ['Escuchar Do', 'Play C'] },
  { x: 769, name: 'C', notes: 'Do · Mi · Sol', label: ['Escuchar Do mayor: Do, Mi y Sol', 'Play C major: C, E and G'] },
  { x: 1247, name: 'Cm', notes: 'Do · Mi♭ · Sol', label: ['Escuchar Do menor: Do, Mi bemol y Sol', 'Play C minor: C, E flat and G'] },
]
const stones = [
  { x: 250, beats: 4, glyph: '\uE1D2', color: '#eb4356', name: ['Redonda', 'Whole note'] },
  { x: 600, beats: 2, glyph: '\uE1D3', color: '#f7a400', name: ['Blanca', 'Half note'] },
  { x: 938, beats: 1, glyph: '\uE1D5', color: '#09b497', name: ['Negra', 'Quarter note'] },
  { x: 1285, beats: 1, glyph: '\uE4E5', color: '#aa62e8', name: ['Silencio de negra', 'Quarter rest'] },
]
const width = (px: number) => px / 1536 * 100 + '%'
const height = (px: number) => px / 1024 * 100 + '%'

function MovingChime({ id, active }: { id: string; active: number }) {
  const { x, y, w, h, knot } = chimes[active]
  const angle = Math.min(106, 22 + Math.atan2(y - 26 - 357, x - 350) * 180 / Math.PI)
  return <g aria-hidden="true">
    <defs>
      <clipPath id={id+'-chime'}>
        <rect x={x-w/2} y={y} width={w} height={h} rx={36}/>
        <ellipse cx={x} cy={y-26} rx={49} ry={43}/>
        <rect x={x-40} y={y-82} width={61} height={34} rx={10}/>
        <rect x={x-18} y={knot} width={36} height={y-knot-48} rx={12}/>
      </clipPath>
      <clipPath id={id+'-baton'}>
        <path d="M350 353 L446 310 Q467 299 466 319 Q464 326 448 324 L357 363Z"/>
      </clipPath>
    </defs>
    {/* Reveal the meadow only where the two objects leave their resting position. */}
    <g className={s.backdrop}>
      <use href={'#'+id+'-meadow'} clipPath={'url(#'+id+'-chime)'}/>
      <use href={'#'+id+'-meadow'} clipPath={'url(#'+id+'-baton)'}/>
      <g className={s.baton} style={{'--cue': 'rotate('+angle+'deg)'} as CSSProperties}>
        <use href={'#'+id} clipPath={'url(#'+id+'-baton)'}/>
      </g>
    </g>
    <g className={s.swing} style={{transformOrigin: x+'px '+knot+'px'}}>
      <use href={'#'+id} clipPath={'url(#'+id+'-chime)'}/>
      <rect x={x-w/2+3} y={y+3} width={w-6} height={h-6} rx={35} fill="none" stroke="#fff7af" strokeWidth={7}/>
    </g>
  </g>
}

function PulseStones({es}: {es: boolean}) {
  return stones.map(({ x, beats, glyph, color, name }, i) => {
    const unit = beats === 1 ? (es ? 'pulso' : 'beat') : (es ? 'pulsos' : 'beats')
    const caption = i === 3 ? (es ? 'Silencio' : 'Rest') : (es ? 'Misma altura' : 'Same pitch')
    return <div className={s.stone} key={x} style={{left: width(x)}}>
      <span className="sr-only">{name[es ? 0 : 1]} · </span>
      <svg aria-hidden="true" viewBox="0 0 265 142" className={notation.music}>
        <text x="132.5" y={[82,119,119,74][i]} textAnchor="middle" fill="currentColor" fontSize="123">{glyph}</text>
      </svg>
      <span>{caption}</span>
      <span className={s.meter} aria-hidden="true"><i style={{width: beats*25+'%', backgroundColor: color}}/></span>
      <strong>{beats} {unit}</strong>
    </div>
  })
}

const artwork = ['notas-colgantes', 'cestas-acordes', 'piedras-pulso']

export function StoryOrchard({ scene, es, description }: { scene: number; es: boolean; description: string }) {
  const id = useId()
  const sound = useNoteDemonstration({bpm: 60, metronome: false, countInBars: 0})
  const playNote = (index: number) => {
    const { name, frequency } = C_MAJOR_OCTAVE[index]
    void sound.play([{ pitch: name, frequency, beats: 1, index }], {preview: true})
  }
  const playChord = (index: number) => {
    const pitches = STORY_CHORDS[index]
    void sound.play([{ pitches, frequencies: pitches.map(n => lessonNote(n).frequency), beats: 1.5, index }], {preview: true})
  }

  return <div className={s.orchard} data-story-scene={scene}>
    <svg className={s.landscape} width="1536" height="1024" viewBox="0 0 1536 1024" role="img" aria-label={description}>
      <desc>{description}</desc>
      <image id={id} width="1536" height="1024" href={'/solfeo-kids/worlds/'+artwork[scene-5]+'.webp'}/>
      {scene === 5 && <defs>
        <image id={id+'-meadow'} width="1536" height="1024" href="/solfeo-kids/worlds/notas-colgantes-fondo.webp"/>
      </defs>}
      {scene === 5 && sound.active !== null && <MovingChime key={sound.active} active={sound.active} id={id}/>}
    </svg>
    {scene === 5 && chimes.map(({ label, x, y, w, h }, i) =>
      <button type="button" key={label} className={s.chime}
        aria-label={(es ? 'Escuchar ' : 'Play ')+label+' ('+C_MAJOR_OCTAVE[i].name[0]+')'}
        aria-pressed={sound.active === i} onClick={() => playNote(i)}
        style={{left: width(x-w/2), top: height(y-82), width: width(w), height: height(h+82)}}/>
    )}
    {scene === 6 && baskets.map(({ x, name, notes, label }, i) =>
      <button type="button" className={s.basket} key={x} style={{left: width(x)}}
        aria-pressed={sound.active === i} aria-label={label[es ? 0 : 1]} onClick={() => playChord(i)}>
        <span className={s.plaque}>
          <b><Play fill="currentColor" aria-hidden="true"/>{i === 0 ? (es ? 'Nota C' : 'Note C') : name}</b>
          <span>{i === 0 ? (es ? 'Un sonido' : 'One pitch') : (es ? 'Acorde' : 'Chord')}</span>
          <strong>{notes}</strong>
        </span>
      </button>
    )}
    {scene === 7 && <PulseStones es={es}/>}
  </div>
}
