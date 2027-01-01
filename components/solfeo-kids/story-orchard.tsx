import { useId, useState, type CSSProperties } from 'react'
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

// Keep the original conductor, pivoting the baton at the glove. The feet in
// the source are centred on (236, 470) in the same viewBox as the stones.
function StoneConductor({id, stone, jump, beat}: {id:string; stone:number; jump:number; beat:number}) {
  return <g aria-hidden="true">
    <defs>
      <image id={id} width="1536" height="1024" href="/solfeo-kids/worlds/piedras-pulso.webp"/>
      <clipPath id={id+'-figure'}>
        <path d="M131 311 Q143 215 254 236 L247 190 Q246 164 264 176 Q280 194 306 201
          C354 221 333 274 314 271 Q306 269 314 254 C321 227 294 236 275 221 L280 254
          Q297 269 304 286 Q317 287 322 301 Q338 321 318 345 L314 365 L326 359
          Q326 350 334 348 Q349 325 376 341 L384 353 Q382 364 374 365 Q368 376 349 376
          L342 374 Q338 384 332 377 L311 383 Q304 404 274 414 L275 421 Q278 426 275 431
          Q300 433 301 458 Q296 475 245 466 L234 461 L236 443 L242 436 Q234 434 241 424
          L242 417 L224 417 L222 427 Q231 432 221 439 Q231 449 225 465 Q208 482 176 471
          Q162 464 178 445 L194 435 Q185 429 197 426 L198 414 L178 405 L170 409
          Q166 431 150 434 Q142 432 149 420 L124 432 Q119 435 117 430 Q106 432 109 425
          Q99 421 115 413 Q104 410 113 406 L153 398 L171 384 L149 378 Q118 378 111 353
          Q107 325 125 323 Q122 313 131 311Z"/>
      </clipPath>
      <clipPath id={id+'-stick'}>
        <path d="M367 346 L461 308 Q472 295 477 307 Q478 318 464 316 L374 353Z"/>
      </clipPath>
    </defs>
    <g className={s.travel} style={{transform:'translateX('+stones[stone].x+'px)'}} data-landing={stone}>
      <g key={jump} className={jump ? s.hopping : undefined}>
        <ellipse className={s.shadow} cx="0" cy="469" rx="81" ry="12" fill="#6c351b" opacity=".34"/>
        <g className={s.leap}>
          <g transform={stone < 2 ? 'translate(-236 0)' : 'scale(-1 1) translate(-236 0)'}>
            <use href={'#'+id} clipPath={'url(#'+id+'-figure)'}/>
            <g key={beat} className={beat ? s.conduct : undefined}>
              <use href={'#'+id} clipPath={'url(#'+id+'-stick)'}/>
            </g>
          </g>
        </g>
      </g>
    </g>
  </g>
}

function PulseStones({es, sound, onJump}: {
  es: boolean
  sound: ReturnType<typeof useNoteDemonstration>
  onJump: (index:number) => void
}) {
  function playFigure(index:number) {
    onJump(index)
    const {beats} = stones[index]
    const {name, frequency} = lessonNote('C4')
    const step = index === 3 ? {index, beats} : {index, beats, pitch:name, frequency}
    void sound.play([step], {preview:'pulse', holdNamed:true})
  }
  return stones.map(({ x, beats, glyph, color, name }, i) => {
    const unit = beats === 1 ? (es ? 'pulso' : 'beat') : (es ? 'pulsos' : 'beats')
    const caption = i === 3 ? (es ? 'Silencio' : 'Rest') : (es ? 'Misma altura' : 'Same pitch')
    const active = sound.active === i
    return <button type="button" className={s.stone} key={x} style={{left: width(x)}}
      aria-label={name[es ? 0 : 1]+' · '+beats+' '+unit}
      aria-pressed={active} onClick={()=>playFigure(i)}>
      <svg aria-hidden="true" viewBox="0 0 265 142" className={notation.music}>
        <text x="132.5" y={[82,119,119,74][i]} textAnchor="middle" fill="currentColor" fontSize="123">{glyph}</text>
      </svg>
      <span>{caption}</span>
      <span className={s.meter} aria-hidden="true">
        <i style={{width: beats*25+'%', backgroundColor: color}}/>
        {active && <b style={{left: (sound.beatNumber - .5)*25+'%'}}/>}
      </span>
      <strong>{beats} {unit}</strong>
    </button>
  })
}

const artwork = ['notas-colgantes', 'cestas-acordes', 'piedras-pulso-fondo']

export function StoryOrchard({ scene, es, description }: { scene: number; es: boolean; description: string }) {
  const id = useId()
  const sound = useNoteDemonstration({bpm: 60, metronome: scene === 7, countInBars: 0})
  const [landing, setLanding] = useState({stone:0, jump:0})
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
      {scene === 7 && <StoneConductor id={id+'-conductor'} {...landing} beat={sound.beatNumber}/>}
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
    {scene === 7 && <PulseStones es={es} sound={sound} onJump={stone=>setLanding(prev=>({stone, jump:prev.jump+1}))}/>}
  </div>
}
