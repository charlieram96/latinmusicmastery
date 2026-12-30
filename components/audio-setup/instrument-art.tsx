import { useId } from 'react'
import { Guitar, Piano, AudioLines, Hand, Music2, Bluetooth, Drum } from 'lucide-react'
import s from './studio.module.css'

// Gradients have local IDs so multiple setup surfaces can share the same page.
export function InstrumentArt({ instrument }: { instrument: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const ref = (name: string) => `url(#${id}-${name})`
  const keys = ['keyboard', 'piano', 'midi', 'accordion'].includes(instrument)
  const handDrum = ['conga', 'bongo'].includes(instrument)
  const guitar = /guitar|tres|bass|cuatro|ukulele/.test(instrument)
  const percussion = ['timbale', 'drums', 'snare', 'kick'].includes(instrument)
  const microphone = instrument === 'voice' || instrument === 'mic'
  const Icon =
    instrument === 'playsense'
      ? Bluetooth
      : instrument === 'claps'
        ? Hand
        : /guitar|tres|bass|cuatro|violin|ukulele/.test(instrument)
          ? Guitar
          : keys
            ? Piano
            : percussion
              ? Drum
              : instrument === 'input'
                ? AudioLines
                : Music2
  return (
    <svg aria-hidden viewBox="0 0 240 222" className={s.art}>
      <defs>
        <linearGradient id={id + '-gold'} x1="0" y1=".2" x2="1" y2=".28">
          {['#8d3811', '#ff9e3d', '#fff1b2', '#ffac4d', '#ed6b1f', '#a14213', '#ffd277'].map((color, i) => (
            <stop key={color} offset={i / 6} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={id + '-metal'}>
          {['#231d1b', '#635449', '#c6afa0', '#594d44', '#2b2523', '#100f10', '#594438'].map((color, i) => (
            <stop key={color} offset={i / 6} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={id + '-shell'} x2=".2" y2="1">
          <stop stopColor="#61514b" />
          <stop offset=".46" stopColor="#292222" />
          <stop offset="1" stopColor="#100e0f" />
        </linearGradient>
        <pattern id={id + '-mesh'} width="5" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0h5M0 2h5" stroke="#030203" strokeWidth="1.4" />
          <path d="M1 0v4M4 0v4" stroke="#fce7c6" strokeOpacity=".48" strokeWidth=".6" />
        </pattern>
      </defs>
      <ellipse cx="120" cy="206" rx="69" ry="7" fill="#090604" opacity=".57" />
      {microphone ? (
        <g>
          <ellipse cx="120" cy="199" rx="48" ry="10" fill="#0b0908" />
          <path fill={ref('metal')} d="M72 199v-6q48-20 96 0v6q-48 14-96 0" />
          <ellipse cx="120" cy="193" rx="48" ry="8" fill={ref('shell')} stroke="#b48050" />
          <rect x="112" y="146" width="16" height="47" rx="4" fill={ref('metal')} />
          <rect x="108" y="178" width="24" height="14" rx="4" fill={ref('gold')} />
          <path
            d="M64 87v20a56 56 0 0 0 112 0V87"
            fill="none"
            stroke="#190e0b"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M64 87v20a56 56 0 0 0 112 0V87"
            fill="none"
            stroke={ref('gold')}
            strokeWidth="10"
            strokeLinecap="round"
          />
          {[64, 176].map((x) => (
            <g key={x}>
              <circle cx={x} cy="95" r="11" fill={ref('metal')} stroke="#201913" strokeWidth="2" />
              <circle cx={x} cy="95" r="6" fill={ref('gold')} />
              <path stroke="#8a4208" d={`M${x - 3} 95h6`} />
            </g>
          ))}
          <rect x="75" y="14" width="90" height="133" rx="36" fill={ref('gold')} stroke="#ffdf9d" strokeWidth=".8" />
          <rect x="80" y="19" width="80" height="122" rx="32" fill={ref('metal')} />
          <rect x="80" y="19" width="80" height="122" rx="32" fill={ref('mesh')} />
          {[38, 51, 64, 77, 90, 103, 116].map((y, i) => (
            <g key={y}>
              <rect x={i === 0 ? 83 : 79} width={i === 0 ? 74 : 82} height="7" y={y + 2} rx="3" fill="#120b09" />
              <rect x={i === 0 ? 82 : 78} width={i === 0 ? 76 : 84} height="6" y={y} rx="3" fill={ref('gold')} />
            </g>
          ))}
          <rect x="114" y="15" width="12" height="131" rx="6" fill={ref('gold')} />
          <circle cx="120" cy="92" r="14" fill="#21130d" stroke="#efab55" strokeWidth="3" />
          {[5, 12, 17, 10, 6].map((h, i) => (
            <path
              key={i}
              d={`M${112 + i * 4} ${92 - h / 2}v${h}`}
              stroke="#ffa246"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ))}
        </g>
      ) : keys ? (
        <g transform="translate(20 47) rotate(-7 100 65)">
          <rect y="6" width="200" height="126" rx="12" fill="#080709" />
          <rect width="200" height="124" rx="11" fill={ref('shell')} stroke="#a67243" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={20 + 17 * i} cy={24} r={6} fill={ref('metal')} stroke="#f3be70" />
          ))}
          <rect x="130" y="15" width="54" height="15" rx="3" fill="#fb923c" />
          {Array.from({ length: 14 }, (_, i) => (
            <rect
              key={i}
              x={9 + 13 * i}
              y="45"
              width="12"
              height="72"
              rx="2"
              fill={i === 7 ? '#ffa036' : '#ffefd6'}
            />
          ))}
          {[1, 2, 4, 5, 6, 8, 9, 11, 12, 13].map((i) => (
            <rect key={i} x={5 + 13 * i} y="44" width="8" height="44" rx="2" fill="#140f0e" />
          ))}
        </g>
      ) : handDrum ? (
        <g>
          {[0, 1].map((i) => (
            <g
              key={i}
              transform={
                instrument === 'bongo'
                  ? i
                    ? 'translate(125 58) scale(.87 .55) rotate(6 60 85)'
                    : 'translate(8 42) scale(1 .68) rotate(-5 60 85)'
                  : i
                    ? 'translate(112 49) scale(.94 .87) rotate(5 60 85)'
                    : 'translate(15 21) rotate(-6 60 85)'
              }
            >
              <path
                d="M9 22C-4 89 20 128 29 176Q60 190 91 176C100 128 124 89 111 22Z"
                fill={ref('gold')}
                stroke="#67310b"
                strokeWidth="2"
              />
              <path
                d="M9 22C-4 89 20 128 29 176Q60 190 91 176C100 128 124 89 111 22Z"
                fill={i ? '#8c270c' : '#c95209'}
                opacity={i ? 0.67 : 0.4}
              />
              {[20, 40, 60, 80, 100].map((x) => (
                <path
                  key={x}
                  d={'M' + x + ' 34 Q' + (x + (x - 60) * 0.26) + ' 89 ' + (60 + (x - 60) * 0.65) + ' 178'}
                  fill="none"
                  stroke="#7a2904"
                  opacity=".52"
                />
              ))}
              <path fill={ref('metal')} d="M24 162Q60 175 96 162L92 177Q60 190 28 177Z" />
              <path d="M6 22V32C10 57 110 57 114 32V22Z" fill={ref('metal')} stroke="#2d1813" />
              {[15, 44, 76, 105].map((x, j) => (
                <g key={x} transform={'translate(' + x + ' ' + (j === 0 || j === 3 ? 31 : 41) + ')'}>
                  <rect x="-7" y="15" width="14" height="29" rx="5" fill={ref('metal')} stroke="#522111" />
                  <path d="M0 1v29" stroke="#ffe3b2" strokeWidth="4" strokeLinecap="round" />
                  <circle cy="32" r="4" fill={ref('gold')} />
                </g>
              ))}
              <ellipse cx="60" cy="22" rx="55" ry="20" fill="#f6d7b0" stroke={ref('gold')} strokeWidth="5" />
              <ellipse cx="60" cy="23" rx="49" ry="16" fill="none" stroke="#cd9561" strokeWidth="1.5" />
              <circle cx="60" cy="102" r="12" fill="#26130c" stroke="#ffc76d" strokeWidth="2" />
              <path d="M55 103v-4l5 5 5-5v7" fill="none" stroke="#ffae47" strokeWidth="2" />
            </g>
          ))}
        </g>
      ) : guitar ? (
        <g transform="rotate(33 120 110)">
          <path
            d="M111 107C75 92 67 119 80 136C85 148 58 154 65 184C73 220 167 220 175 184C182 154 155 148 160 136C173 119 165 92 129 107Z"
            fill={ref('gold')}
            stroke="#81471a"
            strokeWidth="4"
          />
          <circle cx="120" cy="139" r="20" fill="#211710" stroke="#fce0aa" strokeWidth="3" />
          <path d="M110 126L113 23H127L130 126Z" fill={ref('shell')} stroke="#ffc175" strokeWidth="2" />
          <rect x="108" y="-4" width="24" height="35" rx="6" fill={ref('metal')} stroke="#df8827" strokeWidth="2" />
          <rect x="95" y="172" width="50" height="9" rx="2" fill="#3f2118" />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={'M112 ' + (36 + i * 7.4) + 'h16'} stroke="#edc790" strokeWidth="1.1" />
          ))}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={'M103 ' + (4 + i * 10) + 'h34'} stroke={ref('gold')} strokeWidth="5" strokeLinecap="round" />
              {[1, -1].map((dir) => (
                <path
                  key={dir}
                  d={'M' + (120 + dir * (i * 2 + 1)) + ' 15L' + (120 + dir * (i * 3 + 1.5)) + ' 176'}
                  stroke="#ffeed1"
                  strokeWidth=".8"
                />
              ))}
            </g>
          ))}
        </g>
      ) : percussion ? (
        <g transform="rotate(-9 120 120)">
          <path d="M40 81v77q77 54 160 0V81Z" fill={ref('metal')} />
          <path d="M40 145q80 51 160 0v12q-80 51-160 0Z" fill={ref('gold')} />
          <ellipse cx="120" cy="87" rx="80" ry="31" fill={ref('gold')} />
          <ellipse cx="120" cy="77" rx="80" ry="31" fill="#f7dec3" stroke="#c78449" strokeWidth="6" />
          {[55, 94, 145, 184].map((x, i) => (
            <rect
              key={x}
              x={x - 6}
              y={i === 0 || i === 3 ? 108 : 119}
              rx="4"
              width="12"
              height="51"
              fill={ref('gold')}
              stroke="#48250f"
            />
          ))}
          <path d="M41 21l102 62M195 6l-88 64" fill="none" stroke="#ffb76b" strokeWidth="9" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="120" cy="109" r="84" fill={ref('shell')} stroke={ref('gold')} strokeWidth="5" />
          <circle cx="120" cy="109" r="74" fill="none" stroke="#f7ab4859" strokeDasharray="1 5" strokeWidth="4" />
          <Icon x={64} y={53} size={112} color={ref('gold')} strokeWidth={1.65} />
        </g>
      )}
    </svg>
  )
}
